import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import {
  BCRYPT_ROUNDS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
} from '../config';
import { PrismaService } from '../prisma/prisma.service';
import { ResendOtpDto, VerifyOtpDto } from './dto/otp.dto';
import { RegisterDto } from './dto/register.dto';
import { EventPublisher, UserRegisteredData } from './events/event-publisher';
import { SmsSender } from './sms/sms-sender';

export interface RegisterResult {
  userId: string;
  phone: string;
  verified: false;
}

export interface VerifyResult {
  userId: string;
  phone: string;
  verified: true;
}

export interface ResendResult {
  phone: string;
  expiresInSeconds: number;
}

const PHONE_TAKEN = {
  code: 'PHONE_ALREADY_REGISTERED',
  message: 'An account already exists for this phone number',
};
const ALREADY_VERIFIED = { code: 'ALREADY_VERIFIED', message: 'This account is already verified' };
const OTP_INVALID = { code: 'OTP_INVALID', message: 'Invalid verification code' };

function isUniqueViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: string }).code === 'P2002';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsSender,
    private readonly events: EventPublisher,
  ) {}

  /** FR-A01: create an unverified account and send a 6-digit OTP by SMS. */
  async register(dto: RegisterDto): Promise<RegisterResult> {
    const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existing) throw new ConflictException(PHONE_TAKEN);

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    let user;
    try {
      user = await this.prisma.user.create({
        data: {
          phone: dto.phone,
          fullName: dto.fullName,
          role: dto.role,
          town: dto.town,
          language: dto.language ?? 'FR',
          passwordHash,
        },
      });
    } catch (err) {
      // Two sign-ups with the same phone at the same time: the unique index wins.
      if (isUniqueViolation(err)) throw new ConflictException(PHONE_TAKEN);
      throw err;
    }

    await this.issueOtp(user.id, user.phone, user.language);
    return { userId: user.id, phone: user.phone, verified: false };
  }

  /**
   * FR-A01: check the OTP. At most OTP_MAX_ATTEMPTS tries per code; expired or used codes are
   * refused. On success the account becomes verified and `user.registered` is published.
   */
  async verifyOtp(dto: VerifyOtpDto): Promise<VerifyResult> {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    // Same answer as a wrong code, so this endpoint does not reveal which phones exist.
    if (!user) throw new BadRequestException(OTP_INVALID);
    if (user.verified) throw new ConflictException(ALREADY_VERIFIED);

    const otp = await this.prisma.otpCode.findFirst({
      where: { userId: user.id, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp) throw new BadRequestException(OTP_INVALID);
    if (otp.attempts >= OTP_MAX_ATTEMPTS) throw this.tooManyAttempts();
    if (otp.expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException({
        code: 'OTP_EXPIRED',
        message: 'This code has expired, request a new one',
      });
    }

    // Count the attempt atomically before comparing, so parallel guesses cannot exceed the limit.
    const reserved = await this.prisma.otpCode.updateMany({
      where: { id: otp.id, consumedAt: null, attempts: { lt: OTP_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (reserved.count === 0) throw this.tooManyAttempts();

    if (!(await bcrypt.compare(dto.code, otp.codeHash))) {
      const left = Math.max(OTP_MAX_ATTEMPTS - otp.attempts - 1, 0);
      throw new BadRequestException({
        code: 'OTP_INVALID',
        message: `Invalid verification code, ${left} attempt(s) left`,
      });
    }

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: now } }),
      this.prisma.user.update({ where: { id: user.id }, data: { verified: true } }),
    ]);

    await this.events.publish<UserRegisteredData>('user.registered', {
      userId: user.id,
      role: user.role,
      phone: user.phone,
      town: user.town,
      language: user.language,
    });

    return { userId: user.id, phone: user.phone, verified: true };
  }

  /** FR-A01: send a new OTP (at most once every OTP_RESEND_COOLDOWN_SECONDS). */
  async resendOtp(dto: ResendOtpDto): Promise<ResendResult> {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'No account for this phone number',
      });
    }
    if (user.verified) throw new ConflictException(ALREADY_VERIFIED);

    const last = await this.prisma.otpCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (last) {
      const waitMs = last.createdAt.getTime() + OTP_RESEND_COOLDOWN_SECONDS * 1000 - Date.now();
      if (waitMs > 0) {
        throw new HttpException(
          {
            code: 'OTP_RESEND_TOO_SOON',
            message: `Wait ${Math.ceil(waitMs / 1000)} s before asking for a new code`,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    // Only the newest code is valid: expire the previous ones.
    await this.prisma.otpCode.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { expiresAt: new Date() },
    });
    await this.issueOtp(user.id, user.phone, user.language);
    return { phone: user.phone, expiresInSeconds: OTP_TTL_SECONDS };
  }

  private tooManyAttempts(): HttpException {
    return new HttpException(
      {
        code: 'OTP_TOO_MANY_ATTEMPTS',
        message: 'Too many wrong attempts, request a new code',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  /** Creates a new OTP (only its hash is stored) and sends the clear code by SMS. */
  private async issueOtp(userId: string, phone: string, language: string): Promise<void> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    await this.prisma.otpCode.create({
      data: {
        userId,
        codeHash: await bcrypt.hash(code, BCRYPT_ROUNDS),
        expiresAt: new Date(Date.now() + OTP_TTL_SECONDS * 1000),
      },
    });
    const minutes = Math.round(OTP_TTL_SECONDS / 60);
    const message =
      language === 'EN'
        ? `AgroLink: your verification code is ${code}. It expires in ${minutes} minutes.`
        : `AgroLink : votre code de vérification est ${code}. Il expire dans ${minutes} minutes.`;
    await this.sms.send(phone, message);
  }
}

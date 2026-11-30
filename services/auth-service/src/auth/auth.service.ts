import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import { BCRYPT_ROUNDS, OTP_TTL_SECONDS } from '../config';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { SmsSender } from './sms/sms-sender';

export interface RegisterResult {
  userId: string;
  phone: string;
  verified: false;
}

const PHONE_TAKEN = {
  code: 'PHONE_ALREADY_REGISTERED',
  message: 'An account already exists for this phone number',
};

function isUniqueViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: string }).code === 'P2002';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsSender,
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

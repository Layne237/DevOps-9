import { HttpException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';
import { EventPublisher } from './events/event-publisher';
import { SmsSender } from './sms/sms-sender';

jest.mock('bcrypt', () => ({
  hash: jest.fn(async (value: string) => `hashed:${value}`),
  compare: jest.fn(async (value: string, hash: string) => hash === `hashed:${value}`),
}));

const PHONE = '+237670000002';
const user = {
  id: 'u-1',
  phone: PHONE,
  fullName: 'Paul Tchoua',
  role: 'BUYER',
  town: 'Douala',
  language: 'EN',
  passwordHash: 'hashed:secret123',
  verified: false,
  status: 'ACTIVE',
};

function otp(overrides: Record<string, unknown> = {}) {
  return {
    id: 'o-1',
    userId: user.id,
    codeHash: 'hashed:123456',
    expiresAt: new Date(Date.now() + 60_000),
    attempts: 0,
    consumedAt: null,
    createdAt: new Date(Date.now() - 120_000),
    ...overrides,
  };
}

/** Status + error code of a rejected promise. */
async function errorOf(p: Promise<unknown>): Promise<[number, string]> {
  try {
    await p;
  } catch (e) {
    const err = e as HttpException;
    return [err.getStatus(), (err.getResponse() as { code: string }).code];
  }
  throw new Error('expected the promise to reject');
}

describe('AuthService', () => {
  let prisma: {
    user: Record<string, jest.Mock>;
    otpCode: Record<string, jest.Mock>;
    $transaction: jest.Mock;
  };
  let sms: { send: jest.Mock };
  let events: { publish: jest.Mock };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue(user),
        update: jest.fn().mockResolvedValue({ ...user, verified: true }),
      },
      otpCode: {
        create: jest.fn().mockResolvedValue(otp()),
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue(otp()),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $transaction: jest.fn().mockResolvedValue([]),
    };
    sms = { send: jest.fn().mockResolvedValue(undefined) };
    events = { publish: jest.fn().mockResolvedValue(undefined) };
    service = new AuthService(
      prisma as unknown as PrismaService,
      sms as unknown as SmsSender,
      events as unknown as EventPublisher,
    );
  });

  describe('register', () => {
    const dto = {
      phone: PHONE,
      fullName: 'Paul',
      role: 'BUYER' as const,
      town: 'Douala',
      password: 'secret123',
    };

    it('stores a password hash, an OTP hash and sends the code by SMS', async () => {
      const res = await service.register(dto);

      expect(res).toEqual({ userId: 'u-1', phone: PHONE, verified: false });
      expect(prisma.user.create.mock.calls[0][0].data).toMatchObject({
        passwordHash: 'hashed:secret123',
        language: 'FR',
      });
      const [phone, message] = sms.send.mock.calls[0];
      const code = message.match(/\d{6}/)[0];
      expect(phone).toBe(PHONE);
      expect(message).toContain('expires in 5 minutes'); // user.language is EN
      const otpData = prisma.otpCode.create.mock.calls[0][0].data;
      expect(otpData.codeHash).toBe(`hashed:${code}`);
      expect(otpData.expiresAt.getTime() - Date.now()).toBeGreaterThan(299_000);
    });

    it('sends the SMS in French for French users', async () => {
      prisma.user.create.mockResolvedValue({ ...user, language: 'FR' });
      await service.register(dto);
      expect(sms.send.mock.calls[0][1]).toContain('votre code de vérification');
    });

    it('409 when the phone exists', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      expect(await errorOf(service.register(dto))).toEqual([409, 'PHONE_ALREADY_REGISTERED']);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('409 when a concurrent sign-up hits the unique index', async () => {
      prisma.user.create.mockRejectedValue({ code: 'P2002' });
      expect(await errorOf(service.register(dto))).toEqual([409, 'PHONE_ALREADY_REGISTERED']);
    });

    it('rethrows unexpected database errors', async () => {
      prisma.user.create.mockRejectedValue(new Error('db down'));
      await expect(service.register(dto)).rejects.toThrow('db down');
    });
  });

  describe('verifyOtp', () => {
    const dto = { phone: PHONE, code: '123456' };

    beforeEach(() => {
      prisma.user.findUnique.mockResolvedValue(user);
      prisma.otpCode.findFirst.mockResolvedValue(otp());
    });

    it('verifies the user, consumes the code and publishes user.registered', async () => {
      const res = await service.verifyOtp(dto);

      expect(res).toEqual({ userId: 'u-1', phone: PHONE, verified: true });
      expect(prisma.otpCode.update).toHaveBeenCalledWith({
        where: { id: 'o-1' },
        data: { consumedAt: expect.any(Date) },
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: { verified: true },
      });
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(events.publish).toHaveBeenCalledWith('user.registered', {
        userId: 'u-1',
        role: 'BUYER',
        phone: PHONE,
        town: 'Douala',
        language: 'EN',
      });
    });

    it('400 OTP_INVALID for an unknown phone (no account enumeration)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      expect(await errorOf(service.verifyOtp(dto))).toEqual([400, 'OTP_INVALID']);
    });

    it('409 when the account is already verified', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...user, verified: true });
      expect(await errorOf(service.verifyOtp(dto))).toEqual([409, 'ALREADY_VERIFIED']);
    });

    it('400 OTP_INVALID when there is no active code', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(null);
      expect(await errorOf(service.verifyOtp(dto))).toEqual([400, 'OTP_INVALID']);
    });

    it('400 OTP_EXPIRED without counting an attempt', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(otp({ expiresAt: new Date(Date.now() - 1) }));
      expect(await errorOf(service.verifyOtp(dto))).toEqual([400, 'OTP_EXPIRED']);
      expect(prisma.otpCode.updateMany).not.toHaveBeenCalled();
    });

    it('429 once the attempts are used up', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(otp({ attempts: 5 }));
      expect(await errorOf(service.verifyOtp(dto))).toEqual([429, 'OTP_TOO_MANY_ATTEMPTS']);
    });

    it('429 when a parallel request took the last attempt', async () => {
      prisma.otpCode.updateMany.mockResolvedValue({ count: 0 });
      expect(await errorOf(service.verifyOtp(dto))).toEqual([429, 'OTP_TOO_MANY_ATTEMPTS']);
    });

    it('400 on a wrong code, counts the attempt and does not verify', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(otp({ attempts: 3 }));
      await expect(service.verifyOtp({ phone: PHONE, code: '000000' })).rejects.toMatchObject({
        response: { code: 'OTP_INVALID', message: 'Invalid verification code, 1 attempt(s) left' },
      });
      expect(prisma.otpCode.updateMany).toHaveBeenCalledWith({
        where: { id: 'o-1', consumedAt: null, attempts: { lt: 5 } },
        data: { attempts: { increment: 1 } },
      });
      expect(prisma.user.update).not.toHaveBeenCalled();
      expect(events.publish).not.toHaveBeenCalled();
      expect(bcrypt.compare).toHaveBeenCalledWith('000000', 'hashed:123456');
    });
  });

  describe('resendOtp', () => {
    const dto = { phone: PHONE };

    beforeEach(() => {
      prisma.user.findUnique.mockResolvedValue(user);
    });

    it('expires older codes and sends a new one', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(otp());
      const res = await service.resendOtp(dto);

      expect(res).toEqual({ phone: PHONE, expiresInSeconds: 300 });
      expect(prisma.otpCode.updateMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', consumedAt: null },
        data: { expiresAt: expect.any(Date) },
      });
      expect(prisma.otpCode.create).toHaveBeenCalled();
      expect(sms.send).toHaveBeenCalledTimes(1);
    });

    it('works when the user has no previous code', async () => {
      await expect(service.resendOtp(dto)).resolves.toMatchObject({ phone: PHONE });
    });

    it('429 within 60 seconds of the previous code', async () => {
      prisma.otpCode.findFirst.mockResolvedValue(otp({ createdAt: new Date(Date.now() - 10_000) }));
      expect(await errorOf(service.resendOtp(dto))).toEqual([429, 'OTP_RESEND_TOO_SOON']);
      expect(sms.send).not.toHaveBeenCalled();
    });

    it('404 for an unknown phone', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      expect(await errorOf(service.resendOtp(dto))).toEqual([404, 'USER_NOT_FOUND']);
    });

    it('409 when the account is already verified', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...user, verified: true });
      expect(await errorOf(service.resendOtp(dto))).toEqual([409, 'ALREADY_VERIFIED']);
    });
  });
});

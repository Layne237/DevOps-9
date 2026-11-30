import { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { SmsSender } from '../../src/auth/sms/sms-sender';
import { PrismaService } from '../../src/prisma/prisma.service';
import { FakePrismaService } from './fake-prisma';

/** Keeps every SMS so tests can read the OTP that was "sent". */
export class RecordingSmsSender extends SmsSender {
  sent: { phone: string; message: string }[] = [];

  async send(phone: string, message: string): Promise<void> {
    this.sent.push({ phone, message });
  }

  /** The 6-digit code of the last SMS sent to this phone. */
  lastCode(phone: string): string {
    const sms = [...this.sent].reverse().find((s) => s.phone === phone);
    const code = sms?.message.match(/\b(\d{6})\b/)?.[1];
    if (!code) throw new Error(`no OTP sent to ${phone}`);
    return code;
  }
}

export interface TestApp {
  app: INestApplication;
  prisma: FakePrismaService;
  sms: RecordingSmsSender;
}

/**
 * Full AppModule with an in-memory database and recorded SMS; no external services.
 * `extraModules` lets a test mount its own controllers (e.g. a route protected by @Roles).
 */
export async function createTestApp(extraModules: Type<unknown>[] = []): Promise<TestApp> {
  const prisma = new FakePrismaService();
  const sms = new RecordingSmsSender();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule, ...extraModules] })
    .overrideProvider(PrismaService)
    .useValue(prisma)
    .overrideProvider(SmsSender)
    .useValue(sms)
    .compile();
  const app = configureApp(moduleRef.createNestApplication());
  await app.init();
  return { app, prisma, sms };
}

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { NotificationRepository } from '../../src/notification.repository';
import { PrismaService } from '../../src/prisma/prisma.service';
import { SmsSender } from '../../src/sms/sms-sender';
import { InMemoryNotificationRepository } from './in-memory-notification.repository';

/** Keeps every SMS so tests can read it; `failNext` simulates a provider outage. */
export class RecordingSmsSender extends SmsSender {
  sent: { phone: string; message: string }[] = [];
  failNext = false;

  async send(phone: string, message: string): Promise<void> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('provider down');
    }
    this.sent.push({ phone, message });
  }
}

export interface TestApp {
  app: INestApplication;
  repo: InMemoryNotificationRepository;
  sms: RecordingSmsSender;
}

/** Full AppModule with an in-memory repository and recorded SMS: no database, no provider. */
export async function createTestApp(): Promise<TestApp> {
  const repo = new InMemoryNotificationRepository();
  const sms = new RecordingSmsSender();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue({})
    .overrideProvider(NotificationRepository)
    .useValue(repo)
    .overrideProvider(SmsSender)
    .useValue(sms)
    .compile();
  const app = configureApp(moduleRef.createNestApplication());
  await app.init();
  return { app, repo, sms };
}

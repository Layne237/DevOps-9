import { Module } from '@nestjs/common';
import { NotificationEventsHandler } from './events/notification-events.handler';
import { HealthController } from './health/health.controller';
import { NotificationRepository } from './notification.repository';
import { NotificationsController } from './notifications/notifications.controller';
import { NotificationsService } from './notifications/notifications.service';
import { PrismaNotificationRepository } from './prisma-notification.repository';
import { PrismaModule } from './prisma/prisma.module';
import { InternalSmsController } from './sms/internal-sms.controller';
import { ConsoleSmsSender, SmsSender } from './sms/sms-sender';
import { SmsService } from './sms/sms.service';
import { SupportController } from './support/support.controller';

@Module({
  imports: [PrismaModule],
  controllers: [
    HealthController,
    NotificationsController,
    SupportController,
    InternalSmsController,
  ],
  providers: [
    NotificationsService,
    SmsService,
    NotificationEventsHandler,
    { provide: NotificationRepository, useClass: PrismaNotificationRepository },
    { provide: SmsSender, useClass: ConsoleSmsSender },
  ],
})
export class AppModule {}

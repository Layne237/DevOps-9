import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EventPublisher, LoggingEventPublisher } from './events/event-publisher';
import { ConsoleSmsSender, SmsSender } from './sms/sms-sender';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: SmsSender, useClass: ConsoleSmsSender },
    { provide: EventPublisher, useClass: LoggingEventPublisher },
  ],
})
export class AuthModule {}

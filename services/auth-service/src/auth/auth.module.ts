import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConsoleSmsSender, SmsSender } from './sms/sms-sender';

@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: SmsSender, useClass: ConsoleSmsSender }],
})
export class AuthModule {}

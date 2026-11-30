import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from '../config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EventPublisher, LoggingEventPublisher } from './events/event-publisher';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { SessionService } from './session.service';
import { ConsoleSmsSender, SmsSender } from './sms/sms-sender';
import { TokenService } from './tokens/token.service';

@Module({
  imports: [JwtModule.register({ secret: JWT_SECRET })],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    TokenService,
    JwtAuthGuard,
    RolesGuard,
    { provide: SmsSender, useClass: ConsoleSmsSender },
    { provide: EventPublisher, useClass: LoggingEventPublisher },
  ],
  // Other modules of this service (users/me in FR-A03) protect routes with these guards.
  exports: [TokenService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}

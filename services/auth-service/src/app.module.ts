import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';

// Feature modules for this service are added here (see the service README for the list).
@Module({
  imports: [PrismaModule, AuthModule, UsersModule],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}

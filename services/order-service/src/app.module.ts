import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { OrdersModule } from './orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, OrdersModule],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}

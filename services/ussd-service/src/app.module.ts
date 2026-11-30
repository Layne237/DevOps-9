import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

// Feature modules for this service are added here (see the service README for the list).
@Module({
  imports: [],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}

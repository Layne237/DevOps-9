import { Module } from '@nestjs/common';
import { EventPublisher, LoggingEventPublisher } from './events/event-publisher';
import { FeedbackRepository } from './feedback.repository';
import { HealthController } from './health/health.controller';
import { PrismaFeedbackRepository } from './prisma-feedback.repository';
import { PrismaModule } from './prisma/prisma.module';
import { OrderEventsHandler } from './reviews/order-events.handler';
import { ReportsController } from './reports/reports.controller';
import { ReportsService } from './reports/reports.service';
import { ReviewsController } from './reviews/reviews.controller';
import { ReviewsService } from './reviews/reviews.service';

@Module({
  imports: [PrismaModule],
  controllers: [HealthController, ReviewsController, ReportsController],
  providers: [
    ReviewsService,
    ReportsService,
    OrderEventsHandler,
    { provide: FeedbackRepository, useClass: PrismaFeedbackRepository },
    { provide: EventPublisher, useClass: LoggingEventPublisher },
  ],
})
export class AppModule {}

import { Injectable } from '@nestjs/common';
import { EventPublisher } from '../events/event-publisher';
import { FeedbackRepository } from '../feedback.repository';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(
    private readonly repo: FeedbackRepository,
    private readonly events: EventPublisher,
  ) {}

  /** FR-AD03: anyone signed in can report a listing, a review or a user; admin-service moderates. */
  async create(reporterId: string, dto: CreateReportDto) {
    const report = await this.repo.createReport({ ...dto, reporterId });
    await this.events.publish('content.reported', {
      targetType: report.targetType,
      targetId: report.targetId,
      reason: report.reason,
      reporterId,
    });
    return {
      id: report.id,
      targetType: report.targetType,
      targetId: report.targetId,
      status: report.status,
      createdAt: report.createdAt.toISOString(),
    };
  }
}

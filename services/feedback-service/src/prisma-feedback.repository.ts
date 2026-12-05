import { Injectable } from '@nestjs/common';
import {
  FeedbackRepository,
  Page,
  RatableOrderRecord,
  RatingSummary,
  ReportRecord,
  ReviewRecord,
} from './feedback.repository';
import { PrismaService } from './prisma/prisma.service';

/** Prisma error code for "unique constraint failed". */
const UNIQUE_VIOLATION = 'P2002';

@Injectable()
export class PrismaFeedbackRepository extends FeedbackRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async saveRatableOrder(order: RatableOrderRecord): Promise<void> {
    await this.prisma.ratableOrder.upsert({
      where: { orderId: order.orderId },
      create: order,
      update: { deliveredAt: order.deliveredAt },
    });
  }

  findRatableOrder(orderId: string): Promise<RatableOrderRecord | null> {
    return this.prisma.ratableOrder.findUnique({ where: { orderId } });
  }

  findReviewByOrder(orderId: string): Promise<ReviewRecord | null> {
    return this.prisma.review.findUnique({ where: { orderId } });
  }

  async createReview(data: Omit<ReviewRecord, 'id' | 'createdAt'>): Promise<ReviewRecord | null> {
    try {
      return await this.prisma.review.create({ data });
    } catch (err) {
      if ((err as { code?: string }).code === UNIQUE_VIOLATION) return null;
      throw err;
    }
  }

  async listReviews(sellerId: string, skip: number, take: number): Promise<Page<ReviewRecord>> {
    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { sellerId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.review.count({ where: { sellerId } }),
    ]);
    return { items, total };
  }

  async ratingSummary(sellerId: string): Promise<RatingSummary> {
    const groups = await this.prisma.review.groupBy({
      by: ['stars'],
      where: { sellerId },
      _count: { _all: true },
    });
    const distribution = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    let count = 0;
    let sum = 0;
    for (const g of groups) {
      const n = g._count._all;
      distribution[String(g.stars) as keyof typeof distribution] = n;
      count += n;
      sum += g.stars * n;
    }
    return { count, average: count === 0 ? 0 : Math.round((sum / count) * 10) / 10, distribution };
  }

  createReport(
    data: Pick<ReportRecord, 'targetType' | 'targetId' | 'reason' | 'reporterId'>,
  ): Promise<ReportRecord> {
    return this.prisma.report.create({ data });
  }
}

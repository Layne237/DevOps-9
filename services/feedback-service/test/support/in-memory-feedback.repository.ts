import { randomUUID } from 'node:crypto';
import {
  FeedbackRepository,
  Page,
  RatableOrderRecord,
  RatingSummary,
  ReportRecord,
  ReviewRecord,
} from '../../src/feedback.repository';

/** In-memory stand-in for the database, so tests need no PostgreSQL. */
export class InMemoryFeedbackRepository extends FeedbackRepository {
  orders = new Map<string, RatableOrderRecord>();
  reviews: ReviewRecord[] = [];
  reports: ReportRecord[] = [];

  async saveRatableOrder(order: RatableOrderRecord): Promise<void> {
    this.orders.set(order.orderId, order);
  }

  async findRatableOrder(orderId: string): Promise<RatableOrderRecord | null> {
    return this.orders.get(orderId) ?? null;
  }

  async findReviewByOrder(orderId: string): Promise<ReviewRecord | null> {
    return this.reviews.find((r) => r.orderId === orderId) ?? null;
  }

  async createReview(data: Omit<ReviewRecord, 'id' | 'createdAt'>): Promise<ReviewRecord | null> {
    if (this.reviews.some((r) => r.orderId === data.orderId)) return null;
    const review = { ...data, id: randomUUID(), createdAt: new Date() };
    this.reviews.push(review);
    return review;
  }

  async listReviews(sellerId: string, skip: number, take: number): Promise<Page<ReviewRecord>> {
    const all = this.reviews
      .filter((r) => r.sellerId === sellerId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: all.slice(skip, skip + take), total: all.length };
  }

  async ratingSummary(sellerId: string): Promise<RatingSummary> {
    const mine = this.reviews.filter((r) => r.sellerId === sellerId);
    const distribution = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    for (const r of mine) distribution[String(r.stars) as keyof typeof distribution] += 1;
    const sum = mine.reduce((acc, r) => acc + r.stars, 0);
    return {
      count: mine.length,
      average: mine.length === 0 ? 0 : Math.round((sum / mine.length) * 10) / 10,
      distribution,
    };
  }

  async createReport(
    data: Pick<ReportRecord, 'targetType' | 'targetId' | 'reason' | 'reporterId'>,
  ): Promise<ReportRecord> {
    const report: ReportRecord = {
      ...data,
      id: randomUUID(),
      status: 'OPEN',
      createdAt: new Date(),
    };
    this.reports.push(report);
    return report;
  }
}

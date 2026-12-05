/** Records as the service sees them (kept independent from the generated Prisma types). */
export interface RatableOrderRecord {
  orderId: string;
  buyerId: string;
  sellerId: string;
  deliveredAt: Date;
}

export interface ReviewRecord {
  id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  stars: number;
  comment: string | null;
  createdAt: Date;
}

export type ReportTargetType = 'LISTING' | 'REVIEW' | 'USER';

export interface ReportRecord {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  reporterId: string;
  status: string;
  createdAt: Date;
}

export interface RatingSummary {
  count: number;
  /** 1 to 5, one decimal; 0 when there is no review yet */
  average: number;
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
}

export interface Page<T> {
  items: T[];
  total: number;
}

/**
 * Port to the database. The abstract class is the DI token: production uses
 * PrismaFeedbackRepository, tests use InMemoryFeedbackRepository (no database needed in CI).
 */
export abstract class FeedbackRepository {
  abstract saveRatableOrder(order: RatableOrderRecord): Promise<void>;
  abstract findRatableOrder(orderId: string): Promise<RatableOrderRecord | null>;
  abstract findReviewByOrder(orderId: string): Promise<ReviewRecord | null>;
  /** Returns null when a review already exists for this order (unique orderId). */
  abstract createReview(data: Omit<ReviewRecord, 'id' | 'createdAt'>): Promise<ReviewRecord | null>;
  abstract listReviews(sellerId: string, skip: number, take: number): Promise<Page<ReviewRecord>>;
  abstract ratingSummary(sellerId: string): Promise<RatingSummary>;
  abstract createReport(
    data: Pick<ReportRecord, 'targetType' | 'targetId' | 'reason' | 'reporterId'>,
  ): Promise<ReportRecord>;
}

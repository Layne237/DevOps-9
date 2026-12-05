import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { EventPublisher } from '../events/event-publisher';
import { FeedbackRepository, Page, RatingSummary, ReviewRecord } from '../feedback.repository';
import { CreateReviewDto } from './dto/create-review.dto';

export interface ReviewView {
  id: string;
  orderId: string;
  sellerId: string;
  stars: number;
  comment: string | null;
  createdAt: string;
}

export interface PagedReviews {
  items: ReviewView[];
  page: number;
  limit: number;
  total: number;
}

const toView = (r: ReviewRecord): ReviewView => ({
  id: r.id,
  orderId: r.orderId,
  sellerId: r.sellerId,
  stars: r.stars,
  comment: r.comment,
  createdAt: r.createdAt.toISOString(),
});

@Injectable()
export class ReviewsService {
  constructor(
    private readonly repo: FeedbackRepository,
    private readonly events: EventPublisher,
  ) {}

  /**
   * FR-B05: the buyer of a delivered order rates the seller, once per order.
   * The seller is taken from the delivered order (never from the request body).
   */
  async create(buyerId: string, dto: CreateReviewDto): Promise<ReviewView> {
    const order = await this.repo.findRatableOrder(dto.orderId);
    if (!order) {
      throw new ForbiddenException({
        code: 'ORDER_NOT_DELIVERED',
        message: 'This order is not delivered yet, or does not exist',
      });
    }
    if (order.buyerId !== buyerId) {
      throw new ForbiddenException({
        code: 'NOT_ORDER_BUYER',
        message: 'Only the buyer of this order can review it',
      });
    }

    const review = await this.repo.createReview({
      orderId: order.orderId,
      buyerId,
      sellerId: order.sellerId,
      stars: dto.stars,
      comment: dto.comment ? dto.comment : null,
    });
    if (!review) {
      throw new ConflictException({
        code: 'ALREADY_REVIEWED',
        message: 'You already reviewed this order',
      });
    }

    await this.events.publish('review.created', {
      reviewId: review.id,
      sellerId: review.sellerId,
      stars: review.stars,
    });
    return toView(review);
  }

  async list(sellerId: string, page: number, limit: number): Promise<PagedReviews> {
    const result: Page<ReviewRecord> = await this.repo.listReviews(
      sellerId,
      (page - 1) * limit,
      limit,
    );
    return { items: result.items.map(toView), page, limit, total: result.total };
  }

  async rating(sellerId: string): Promise<{ sellerId: string } & RatingSummary> {
    return { sellerId, ...(await this.repo.ratingSummary(sellerId)) };
  }
}

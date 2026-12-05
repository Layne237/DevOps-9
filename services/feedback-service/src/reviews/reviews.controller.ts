import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, GatewayUser, GatewayUserGuard } from '../common/current-user';
import { CreateReviewDto } from './dto/create-review.dto';
import { ListReviewsQuery } from './dto/list-reviews.dto';
import { PagedReviews, ReviewsService, ReviewView } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  /** POST /api/feedback/ratings: rate the seller of one of my delivered orders. */
  @Post('feedback/ratings')
  @UseGuards(GatewayUserGuard)
  create(@CurrentUser() user: GatewayUser, @Body() dto: CreateReviewDto): Promise<ReviewView> {
    return this.reviews.create(user.id, dto);
  }

  /** GET /api/reviews?sellerId=... */
  @Get('reviews')
  list(@Query() query: ListReviewsQuery): Promise<PagedReviews> {
    return this.reviews.list(query.sellerId, query.page, query.limit);
  }

  /** GET /api/sellers/:id/rating */
  @Get('sellers/:id/rating')
  @HttpCode(200)
  rating(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.reviews.rating(id);
  }
}

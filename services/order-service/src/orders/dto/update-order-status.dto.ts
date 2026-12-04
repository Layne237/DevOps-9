import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.types';

export class UpdateOrderStatusDto {
  @IsIn([...ORDER_STATUSES])
  status!: OrderStatus;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  note?: string;
}

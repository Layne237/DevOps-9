import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { FULFILLMENT_METHODS, type FulfillmentMethod } from '../order.types';

export class CreateOrderDto {
  @IsUUID()
  productId!: string;

  @IsUUID()
  sellerId!: string;

  @IsString()
  @Length(1, 120)
  productName!: string;

  @IsString()
  @Length(1, 20)
  unit!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  quantity!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000000)
  unitPriceFcfa!: number;

  @IsIn([...FULFILLMENT_METHODS])
  fulfillment!: FulfillmentMethod;

  @ValidateIf((dto: CreateOrderDto) => dto.fulfillment === 'PICKUP')
  @IsString()
  @Length(1, 80)
  pickupTown?: string;

  @ValidateIf((dto: CreateOrderDto) => dto.fulfillment === 'DELIVERY')
  @IsString()
  @Length(1, 200)
  deliveryAddress?: string;

  @ValidateIf((dto: CreateOrderDto) => dto.fulfillment === 'DELIVERY')
  @Matches(/^\+237\d{9}$/, { message: 'deliveryPhone must be E.164 (+237 followed by 9 digits)' })
  deliveryPhone?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  note?: string;
}

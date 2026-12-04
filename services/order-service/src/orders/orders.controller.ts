import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Actor, type CurrentUser } from '../common/current-user.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { ListOrdersQueryDto } from './dto/list-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Body() dto: CreateOrderDto, @Actor() actor: CurrentUser) {
    return this.orders.create(dto, actor.id);
  }

  @Get()
  findAll(@Actor() actor: CurrentUser, @Query() query: ListOrdersQueryDto) {
    return this.orders.findAll(actor, query);
  }

  @Get('stats/seller')
  sellerStats(@Actor() actor: CurrentUser) {
    return this.orders.sellerStats(actor.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Actor() actor: CurrentUser) {
    return this.orders.findOne(id, actor);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @Actor() actor: CurrentUser,
  ) {
    return this.orders.updateStatus(id, dto, actor);
  }
}

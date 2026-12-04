import { Module } from '@nestjs/common';
import {
  LoggingOrderEventPublisher,
  ORDER_EVENT_PUBLISHER,
  RabbitMqOrderEventPublisher,
} from '../events/order-event.publisher';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersService,
    LoggingOrderEventPublisher,
    { provide: ORDER_EVENT_PUBLISHER, useClass: RabbitMqOrderEventPublisher },
  ],
})
export class OrdersModule {}

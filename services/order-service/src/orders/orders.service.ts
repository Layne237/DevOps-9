import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { CurrentUser } from '../common/current-user.decorator';
import { ORDER_EVENT_PUBLISHER, type OrderEventPublisher } from '../events/order-event.publisher';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateOrderDto } from './dto/create-order.dto';
import type { ListOrdersQueryDto } from './dto/list-orders.dto';
import type { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { canTransition, type OrderStatus } from './order.types';

type OrderWithDetails = Prisma.OrderGetPayload<{ include: { items: true; history: true } }>;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(ORDER_EVENT_PUBLISHER) private readonly events: OrderEventPublisher,
  ) {}

  async create(dto: CreateOrderDto, buyerId: string): Promise<OrderWithDetails> {
    this.assertFulfillment(dto);
    const totalFcfa = dto.unitPriceFcfa * dto.quantity;

    const order = await this.prisma.order.create({
      data: {
        buyerId,
        sellerId: dto.sellerId,
        productId: dto.productId,
        productName: dto.productName,
        unit: dto.unit,
        quantity: dto.quantity,
        unitPriceFcfa: dto.unitPriceFcfa,
        totalFcfa,
        fulfillment: dto.fulfillment,
        pickupTown: dto.pickupTown,
        deliveryAddress: dto.deliveryAddress,
        deliveryPhone: dto.deliveryPhone,
        note: dto.note,
        items: {
          create: [
            {
              productId: dto.productId,
              productName: dto.productName,
              unit: dto.unit,
              quantity: dto.quantity,
              unitPriceFcfa: dto.unitPriceFcfa,
              lineTotalFcfa: totalFcfa,
            },
          ],
        },
        history: { create: { to: 'PENDING', changedBy: buyerId } },
      },
      include: { items: true, history: true },
    });

    await this.events.publish({
      type: 'order.created',
      data: {
        orderId: order.id,
        buyerId: order.buyerId,
        sellerId: order.sellerId,
        productId: order.productId,
        quantity: order.quantity,
        totalFcfa: order.totalFcfa,
      },
    });

    return order;
  }

  async findAll(actor: CurrentUser, query: ListOrdersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.OrderWhereInput = {};

    if (actor.role === 'SELLER') where.sellerId = actor.id;
    else if (actor.role !== 'ADMIN') where.buyerId = actor.id;
    if (query.status) where.status = query.status;

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { items: true },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, page, limit, total };
  }

  async findOne(id: string, actor: CurrentUser): Promise<OrderWithDetails> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true, history: true },
    });
    if (!order) throw this.notFound();
    this.assertCanView(order, actor);
    return order;
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    actor: CurrentUser,
  ): Promise<OrderWithDetails> {
    const order = await this.findOne(id, actor);
    this.assertCanChangeStatus(order, actor, dto.status);

    const from = order.status as OrderStatus;
    if (!canTransition(from, dto.status)) {
      throw new BadRequestException({
        code: 'INVALID_STATUS_TRANSITION',
        message: `Cannot change status from ${from} to ${dto.status}`,
      });
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        history: {
          create: { from, to: dto.status, changedBy: actor.id, note: dto.note },
        },
      },
      include: { items: true, history: true },
    });

    await this.events.publish({
      type: 'order.status_changed',
      data: { orderId: updated.id, from, to: dto.status },
    });

    return updated;
  }

  async sellerStats(sellerId: string) {
    const orders = await this.prisma.order.findMany({
      where: { sellerId },
      orderBy: { createdAt: 'desc' },
    });

    const count = (status: OrderStatus) => orders.filter((o) => o.status === status).length;
    const activeOrders = count('PENDING') + count('CONFIRMED') + count('IN_TRANSIT');
    const revenueFcfa = orders
      .filter((o) => o.status === 'DELIVERED')
      .reduce((sum, o) => sum + o.totalFcfa, 0);

    return {
      totalOrders: orders.length,
      activeOrders,
      pendingOrders: count('PENDING'),
      deliveredOrders: count('DELIVERED'),
      cancelledOrders: count('CANCELLED'),
      revenueFcfa,
      recentOrders: orders.slice(0, 5).map((o) => ({
        id: o.id,
        productName: o.productName,
        totalFcfa: o.totalFcfa,
        status: o.status,
        createdAt: o.createdAt,
      })),
    };
  }

  private assertFulfillment(dto: CreateOrderDto): void {
    if (dto.fulfillment === 'PICKUP' && !dto.pickupTown) {
      throw new BadRequestException({
        code: 'PICKUP_TOWN_REQUIRED',
        message: 'pickupTown is required when fulfillment is PICKUP',
      });
    }
    if (dto.fulfillment === 'DELIVERY' && (!dto.deliveryAddress || !dto.deliveryPhone)) {
      throw new BadRequestException({
        code: 'DELIVERY_DETAILS_REQUIRED',
        message: 'deliveryAddress and deliveryPhone are required when fulfillment is DELIVERY',
      });
    }
  }

  private assertCanView(order: { buyerId: string; sellerId: string }, actor: CurrentUser): void {
    if (actor.role === 'ADMIN') return;
    if (actor.role === 'SELLER' && order.sellerId === actor.id) return;
    if (actor.role !== 'SELLER' && order.buyerId === actor.id) return;
    throw this.notFound();
  }

  private assertCanChangeStatus(
    order: { status: string; buyerId: string; sellerId: string },
    actor: CurrentUser,
    to: OrderStatus,
  ): void {
    if (actor.role === 'ADMIN') return;
    if (actor.role === 'SELLER') {
      if (order.sellerId !== actor.id) throw this.notFound();
      return;
    }
    if (order.buyerId !== actor.id) throw this.notFound();
    if (to !== 'CANCELLED' || order.status !== 'PENDING') {
      throw new ForbiddenException({
        code: 'FORBIDDEN_STATUS_CHANGE',
        message: 'A buyer can only cancel a pending order',
      });
    }
  }

  private notFound(): NotFoundException {
    return new NotFoundException({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
  }
}

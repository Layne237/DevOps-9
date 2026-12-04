import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CurrentUser } from '../src/common/current-user.decorator';
import type { CreateOrderDto } from '../src/orders/dto/create-order.dto';
import { OrdersService } from '../src/orders/orders.service';
import { FakePrismaService } from './support/fake-prisma';

type Published = { type: string; data: Record<string, unknown> };

function setup() {
  const prisma = new FakePrismaService();
  const published: Published[] = [];
  const events = {
    published,
    publish: async (event: Published) => {
      published.push(event);
    },
  };
  const service = new OrdersService(prisma as never, events);
  return { prisma, service, published };
}

function baseDto(): CreateOrderDto {
  return {
    productId: randomUUID(),
    sellerId: randomUUID(),
    productName: 'Roma tomatoes',
    unit: 'bag',
    quantity: 2,
    unitPriceFcfa: 3000,
    fulfillment: 'PICKUP',
    pickupTown: 'Foumbot',
  } as CreateOrderDto;
}

const seller = (id: string): CurrentUser => ({ id, role: 'SELLER' });
const buyer = (id: string): CurrentUser => ({ id, role: 'BUYER' });

async function moveToDelivered(service: OrdersService, id: string, sellerId: string) {
  const actor = seller(sellerId);
  await service.updateStatus(id, { status: 'CONFIRMED' }, actor);
  await service.updateStatus(id, { status: 'IN_TRANSIT' }, actor);
  await service.updateStatus(id, { status: 'DELIVERED' }, actor);
}

describe('OrdersService', () => {
  it('creates an order, computes the total and publishes order.created', async () => {
    const { service, published } = setup();
    const dto = baseDto();
    const buyerId = randomUUID();

    const order = await service.create(dto, buyerId);

    expect(order.totalFcfa).toBe(6000);
    expect(order.status).toBe('PENDING');
    expect(order.items).toHaveLength(1);
    expect(order.history).toHaveLength(1);
    expect(published[0]).toMatchObject({
      type: 'order.created',
      data: { orderId: order.id, buyerId, totalFcfa: 6000 },
    });
  });

  it('rejects a PICKUP order without a town', async () => {
    const { service } = setup();
    const dto = { ...baseDto(), pickupTown: undefined };
    await expect(service.create(dto, randomUUID())).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a DELIVERY order without address or phone', async () => {
    const { service } = setup();
    const dto = { ...baseDto(), fulfillment: 'DELIVERY' as const, pickupTown: undefined };
    await expect(service.create(dto, randomUUID())).rejects.toBeInstanceOf(BadRequestException);
  });

  it('publishes order.status_changed on a valid transition', async () => {
    const { service, published } = setup();
    const dto = baseDto();
    const order = await service.create(dto, randomUUID());

    const updated = await service.updateStatus(
      order.id,
      { status: 'CONFIRMED' },
      seller(dto.sellerId),
    );

    expect(updated.status).toBe('CONFIRMED');
    expect(published.at(-1)).toMatchObject({
      type: 'order.status_changed',
      data: { orderId: order.id, from: 'PENDING', to: 'CONFIRMED' },
    });
  });

  it('refuses an invalid transition', async () => {
    const { service } = setup();
    const dto = baseDto();
    const order = await service.create(dto, randomUUID());

    await expect(
      service.updateStatus(order.id, { status: 'DELIVERED' }, seller(dto.sellerId)),
    ).rejects.toMatchObject({ response: { code: 'INVALID_STATUS_TRANSITION' } });
  });

  it('lets a buyer cancel a pending order but not confirm it', async () => {
    const { service } = setup();
    const dto = baseDto();
    const buyerId = randomUUID();
    const first = await service.create(dto, buyerId);
    const second = await service.create(dto, buyerId);

    const cancelled = await service.updateStatus(first.id, { status: 'CANCELLED' }, buyer(buyerId));
    expect(cancelled.status).toBe('CANCELLED');

    await expect(
      service.updateStatus(second.id, { status: 'CONFIRMED' }, buyer(buyerId)),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('hides orders from unrelated users', async () => {
    const { service } = setup();
    const order = await service.create(baseDto(), randomUUID());
    await expect(service.findOne(order.id, buyer(randomUUID()))).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('computes seller stats from delivered orders', async () => {
    const { service } = setup();
    const first = baseDto();
    const second = baseDto();
    const third = baseDto();
    const orderA = await service.create(first, randomUUID());
    const orderB = await service.create(second, randomUUID());
    await service.create(third, randomUUID());

    await moveToDelivered(service, orderA.id, first.sellerId);
    await service.updateStatus(orderB.id, { status: 'CONFIRMED' }, seller(second.sellerId));

    const stats = await service.sellerStats(first.sellerId);

    expect(stats.totalOrders).toBe(1);
    expect(stats.deliveredOrders).toBe(1);
    expect(stats.revenueFcfa).toBe(6000);

    const otherStats = await service.sellerStats(second.sellerId);
    expect(otherStats.activeOrders).toBe(1);
    expect(otherStats.pendingOrders).toBe(0);
  });

  it('lists a buyer and a seller view with pagination', async () => {
    const { service } = setup();
    const dto = baseDto();
    const buyerId = randomUUID();
    await service.create(dto, buyerId);
    await service.create({ ...dto, sellerId: randomUUID() }, buyerId);

    const buyerPage = await service.findAll(buyer(buyerId), { page: 1, limit: 1 });
    expect(buyerPage.total).toBe(2);
    expect(buyerPage.items).toHaveLength(1);

    const sellerPage = await service.findAll(seller(dto.sellerId), {});
    expect(sellerPage.total).toBe(1);
  });
});

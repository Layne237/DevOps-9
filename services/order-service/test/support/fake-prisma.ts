import { randomUUID } from 'node:crypto';

type Row = Record<string, unknown>;
type Where = Record<string, unknown>;

function matches(row: Row, where: Where = {}): boolean {
  return Object.entries(where).every(([key, expected]) => {
    const actual = row[key];
    if (expected && typeof expected === 'object' && 'in' in expected) {
      return (expected as { in: unknown[] }).in.includes(actual);
    }
    return actual === expected;
  });
}

function sortByCreatedAt(rows: Row[], direction: 'asc' | 'desc' = 'desc'): Row[] {
  return [...rows].sort((a, b) => {
    const diff = (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime();
    return direction === 'desc' ? -diff : diff;
  });
}

/** In-memory PrismaService for unit and e2e tests: no database required in CI. */
export class FakePrismaService {
  orders: Row[] = [];
  orderItems: Row[] = [];
  orderHistory: Row[] = [];

  async $connect(): Promise<void> {}
  async $disconnect(): Promise<void> {}

  reset(): void {
    this.orders = [];
    this.orderItems = [];
    this.orderHistory = [];
  }

  private decorate(order: Row): Row {
    return {
      ...order,
      items: this.orderItems.filter((item) => item.orderId === order.id),
      history: sortByCreatedAt(
        this.orderHistory.filter((row) => row.orderId === order.id),
        'asc',
      ),
    };
  }

  order = {
    create: async ({ data }: { data: Record<string, unknown> }): Promise<Row> => {
      const now = new Date();
      const { items, history, ...rest } = data as {
        items?: { create?: Row[] };
        history?: { create?: Row };
        [key: string]: unknown;
      };
      const order: Row = {
        id: randomUUID(),
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        ...rest,
      };
      const itemRows = (items?.create ?? []).map((item) => ({
        id: randomUUID(),
        orderId: order.id,
        ...item,
      }));
      const historyRows = (history?.create ? [history.create] : []).map((entry) => ({
        id: randomUUID(),
        orderId: order.id,
        from: null,
        createdAt: now,
        ...entry,
      }));
      this.orders.push(order);
      this.orderItems.push(...itemRows);
      this.orderHistory.push(...historyRows);
      return this.decorate(order);
    },

    findMany: async ({
      where,
      orderBy,
      skip,
      take,
    }: {
      where?: Where;
      orderBy?: { createdAt?: 'asc' | 'desc' };
      skip?: number;
      take?: number;
    } = {}): Promise<Row[]> => {
      const rows = this.orders.filter((order) => matches(order, where));
      const sorted = sortByCreatedAt(rows, orderBy?.createdAt ?? 'asc');
      const page = sorted.slice(skip ?? 0, take === undefined ? undefined : (skip ?? 0) + take);
      return page.map((order) => this.decorate(order));
    },

    count: async ({ where }: { where?: Where } = {}): Promise<number> =>
      this.orders.filter((order) => matches(order, where)).length,

    findUnique: async ({ where }: { where: Where }): Promise<Row | null> => {
      const order = this.orders.find((row) => matches(row, where));
      return order ? this.decorate(order) : null;
    },

    update: async ({
      where,
      data,
    }: {
      where: Where;
      data: Record<string, unknown>;
    }): Promise<Row> => {
      const order = this.orders.find((row) => matches(row, where));
      if (!order) throw Object.assign(new Error('Record not found'), { code: 'P2025' });
      const { history, ...rest } = data as {
        history?: { create?: Row };
        [key: string]: unknown;
      };
      Object.assign(order, rest, { updatedAt: new Date() });
      if (history?.create) {
        this.orderHistory.push({
          id: randomUUID(),
          orderId: order.id,
          createdAt: new Date(),
          ...history.create,
        });
      }
      return this.decorate(order);
    },
  };
}

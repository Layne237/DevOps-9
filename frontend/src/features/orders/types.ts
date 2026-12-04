import type { OrderStatus } from '../../components/StatusChip';

export type { OrderStatus };

export type FulfillmentMethod = 'PICKUP' | 'DELIVERY';

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPriceFcfa: number;
  lineTotalFcfa: number;
};

export type OrderStatusHistory = {
  id: string;
  from: OrderStatus | null;
  to: OrderStatus;
  changedBy?: string | null;
  note?: string | null;
  createdAt: string;
};

export type Order = {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPriceFcfa: number;
  totalFcfa: number;
  status: OrderStatus;
  fulfillment: FulfillmentMethod;
  pickupTown?: string | null;
  deliveryAddress?: string | null;
  deliveryPhone?: string | null;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  history?: OrderStatusHistory[];
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
};

export type CreateOrderInput = {
  productId: string;
  sellerId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPriceFcfa: number;
  fulfillment: FulfillmentMethod;
  pickupTown?: string;
  deliveryAddress?: string;
  deliveryPhone?: string;
  note?: string;
};

/** Snapshot passed by the product detail screen, or fetched from product-service. */
export type ProductSummary = {
  id: string;
  sellerId: string;
  crop: string;
  unit: string;
  priceFcfa: number;
  town?: string;
};

export type SellerStats = {
  totalOrders: number;
  activeOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  revenueFcfa: number;
  recentOrders: {
    id: string;
    productName: string;
    totalFcfa: number;
    status: OrderStatus;
    createdAt: string;
  }[];
};

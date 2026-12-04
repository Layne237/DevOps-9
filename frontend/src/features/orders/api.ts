import type { CreateOrderInput, Order, OrderStatus, Paginated, SellerStats } from './types';

const ORDERS_BASE = '/api/orders';
const PRODUCTS_BASE = '/api/products';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = 'ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });

  if (!response.ok) {
    let message = response.statusText;
    let code = 'ERROR';
    try {
      const body = (await response.json()) as { error?: { message?: string; code?: string } };
      message = body.error?.message ?? message;
      code = body.error?.code ?? code;
    } catch {
      // Not JSON (gateway error page): keep the status text.
    }
    throw new ApiError(message, response.status, code);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function listOrders(params: { page?: number; limit?: number; status?: OrderStatus } = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.status) search.set('status', params.status);
  const query = search.toString();
  return request<Paginated<Order>>(`${ORDERS_BASE}${query ? `?${query}` : ''}`);
}

export function getOrder(id: string) {
  return request<Order>(`${ORDERS_BASE}/${id}`);
}

export function createOrder(input: CreateOrderInput) {
  return request<Order>(ORDERS_BASE, { method: 'POST', body: JSON.stringify(input) });
}

export function updateOrderStatus(id: string, status: OrderStatus, note?: string) {
  return request<Order>(`${ORDERS_BASE}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  });
}

export function getSellerStats() {
  return request<SellerStats>(`${ORDERS_BASE}/stats/seller`);
}

export function getProduct(id: string) {
  return request<{
    id: string;
    sellerId: string;
    crop: string;
    unit: string;
    priceFcfa: number;
    town?: string;
  }>(`${PRODUCTS_BASE}/${id}`);
}

export function submitRating(orderId: string, stars: number, comment?: string) {
  return request<{ id: string }>(`/api/feedback/ratings`, {
    method: 'POST',
    body: JSON.stringify({ orderId, stars, comment }),
  });
}

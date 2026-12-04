# order-service API

Base URL through the gateway: `/api/orders`. Money is an integer `priceFcfa`, dates are ISO 8601 UTC.

The gateway injects the caller as `X-User-Id` / `X-User-Role` (`BUYER`, `SELLER` or `ADMIN`).
Direct calls (local tests) must send these headers too.

## Order statuses

`PENDING → CONFIRMED → IN_TRANSIT → DELIVERED`, plus `CANCELLED`.

| From | Allowed next |
|---|---|
| `PENDING` | `CONFIRMED`, `CANCELLED` |
| `CONFIRMED` | `IN_TRANSIT`, `CANCELLED` |
| `IN_TRANSIT` | `DELIVERED` |
| `DELIVERED` | — (terminal) |
| `CANCELLED` | — (terminal) |

A seller moves the order forward; a buyer may only cancel while it is `PENDING`; an admin may do any
valid transition.

## POST /orders

Creates an order for the calling buyer and publishes `order.created`.

```http
POST /api/orders
X-User-Id: 6f1c...   (BUYER)
X-User-Role: BUYER
Content-Type: application/json
```

```json
{
  "productId": "0f8a9d4e-1c2b-4a6f-9e3d-7b5c1a2d3e4f",
  "sellerId": "8b7c6d5e-4f3a-2b1c-0d9e-8f7a6b5c4d3e",
  "productName": "Roma tomatoes",
  "unit": "bag",
  "quantity": 3,
  "unitPriceFcfa": 2500,
  "fulfillment": "PICKUP",
  "pickupTown": "Foumbot",
  "note": "Pick up before noon"
}
```

`fulfillment` is `PICKUP` (requires `pickupTown`) or `DELIVERY` (requires `deliveryAddress` and
`deliveryPhone` in E.164, `+237…`). `totalFcfa` is computed server-side as `quantity × unitPriceFcfa`.

`201 Created`:

```json
{
  "id": "3c2b1a09-8f7e-4d6c-b5a4-39281706f5e4",
  "buyerId": "6f1c...",
  "sellerId": "8b7c6d5e-4f3a-2b1c-0d9e-8f7a6b5c4d3e",
  "productId": "0f8a9d4e-1c2b-4a6f-9e3d-7b5c1a2d3e4f",
  "productName": "Roma tomatoes",
  "unit": "bag",
  "quantity": 3,
  "unitPriceFcfa": 2500,
  "totalFcfa": 7500,
  "status": "PENDING",
  "fulfillment": "PICKUP",
  "pickupTown": "Foumbot",
  "createdAt": "2026-12-04T10:00:00.000Z",
  "items": [{ "quantity": 3, "lineTotalFcfa": 7500 }],
  "history": [{ "from": null, "to": "PENDING", "changedBy": "6f1c..." }]
}
```

## GET /orders

Lists orders for the caller: a buyer sees the orders they placed, a seller sees the orders for their
products, an admin sees everything. Optional `status`, `page` (default 1) and `limit` (default 20,
max 100).

```http
GET /api/orders?page=1&limit=20&status=PENDING
```

`200 OK`: `{ "items": [ ... ], "page": 1, "limit": 20, "total": 42 }`.

## GET /orders/:id

Returns one order with its items and status history. Only the buyer, the seller or an admin can read
it; anyone else gets `404 ORDER_NOT_FOUND` (no information leak).

## PATCH /orders/:id/status

```json
{ "status": "CONFIRMED", "note": "Ready for pickup" }
```

`200 OK` with the updated order (including the new history entry) and publishes
`order.status_changed`. Invalid transitions return:

```json
{ "error": { "code": "INVALID_STATUS_TRANSITION", "message": "Cannot change status from PENDING to DELIVERED" } }
```

A buyer trying anything other than cancelling a pending order gets `403 FORBIDDEN_STATUS_CHANGE`.

## GET /orders/stats/seller

Seller dashboard totals for the calling seller (FR-S05, FR-S06). Declared before `GET /orders/:id`.

```json
{
  "totalOrders": 12,
  "activeOrders": 4,
  "pendingOrders": 2,
  "deliveredOrders": 7,
  "cancelledOrders": 1,
  "revenueFcfa": 175000,
  "recentOrders": [
    { "id": "...", "productName": "Roma tomatoes", "totalFcfa": 7500, "status": "DELIVERED", "createdAt": "2026-12-03T09:00:00.000Z" }
  ]
}
```

## Errors

`{ "error": { "code": "...", "message": "..." } }` with `400 VALIDATION_ERROR`,
`401 UNAUTHORIZED` (missing gateway headers), `403 FORBIDDEN_STATUS_CHANGE`,
`404 ORDER_NOT_FOUND`, `400 INVALID_STATUS_TRANSITION`, `400 PICKUP_TOWN_REQUIRED`,
`400 DELIVERY_DETAILS_REQUIRED`.

## Events

- `order.created` data: `orderId, buyerId, sellerId, productId, quantity, totalFcfa`.
- `order.status_changed` data: `orderId, from, to`.
- Published by `RabbitMqOrderEventPublisher` to the durable `agrolink.events` topic exchange
  (`RABBITMQ_URL`, routing key = event type, persistent JSON messages, envelope in `docs/events.md`).
  If the broker is unreachable the envelope is logged instead so order creation still succeeds.

## Known stubs

- The product name, unit and price are taken from the request until `product-service` exposes a
  price lookup; the plan is to fetch and validate them server-side.

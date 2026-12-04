# Event catalogue (RabbitMQ)

Exchange: `agrolink.events` (type `topic`). Routing key = event name. Each consumer owns its queue
(`<service>.<event>`). Payloads are JSON with a common envelope:

```json
{ "id": "uuid", "type": "order.created", "occurredAt": "2026-12-01T10:00:00Z", "source": "order-service", "data": { } }
```

| Event | Producer | Consumers | `data` |
|---|---|---|---|
| `user.registered` | auth-service (when the OTP is verified) | notification (welcome SMS), admin | `userId, role` (`SELLER`\|`BUYER`), `phone` (E.164), `town, language` (`EN`\|`FR`) |
| `user.verified` | auth-service | admin | `userId, verifiedBy` |
| `user.suspended` | auth-service | admin, product (pause listings) | `userId, reason` |
| `product.published` | product-service | admin | `productId, sellerId, crop, unit, priceFcfa, town` |
| `product.price_updated` | product-service | admin (price board) | `productId, oldPriceFcfa, newPriceFcfa` |
| `product.sold_out` | product-service | admin | `productId` |
| `ocr.drafts_ready` | ocr-service | product-service | `jobId, sellerId, drafts[{crop, quantity, unit, priceFcfa, confidence}]` |
| `order.created` | order-service | notification (SMS seller), admin | `orderId, buyerId, sellerId, productId, quantity, totalFcfa` |
| `order.status_changed` | order-service | notification (SMS buyer), feedback (opens rating when `delivered`), admin | `orderId, from, to` |
| `review.created` | feedback-service | admin | `reviewId, sellerId, stars` |
| `content.reported` | feedback-service, product-service | admin (moderation queue) | `targetType, targetId, reason, reporterId` |

## Agreed cross-owner flows
These two flows connect services owned by different members (KEGNE produces, HERMINE consumes).

1. **New order → SMS to the seller.** order-service publishes `order.created` when a buyer places an order;
   notification-service consumes it (queue `notification-service.order.created`) and sends the SMS to the seller
   identified by `sellerId`.
2. **Delivered order → rating.** order-service publishes `order.status_changed`; when `to = "delivered"`,
   feedback-service consumes it (queue `feedback-service.order.status_changed`) and opens the rating for that order.
   The buyer then submits it with `POST /api/feedback/ratings` from the rating sheet.

Rule: changing a payload = update this file in the same PR and request a review from the other owner.

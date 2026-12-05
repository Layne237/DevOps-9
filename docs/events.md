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
| `order.created` | order-service | notification (SMS seller), admin | `orderId, buyerId, sellerId, productId, productName, quantity, totalFcfa` |
| `order.status_changed` | order-service | notification (SMS buyer), feedback (opens rating when `delivered`), admin | `orderId, from, to, buyerId, sellerId` |
| `review.created` | feedback-service | admin | `reviewId, sellerId, stars` |
| `content.reported` | feedback-service, product-service | admin (moderation queue) | `targetType, targetId, reason, reporterId` |

Rule: changing a payload = update this table in the same pull request and tag the consumer's owner as reviewer.

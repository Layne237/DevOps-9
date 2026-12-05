# feedback-service API

Port 3006 · database `feedback_db` · through the gateway: `/api/feedback/ratings`, `/api/reviews`, `/api/sellers/:id/rating` (and `/api/reports`, see note).
The caller comes from the `X-User-Id` header set by the gateway. Errors: `{ "error": { "code", "message" } }`.

## POST /feedback/ratings (FR-B05)
The buyer of a **delivered** order rates the seller. One review per order. The seller is taken from the order, not from the body.

```json
// request
{ "orderId": "5b0c…uuid", "stars": 5, "comment": "Very fresh tomatoes" }
// 201
{ "id": "…", "orderId": "5b0c…", "sellerId": "…", "stars": 5, "comment": "Very fresh tomatoes", "createdAt": "2026-12-05T10:00:00.000Z" }
```
| Status | code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | stars not an integer 1-5, orderId not a UUID, unknown field |
| 401 | `TOKEN_MISSING` | no `X-User-Id` (request did not come through the gateway) |
| 403 | `ORDER_NOT_DELIVERED` | order unknown or not delivered yet |
| 403 | `NOT_ORDER_BUYER` | caller is not the buyer of that order |
| 409 | `ALREADY_REVIEWED` | this order already has a review |

Publishes `review.created`.

## GET /reviews?sellerId=&page=1&limit=20
`200 { items: [review…], page, limit, total }`, newest first. `sellerId` is required (UUID); `limit` max 100.

## GET /sellers/:id/rating
`200 { "sellerId", "count": 3, "average": 4.3, "distribution": { "1": 0, "2": 0, "3": 0, "4": 2, "5": 1 } }` (average 0 when no review).

## POST /reports (FR-AD03)
```json
{ "targetType": "LISTING" | "REVIEW" | "USER", "targetId": "…", "reason": "Fake price" }
```
`201 { id, targetType, targetId, status: "OPEN", createdAt }`. Publishes `content.reported` for the admin moderation queue.
**Note:** the gateway has no `/api/reports` route yet (it returns 404): the leader must add it.

## Events
Consumes `order.status_changed` (when `to` = delivered, stores buyer/seller so the buyer can rate). Needs `buyerId` and `sellerId` in the event.

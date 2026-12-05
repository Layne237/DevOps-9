# notification-service API

Port 3004 · database `notification_db` · through the gateway: `/api/notifications`, `/api/support/*`.
The caller comes from the `X-User-Id` header set by the gateway. Errors: `{ "error": { "code", "message" } }`.

## GET /notifications?unread=true&page=1&limit=20 (FR-U02)
My notifications, newest first.
```json
{ "items": [ { "id": "…", "type": "ORDER_STATUS", "title": "Order update", "body": "Your order is delivered.",
               "refType": "order", "refId": "…", "read": false, "createdAt": "2026-12-05T10:00:00.000Z" } ],
  "page": 1, "limit": 20, "total": 1, "unreadCount": 1 }
```
`type`: `WELCOME`, `ORDER_NEW`, `ORDER_STATUS`, `REVIEW_RECEIVED`. `refType`/`refId` tell the app what to open (`order`, `review`).

## PATCH /notifications/:id/read
`200` the notification with `read: true` (idempotent). `404 NOTIFICATION_NOT_FOUND` if it is not mine; `400` if the id is not a UUID.

## POST /support/messages (FR-B06)
```json
{ "subject": "Payment problem", "message": "The buyer never paid me after delivery." }
```
`201 { id, status: "OPEN", createdAt }`. Subject 3-100 chars, message 10-1000 chars.

## POST /internal/sms (internal only, NOT routed by the gateway)
`{ "phone": "+2376XXXXXXXX", "message": "…" }` → `202 { "status": "SENT" }`, or `502 SMS_FAILED`. Every attempt is logged in `sms_log`.
Used by auth-service to replace its `ConsoleSmsSender` stub. The SMS provider itself is a stub (`ConsoleSmsSender`) until the Africa's Talking key is available.

## Events consumed
`user.registered` (saves phone/language, welcome SMS) · `order.created` (seller) · `order.status_changed` (buyer, needs `buyerId`) · `review.created` (seller, in-app only).

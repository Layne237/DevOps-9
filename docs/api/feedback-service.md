# feedback-service API

Owner: HERMINE. See `services/feedback-service/README.md` for the full endpoint list. Fill in request/response
examples here as endpoints are built. Paths below are as seen by the service; through the gateway, prefix them
with `/api` (all protected: a valid token is required).

| Method | Path (service) | Gateway path | Used by | Notes |
|---|---|---|---|---|
| `POST` | `/feedback/ratings` | `/api/feedback/ratings` | Rating sheet (My orders, History tab) | Body: `orderId`, `stars` (1–5), optional `comment`. Allowed once per delivered order, by its buyer. Publishes `review.created`. |
| `GET` | `/sellers/:id/rating` | `/api/sellers/:id/rating` | Product detail, Seller dashboard | Average stars and number of ratings for a seller. |
| `GET` | `/reviews?sellerId=` | `/api/reviews?sellerId=` | Product detail (reviews block) | List of reviews for a seller. |
| `POST` | `/reports` | `/api/reports` *(no gateway route yet)* | Moderation | See FR-AD03. |

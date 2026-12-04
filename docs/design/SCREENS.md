# Stitch screens → routes → services → owner

All 22 screens exported from Stitch live in `docs/design/stitch/<folder>/` (`screen.png` + `code.html`).
Design tokens (colours, fonts, radii) are in `stitch/DESIGN.md` and already copied into `frontend/src/index.css`.

Rule: **whoever owns the backend service also builds its screens**, so each member works across the full stack
(screen → API → database → CI/CD).

| # | Stitch folder | Screen | Route | Frontend folder | Backend service(s) | Requirements | Owner |
|---|---|---|---|---|---|---|---|
| 1 | `agrolink_onboarding` | Onboarding | `/welcome` | `features/auth` | — | FR-A01 | SONG |
| 2 | `agrolink_login` | Log in | `/login` | `features/auth` | auth-service | FR-A02 | SONG |
| 3 | `agrolink_sign_up` | Sign up (role, name, phone, town, password) | `/signup` | `features/auth` | auth-service | FR-A01 | SONG |
| 4 | `agrolink_otp_verification` | OTP SMS verification | `/verify-otp` | `features/auth` | auth-service → notification-service (SMS) | FR-A01 | SONG |
| 5 | `agrolink_admin_dashboard_operations_escrow` | Admin dashboard (desktop) | `/admin` | `features/admin` | admin-service | FR-AD02 | SONG |
| 6 | `agrolink_admin_users_management_verification` | Users and verification (desktop) | `/admin/users` | `features/admin` | admin-service, auth-service | FR-AD01 | SONG |
| 7 | `agrolink_admin_content_moderation_dispute_queue` | Moderation queue (desktop) | `/admin/moderation` | `features/admin` | admin-service, feedback-service, product-service | FR-AD03 | SONG |
| 8 | `marketplace_agrolink_cameroon` | Marketplace home | `/` | `features/catalog` | product-service | FR-B01, FR-B07 | ATANGA |
| 9 | `search_results_filters_agrolink` | Search results and filters | `/search` | `features/catalog` | product-service | FR-B01 | ATANGA |
| 10 | `product_detail_foumbot_tomatoes` | Product detail (variant A) | `/products/:id` | `features/catalog` | product-service, feedback-service (rating) | FR-B02 | ATANGA |
| 11 | `produce_details_foumbot_tomatoes` | Product detail (variant B) | — pick one with the team | `features/catalog` | product-service | FR-B02 | ATANGA |
| 12 | `sell_produce_list_harvest` | Add product (variant A) | `/sell/new` | `features/catalog` | product-service | FR-S01 | ATANGA |
| 13 | `add_product_list_harvest` | Add product (variant B) | — pick one with the team | `features/catalog` | product-service | FR-S01 | ATANGA |
| 14 | `seller_products_my_listings` | My listings + quick price update | `/sell/listings` | `features/catalog` | product-service | FR-S02, FR-S03 | ATANGA |
| 15 | `scan_notebook_ocr_camera` | Scan my notebook (camera) | `/sell/scan` | `features/ocr` | ocr-service | FR-S04 | ATANGA |
| 16 | `review_ocr_drafts_agrolink` | Review OCR drafts | `/sell/scan/review` | `features/ocr` | ocr-service → product-service | FR-S04 | ATANGA |
| 17 | `ussd_flow_feature_phone_mockup_141` | USSD flow (demo page) | `/ussd-demo` | `features/ussd` | ussd-service | FR-U01 | ATANGA |
| 18 | `place_order_agrolink` | Place order | `/orders/new/:productId` | `features/orders` | order-service | FR-B04 | KEGNE |
| 19 | `order_confirmation_agrolink` | Order sent | `/orders/:id/confirmation` | `features/orders` | order-service, notification-service | FR-B04, FR-U02 | KEGNE |
| 20 | `my_orders_deliveries` | My orders / deliveries | `/orders` (Active tab) | `features/orders` | order-service | FR-B04, FR-S06 | KEGNE |
| 21 | `my_orders_ratings_agrolink` | My orders (History tab, embeds the rating sheet) | `/orders` (History tab) | `features/orders` | order-service | FR-B04, FR-B05 | KEGNE |
| 21b | `my_orders_ratings_agrolink` | Rating sheet (component `RatingSheet`) | opened from `/orders` History tab | `features/feedback` | feedback-service | FR-B05 | HERMINE |
| 22 | `notifications_agrolink` | Notifications | `/notifications` | `features/notifications` | notification-service | FR-U02 | HERMINE |
| 23 | `help_support_agrolink` | Help and support | `/help` | `features/support` | notification-service | FR-B06 | HERMINE |
| 24 | — **not generated yet** | Seller dashboard | `/sell/dashboard` | `features/seller` | order-service (stats), product-service | FR-S05, FR-S06 | KEGNE |
| — | (shell) | Header, EN/FR toggle, bottom navigation, PWA | all mobile routes | `components/`, `index.css`, `public/` | — | NFR-05 | KEGNE |

Extra assets: `ocr-sample-notebook.png` (test image for the OCR service), `icon-*-source.png` (app icons, already resized in `frontend/public/icons/`).

## Gaps and decisions to take as a team
- **Seller dashboard**: Stitch did not produce it. KEGNE generates it with prompt 8 of Annex A of the cahier des charges.
- **Duplicates**: two product-detail variants (#10, #11) and two add-product variants (#12, #13). Pick one of each in week 1.
- **Out of scope in v1**: Stitch added escrow, "release funds" and in-app MTN MoMo / Orange Money payment. Version 1 has
  no in-app payment (cahier §4): show those blocks as "Pay the seller by Mobile Money or cash on pickup" or hide them.

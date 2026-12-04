# Progress — KEGNE MELVINE

Updated by the AI agent (Claude Code or opencode) or by KEGNE MELVINE at the end of every session.
The next session starts by reading this file.

Scope (since 2026-12-04, after HERMINE joined): order-service; frontend shell (`frontend/src/components`, `index.css`,
`public/`, PWA); `features/orders` and `features/seller`. Screens: Place order, Order confirmation, My orders
(Active + History tabs), Seller dashboard. CI: ci-order, ci-frontend.
Notification-service, feedback-service, Notifications, Help & support and the rating sheet now belong to HERMINE.

## Current task
- Branch `feature/kegne/app-shell-design-system`: turn the frontend shell into the Stitch design (header, EN/FR toggle,
  bottom nav, buttons, cards). **Do this first: HERMINE's screens need the shared components.**

## Next steps
1. Shared UI components in `frontend/src/components` (Button, Card, PriceTag, StatusChip, BottomNav), then tell HERMINE.
2. Generate the missing Seller dashboard screen in Stitch (prompt 8, Annex A of the cahier) and add it to docs/design/stitch/.
3. Then branch `feature/kegne/FR-B04-place-order`: `orders` entity + `POST /orders` in `services/order-service`;
   publish `order.created` (contract in docs/events.md, consumed by HERMINE's notification-service).
4. My orders History tab: embed `RatingSheet` from `frontend/src/features/feedback/RatingSheet.tsx` (owned by HERMINE).
5. Add Playwright end-to-end tests to the frontend pipeline.

## Blockers
- none

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-04 | Claude Code (setup by song) | chore/song/add-hermine-member | Scope split: notification, feedback, notifications/support screens and rating sheet moved to HERMINE |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

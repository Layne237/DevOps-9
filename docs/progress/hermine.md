# Progress — HERMINE

Updated by the AI agent (Claude Code or opencode) or by HERMINE at the end of every session.
The next session starts by reading this file.

Scope: notification-service, feedback-service; `features/notifications`, `features/support`, `features/feedback`
(rating sheet, embedded by KEGNE's My orders History tab). Screens: Notifications (`/notifications`),
Help & support (`/help`), Rating sheet. CI: ci-notification, ci-feedback.

## Current task
- Wait for KEGNE's shared components (`feature/kegne/app-shell-design-system`), then start
  `feature/hermine/FR-U02-notification-service` with `./scripts/new-branch.sh hermine FR-U02 notification-service`.

## Next steps
1. FR-U02 notification-service: consume `order.created` (docs/events.md) → send the SMS to the seller.
2. FR-B05 feedback-service: `POST /feedback/ratings`, `GET /sellers/:id/rating`; open a rating when
   `order.status_changed` has `to = "delivered"`.
3. FR-U02 Notifications screen in `frontend/src/features/notifications` (Stitch `notifications_agrolink`).
4. FR-B06 Help & support screen in `frontend/src/features/support` (Stitch `help_support_agrolink`).
5. Rating sheet: replace the placeholder in `frontend/src/features/feedback/RatingSheet.tsx` (Stitch `my_orders_ratings_agrolink`).

## Blockers
- Screens wait for KEGNE's shared components.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-04 | Claude Code (setup by song) | develop | Member added |

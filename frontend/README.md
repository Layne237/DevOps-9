# frontend — AgroLink web app (PWA)

React 19 + Vite + TypeScript + Tailwind CSS v4. Mobile-first; the admin portal is desktop.

| Area | Folder | Owner |
|---|---|---|
| App shell, bottom nav, design tokens, PWA | `src/components`, `src/index.css`, `public/` | KEGNE |
| Auth screens + admin portal | `src/features/auth`, `src/features/admin` | SONG |
| Marketplace, product, sell, OCR, USSD demo | `src/features/catalog`, `src/features/ocr`, `src/features/ussd` | ATANGA |
| Orders, seller dashboard, notifications, help | `src/features/orders`, `src/features/seller`, `src/features/notifications`, `src/features/support` | KEGNE |

Each screen starts as a `ScreenPlaceholder`. Build it from its Stitch reference in
`docs/design/stitch/<screen>/` (`screen.png` + `code.html`, Tailwind classes you can reuse).
The screen-to-route map is in `docs/design/SCREENS.md`.

```bash
npm install
npm run dev        # http://localhost:5173 (API proxied to the gateway on :8080)
npm test
npm run lint
npm run build
```

API calls go through `apiUrl()` from `src/app/config.ts`; the base is `VITE_API_BASE_URL` (default `/api`).
Deployed to Vercel by `.github/workflows/deploy-frontend.yml` (preview per PR, staging on develop, production on main):
see `docs/runbooks/vercel.md`.

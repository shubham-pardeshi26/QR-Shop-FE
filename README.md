# QueueGames — Frontend (`QR-Shop-FE`)

React + Vite + TypeScript + Tailwind single-page app for **QueueGames**, a
multi-tenant *"gamified queue"* platform. Shoppers scan a QR while waiting, play
a quick game, and win a discount coupon that staff redeem at the counter.

> The FastAPI backend lives in a separate repository: **`QR-Shop-BE`**. This app
> talks to it at `/api` (proxied to `http://localhost:8000` in development).

---

## Portals

The app is a single SPA with four route groups:

| Route | User | Purpose |
|---|---|---|
| `/s/:slug` | Customer (mobile) | Register, pick a game, play, win a coupon (shown as a QR) |
| `/staff` | Counter staff | Scan or type a coupon code → validate → redeem; live activity |
| `/admin` | Shop owner | Games, prize tiers, staff, printable QR, analytics, branding |
| `/platform` | Platform super-admin | Onboard shops & shop-admins, platform stats |

### Games

Spin-the-Wheel 🎡, Scratch Card 🎟️ (weighted-random), Reflex Tap ⚡ and Trivia
Quiz ❓ (skill → score), plus two pluggable placeholder slots. Each game is a
component registered by slug in `src/games/registry.ts` (keys mirror the
backend catalog).

## Tech stack

React 18 · Vite 5 · TypeScript · Tailwind CSS v4 · React Router · TanStack Query ·
axios · `@supabase/supabase-js` (auth only) · `qrcode.react` (coupon QR) ·
`@zxing/browser` (camera scan) · Vitest + React Testing Library.

---

## Getting started

```bash
npm install
# create frontend/.env — see the table below
npm run dev        # http://localhost:5173
```

The backend must be running on `http://localhost:8000` (the dev server proxies
`/api` to it).

### Environment variables (`frontend/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | – | API base path (default `/api`, proxied to the backend in dev) |
| `VITE_SUPABASE_URL` | ✅ | Bare Supabase project URL `https://<ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Supabase **anon/public** key |

> Only the **anon** key belongs here — it's safe in the browser. **Never** put
> the `service_role` key in the frontend. `.env` is git-ignored.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server (HMR) |
| `npm run build` | Type-check (`tsc --noEmit`) + production build |
| `npm run preview` | Preview the production build (installable PWA) |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run typecheck` | Type-check only |

## Testing

Vitest + React Testing Library (jsdom):

```bash
npm test
```

Covers the game components (driven by a mocked completion handler), the coupon
card, the game registry, the `LoginGate` role gating, the `errorMessage` helper,
and the customer register → menu flow (API mocked).

## Project structure

```
src/
  main.tsx           # entry: providers + router + PWA service-worker registration
  router.tsx         # route groups for the four portals
  lib/               # api (axios), auth (Supabase session + profile), supabase, types, errors
  components/        # ui kit, LoginGate, CouponCard, QrScanner
  games/             # registry, GameHost, SpinWheel, ScratchCard, ReflexTap, TriviaQuiz, Placeholder
  portals/
    customer/        # register → play → coupon
    staff/           # validate + redeem (scan)
    admin/           # + tabs: Games, Staff, Insights, QR, Settings
    platform/        # shops + shop-admins
  test/setup.ts      # Vitest/RTL setup
public/              # manifest.webmanifest, icon.svg, sw.js (PWA)
```

## Notes

- **Auth:** staff/admin sign in with Supabase Auth (email/password) via
  `@supabase/supabase-js`; the access token is attached as a Bearer header by an
  axios interceptor. The customer session is a backend-issued httpOnly cookie.
- **PWA:** the service worker registers in production builds only (to avoid dev
  HMR issues). Camera scanning (`/staff`) requires a secure context — it works
  on `localhost`; over a LAN IP you need HTTPS.
- **Styling:** Tailwind v4 via `@tailwindcss/vite` (no `tailwind.config`; styles
  imported through `@import "tailwindcss"` in `index.css`).

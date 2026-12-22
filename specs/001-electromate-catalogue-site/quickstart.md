# Quickstart Validation Guide: Electromate Catalogue Site

**Date**: 2026-12-06  
**Feature branch**: `001-electromate-catalogue-site`

## Prerequisites

- Node.js 22.13+
- npm 10+
- Modern Chromium-compatible browser for Playwright validation

## Setup

```powershell
npm install
npm run install:browsers
```

Copy the example server environment if custom settings are needed:

```powershell
Copy-Item .env.example .env
```

Default environment values:

```text
PORT=3001
ALLOWED_ORIGIN=http://localhost:5173
SHIPPING_RATE=0
TAX_RATE=0
CURRENCY=INR
```

Connect a private Vercel Blob store for the environment. On Vercel, use the project OIDC connection (`BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN`) or a server-only `BLOB_READ_WRITE_TOKEN`. For local development, connect a development store and run `vercel env pull`; do not commit credentials.

Orders are stored in private Blob records. Legacy SQLite order history is not migrated or read by the application.

## Development Run

Start both development processes:

```powershell
npm run dev
```

Expected outcome:

- Vite serves the web client on `http://localhost:5173`
- API runs on `http://localhost:3001`
- Vite proxies `/api` to the server
- The browser displays the Electromate hero, catalogue, categories, about content, footer, and cart

## Automated Verification

```powershell
npm run lint
npm run typecheck
npm run test
npm run test:server
npm run build
npm run test:e2e
```

Expected outcome:

- Lint and strict TypeScript checks pass
- Web unit/component tests pass
- Server API tests pass against an isolated in-memory order store
- Production build completes
- Playwright checkout smoke test passes

## Manual End-to-End Scenario

1. Open `http://localhost:5173`.
2. Confirm the hero cycles through the ten authoritative wordforms and settles on `ELECTROMATE` unless reduced motion is enabled.
3. Use Products navigation and confirm the flipbook cover appears.
4. Select the fourth category tab, `Voltage Stabilizer (Voltage Regulator)`.
5. Add `Voltage Stabilizer 500VA` without turning the page.
6. Open the cart and increase quantity to 2.
7. Reload the page and confirm quantity remains 2.
8. Checkout with valid details from [the API contract](contracts/orders-api.md).
9. Confirm success copy includes `Thank you, your order is placed`, an `EM-YYYYMMDD-XXXXX` order number, status `Placed`, and the offline-payment message.
10. Confirm the cart is empty after success.

## API Smoke Scenario

```powershell
Invoke-RestMethod http://localhost:3001/api/health
```

Expected outcome: `status` is `ok`.

Create an order with a UUID `Idempotency-Key` and the body documented in [contracts/orders-api.md](contracts/orders-api.md). Repeat the identical request and key; expected outcomes are:

- First real response: HTTP 201 and one stored order
- Repeated identical response: HTTP 200 and no duplicate order
- Same key with changed content: HTTP 409
- Wrong order lookup token: HTTP 404

## Accessibility and Responsive Checks

- Complete browsing, cart management, and checkout using keyboard only.
- Confirm visible focus throughout.
- Enable reduced motion and confirm the hero is static.
- Test light and system-dark color schemes.
- Test representative desktop, tablet, and narrow mobile widths.
- Confirm exactly one `h1` exists and the cart drawer announces itself as `Shopping cart`.

## Production Validation

```powershell
npm run build
npm start
```

Expected outcome: `npm start` serves `/api/health` and checkout endpoints through the local Node API adapter. Vercel deploys the app from `web/dist` and exposes each root `/api` file as a serverless function. In deployment, connect a private Vercel Blob store to the Production project before enabling checkout; use Vercel OIDC or a server-only read-write token.

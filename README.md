# Electromate

**Electromate – We Make Life Happier** — a production React single-page application built using **GitHub Spec Kit** (spec-driven development).

## Purpose

Deliver a catalogue-style e-commerce experience for Electromate: browse products, view flipbook promotions, manage a cart, and complete checkout — implemented as a type-safe, testable monorepo built from a formal specification.

## Task

Implement the Electromate catalogue site as a production React SPA with:

- A browsable product catalogue with category navigation
- Flipbook-style promotional content
- Cart and checkout flow backed by a server API
- Spec-driven workflow: all behavior traced to artifacts in `specs/001-electromate-catalogue-site/`

## Overview

The project is an npm workspaces monorepo with three packages:

- **`web`** — React + Vite frontend SPA
- **`api`** — Vercel Node.js serverless functions for the health and order endpoints
- **`server`** — shared API logic and private Vercel Blob order persistence, plus a local Node HTTP development adapter
- **`shared`** — shared types, validation schemas, and seed data used by both ends

Development follows GitHub Spec Kit: the constitution, spec, plan, and tasks live under `specs/` and `.specify/`, and implementation proceeds via the `speckit-implement` skill (see `.devin/skills/speckit-implement`).

Order records contain customer contact and delivery details, so the connected Vercel Blob store must be **private**. On Vercel, connect the store to the project’s Production environment and use Vercel OIDC (`BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN`) or configure `BLOB_READ_WRITE_TOKEN` as a server-only environment variable. For local development, the server loads `server/.env.local`, `server/.env`, or the equivalent repository-root env file; `vercel env pull` creates `.env.local` by default. Local env files are ignored and are not deployed, so configure Production credentials in Vercel and never commit storage credentials.

Only orders created after this change are stored in Blob. Existing SQLite files are not imported or read by the application.

## Execution Steps

```powershell
# 1. Install dependencies (from repo root)
npm install

# 2. (Optional, for e2e tests) install Playwright browser
npm run install:browsers

# 3. Start the app (builds shared package, runs server + web concurrently)
npm run dev
```

## Running Locally

`npm run dev` starts both processes concurrently:

- **Server** — local API adapter at `http://localhost:3001` (serves the same handlers as the Vercel functions; orders persist to private Vercel Blob)
- **Web** — Vite dev server at `http://localhost:5173` with hot module replacement

Open `http://localhost:5173` in your browser. The frontend proxies API calls to the server during development.

Other useful commands:

```powershell
npm run build        # production build of all workspaces
npm start            # run the built local Node API adapter
npm run lint         # ESLint across the repo
npm run format       # Prettier write
npm run typecheck    # tsc --noEmit in all workspaces
npm run test         # web unit tests (Vitest)
npm run test:server  # server tests
npm run test:e2e     # Playwright end-to-end tests
```

## Going Live

1. Import the repository root as the Vercel project root. Vercel builds the React app from `web/dist` and deploys the Node.js functions in root `/api`.
2. Connect a **private** Vercel Blob store to the project’s Production environment before deploying. Vercel OIDC is preferred; otherwise provide a server-only `BLOB_READ_WRITE_TOKEN`.
3. Configure `ALLOWED_ORIGIN`, `TRUST_PROXY=true`, `SHIPPING_RATE`, `TAX_RATE`, and `CURRENCY` as needed in Vercel project environment variables.
4. Verify `/api/health`, `public/robots.txt`, `public/sitemap.xml`, and `public/site.webmanifest` after deployment.

The API's in-memory request throttles are per serverless function instance. For a deployment-wide rate limit, configure Vercel Firewall or another shared rate-limit service.

## Quality Gates

Before merging or shipping, all gates must pass:

- **Lint** — `npm run lint` (zero errors)
- **Format** — `npm run format:check`
- **Typecheck** — `npm run typecheck`
- **Unit tests** — `npm run test` and `npm run test:server`
- **E2E tests** — `npm run test:e2e` (checkout flow in `e2e/checkout.spec.ts`)

## Project Structure

```
electromate/
├── api/                                    # Vercel Node.js serverless function entrypoints
├── specs/001-electromate-catalogue-site/   # spec, plan, tasks, contracts, data model
├── shared/                                 # @electromate/shared — types, validation, data
├── server/                                 # Shared API logic + Vercel Blob order store
│   ├── src/routes/                         # Serverless API route handlers
│   └── tests/                              # server tests
├── web/                                    # React + Vite SPA
│   ├── src/components/                     # UI components
│   ├── src/context/                        # cart/app state
│   └── tests/                              # Vitest component tests
├── e2e/                                    # Playwright end-to-end tests
├── public/                                 # static assets, robots.txt, sitemap.xml
└── design/                                 # source design assets for the Electromate site
```

## Contributing

1. Create a feature branch from `main`.
2. Follow the spec-driven workflow — update or reference artifacts in `specs/` for behavior changes.
3. Ensure all quality gates pass before opening a pull request.
4. Keep changes focused; match existing code style (Prettier + ESLint enforced).

## License

This project is licensed under the terms in [LICENSE](LICENSE).

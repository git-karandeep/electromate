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
- **`server`** — Node/Express API with SQLite persistence (`better-sqlite3`)
- **`shared`** — shared types, validation schemas, and seed data used by both ends

Development follows GitHub Spec Kit: the constitution, spec, plan, and tasks live under `specs/` and `.specify/`, and implementation proceeds via the `speckit-implement` skill (see `.devin/skills/speckit-implement`).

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

- **Server** — API at `http://localhost:3001` (serves `/api/*` endpoints backed by SQLite; schema in `server/migrations/001_init.sql`)
- **Web** — Vite dev server at `http://localhost:5173` with hot module replacement

Open `http://localhost:5173` in your browser. The frontend proxies API calls to the server during development.

Other useful commands:

```powershell
npm run build        # production build of all workspaces
npm start            # run the built server (node server/dist/index.js)
npm run lint         # ESLint across the repo
npm run format       # Prettier write
npm run typecheck    # tsc --noEmit in all workspaces
npm run test         # web unit tests (Vitest)
npm run test:server  # server tests
npm run test:e2e     # Playwright end-to-end tests
```

## Going Live

1. Run `npm run build` to produce production artifacts for `shared`, `web`, and `server`.
2. Deploy `server/dist` plus the static frontend bundle from `web/dist` behind your host of choice.
3. Start the server with `npm start` (or `node server/dist/index.js`) and serve the web build as static assets.
4. Verify `public/robots.txt`, `public/sitemap.xml`, and `public/site.webmanifest` are reachable for SEO/PWA support.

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
├── specs/001-electromate-catalogue-site/   # spec, plan, tasks, contracts, data model
├── shared/                                 # @electromate/shared — types, validation, data
├── server/                                 # Express API + SQLite
│   ├── migrations/001_init.sql             # database schema
│   ├── src/routes/                         # API route handlers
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

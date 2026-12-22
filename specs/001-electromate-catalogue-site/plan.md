@# Implementation Plan: Electromate Catalogue Site

**Branch**: `001-electromate-catalogue-site` | **Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-electromate-catalogue-site/spec.md`; authoritative data from `specs/APPENDIX.md`; technical direction from `specs/speckit/04-plan.md`

## Summary

Build Electromate's premium single-page marketing, flipbook catalogue, persistent cart, and offline-payment checkout experience. The implementation uses a strict-TypeScript React/Vite frontend, root-level Vercel Node.js functions, shared typed catalogue and validation modules, and private Vercel Blob order persistence. The visual and interaction design follows the authoritative appendix exactly: fixed pill navigation, animated multilingual hero, page-flip catalogue, data-driven product artwork, dark-mode-capable tokenized CSS, and accessible cart/checkout flows. The exact zero-based flipbook page indexing, category jump mapping, label, progress, and active-category rules are defined normatively in [data-model.md](data-model.md) (Flipbook Page Model).

## Technical Context

**Language/Version**: TypeScript strict mode; Node.js 22.13+ for the server; modern evergreen browsers for the web client

**Primary Dependencies**: React 18, Vite 5, `page-flip` 2.0.x, Vercel Node.js functions, `@vercel/blob`, zod; no Tailwind or UI kit

**Storage**: Private Vercel Blob records with idempotent creation and order-number pointers; browser cart in `localStorage`

**Testing**: Vitest, React Testing Library, Supertest, Playwright smoke test, ESLint, Prettier, strict `tsc` checks

**Target Platform**: Vercel static React deployment with Node.js functions under `/api/*` behind HTTPS at `https://electromate.in`; Vite development server proxying API calls to a local Node adapter

**Project Type**: Full-stack web application / web-service monorepo

**Performance Goals**: Lighthouse mobile Performance >= 90; Accessibility, Best Practices, and SEO >= 95; lazy-loaded flipbook; no remote product images or trackers

**Constraints**: WCAG 2.2 AA, one `h1`, keyboard-complete operation, reduced-motion support, integer-paise money, idempotent order creation, atomic order persistence, no client-side pricing authority, no third-party embedded content

**Scale/Scope**: One public single-page experience, six categories, sixteen products, local cart, checkout form, three API endpoints, transactional order storage

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I Brand Fidelity — PASS**: supplied logo files are used unaltered through AVIF/PNG fallbacks; fixed palette and exact tagline are encoded in tokens/configuration.
- **II Minimalist Premium Design — PASS**: appendix-defined spacing, gradients, rounded cards, and restrained motion are required.
- **III Flipbook-Centred Catalogue — PASS**: `page-flip` remains the catalogue centerpiece with keyboard operation, progress, category jumps, and safe add-to-cart behavior.
- **IV Accessibility First — PASS**: semantic structure, one `h1`, focus management, keyboard support, visible focus, reduced motion, and WCAG 2.2 AA are explicit design constraints.
- **V Performance and SEO — PASS**: flipbook lazy-loading, inline/local art, production metadata, sitemap/robots support, and Lighthouse targets are planned.
- **VI Strict Typed Technology Baseline — PASS**: the exact mandated React/Vite/Blob/testing stack is retained.
- **VII Data-Driven Content — PASS**: products, categories, artwork, contact details, hero words, currency, and validation live in shared/configuration modules.
- **VIII Privacy and Security — PASS**: local cart storage, no trackers, server-side pricing, validation, rate limits, security headers, token hashing, and non-personal request logging are required.
- **IX Spec-Driven Discipline — PASS**: implementation scope is limited to the active specification and authoritative appendix.
- **X Data Integrity — PASS**: integer-paise money, full order records in private Blob storage, and idempotent order creation are mandatory.

No constitutional violations or complexity exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/001-electromate-catalogue-site/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
shared/
├── data/categories.ts
├── data/products.ts
├── data/heroWords.ts
├── validation/order.ts
└── types/order.ts

web/
├── index.html
├── public/assets/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── config/site.ts
│   ├── data/art.ts
│   ├── context/CartContext.tsx
│   ├── hooks/
│   ├── components/
│   │   ├── layout/
│   │   ├── Hero/
│   │   ├── Catalogue/
│   │   └── Cart/
│   ├── lib/
│   └── styles/
└── tests/

api/
├── health.ts
├── orders.ts
└── orders/[orderNumber].ts

server/
├── src/
│   ├── app.ts
│   ├── index.ts                 # local development adapter
│   ├── orderStore.ts            # private Vercel Blob persistence
│   ├── config.ts
│   ├── routes/orders.ts
│   └── lib/
└── tests/                       # isolated order-store and API tests

e2e/
└── checkout.spec.ts
```

**Structure Decision**: Use a three-package monorepo: `web/` for the Vite React single-page application, root `api/` for Vercel function entrypoints, `server/` for shared API logic and private Vercel Blob persistence (plus a local Node adapter), and `shared/` for typed data and validation consumed by both sides. End-to-end browser validation lives in `e2e/`.

## Complexity Tracking

No constitutional violations or unjustified complexity.

## Phase 0/1 Artifact Index

- [Research decisions](research.md)
- [Data model](data-model.md)
- [API contract](contracts/orders-api.md)
- [Quickstart validation guide](quickstart.md)

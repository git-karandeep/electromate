<!--
Sync Impact Report
- Version change: 3.0.0 → 4.0.0
- Version bump rationale: MAJOR; replace the Express server requirement with Vercel functions.
- Modified principles: VI Strict, Typed Technology Baseline (Vercel Node.js functions instead of Express)
- Added sections: none
- Removed sections: none
- Follow-up TODOs: Blob setup is required for production order writes; Vercel Firewall or a shared limiter is required for deployment-wide request limits.
-->

# Electromate Constitution

## Core Principles

### I. Brand Fidelity
The Electromate logo MUST be used exactly as supplied. It MUST NOT be recolored, stretched,
re-typeset, cropped, or otherwise altered. The brand palette is fixed to primary blue `#28638F`,
secondary blue `#3C91C5`, light blue `#EAF4FA`, white `#FFFFFF`, electric blue `#35B7F4`, dark
obsidian `#101820`, and neutral text `#344454`. The exact tagline is "We Make Life Happier."
These rules preserve immediate recognition and trust in the Electromate brand.

### II. Minimalist Premium Design
The interface MUST use spacious layouts, light backgrounds, soft gradients, subtle shadows, and
rounded corners. It MUST avoid clutter, visual noise, and animation that does not serve comprehension
or feedback. This restraint is required to maintain a premium, product-focused experience.

### III. Flipbook-Centred Catalogue
The interactive catalogue flipbook MUST remain the centrepiece of the product browsing experience.
It MUST NOT be replaced by a conventional product-card grid. Catalogue enhancements MUST preserve
flipbook interaction, category jumps, keyboard operation, progress feedback, and direct add-to-cart
actions without unintended page turns.

### IV. Accessibility First (NON-NEGOTIABLE)
Every user-facing feature MUST meet WCAG 2.2 AA. Implementation MUST use semantic HTML, keyboard
operability, visible focus states, appropriate ARIA only where needed, and correct focus management.
The experience MUST respect `prefers-reduced-motion` and `prefers-color-scheme`. Accessibility is a
release blocker, not an enhancement.

### V. Performance and SEO
The production site MUST achieve Lighthouse mobile scores of at least 90 for Performance and at least
95 for Accessibility, Best Practices, and SEO. The flipbook library MUST be lazy-loaded, product art
MUST NOT depend on remote images, and the logo MUST use AVIF with PNG fallback. Pages MUST ship with
correct metadata, canonical URL, Open Graph data, robots directives, and sitemap support for
`https://electromate.in`.

### VI. Strict, Typed Technology Baseline
The web application MUST use React 18, strict TypeScript, Vite, component-based reusable structure,
plain CSS with design tokens, ESLint, Prettier, Vitest, React Testing Library, and one Playwright
end-to-end smoke test. It MUST NOT add a UI framework dependency. The server MUST use Node.js 22.13+,
strict TypeScript, root-level Vercel Node.js functions in `/api`, private Vercel Blob storage,
Vitest, and Supertest. Shared domain data and validation types MUST be reusable by web and server
code. Express MUST NOT be used; a native Node HTTP adapter MAY be used for local development.

### VII. Data-Driven Content
All product, category, copy, contact, currency, and configuration data MUST live in typed data or
configuration modules. Components MUST render from those modules rather than embedding catalogue or
contact facts in markup. Real catalogue data MUST be introducible without changing component logic.

### VIII. Privacy and Security by Default
The site MUST NOT include trackers or third-party scripts beyond the npm-bundled flipbook library.
The cart MUST remain local in `localStorage`, wrapped in exception-safe access, until checkout. The
server MUST treat all client input as untrusted, recompute prices and totals from its own catalogue,
store only personal data needed to fulfil an order, never handle card data, and never log customer
personal data.

### IX. Spec-Driven Discipline
Every implemented change MUST trace to an explicit specification requirement. Work outside the active
spec MUST NOT be added opportunistically. Ambiguity MUST be resolved through specification or
clarification before implementation so behavior remains reviewable and reproducible.

### X. Data Integrity and Blob Persistence
Each new order and all of its line items MUST be stored together in one canonical private Blob record.
Order creation MUST be idempotent, retries MUST NOT create duplicate orders, and private order-number
pointers MUST resolve to the canonical record. Money MUST be stored as integer minor units. The shared
catalogue is the pricing authority; legacy SQLite order history MUST NOT be migrated or read.

## Product, Data, and Technical Constraints

The production target is the Electromate marketing site at `https://electromate.in`. The catalogue
MUST contain exactly six categories in the specified order and sixteen products matching the
authoritative reference data until real catalogue data replaces those placeholders. All catalogue
prices are placeholder values until authoritative commercial data is supplied.

Checkout MUST collect only the required customer details, apply identical client and server validation,
send product identifiers and quantities rather than client-computed prices, and store new orders in the
project's private Vercel Blob store. Production MUST connect a private store through Vercel OIDC or a
server-only read-write token. Online payment processing, customer accounts, search results,
admin screens, order email sending, and a CMS remain out of scope unless a future amendment explicitly
adds them.

## Delivery Workflow and Quality Gates

Implementation MUST proceed through specification, clarification, planning, task generation,
consistency analysis, and then execution. Each user story MUST have implementation tasks and
verification coverage. Required verification includes linting, strict type checking, web unit tests,
server API tests against an isolated order-store test double, production build validation, an end-to-end checkout
smoke test, accessibility review, and Lighthouse measurement of the built preview.

Releases MUST preserve dark mode, reduced-motion behavior, keyboard-only operation, exact logo use,
single-`h1` document structure, local cart persistence, server-side pricing authority, canonical
private Blob persistence, and deployment behavior for `electromate.in`.
Any deviation from the specification MUST be documented explicitly before acceptance.

## Governance

This constitution supersedes informal project practices when they conflict. Amendments MUST be
documented in `.specify/memory/constitution.md`, include a Sync Impact Report during review, state
the semantic version bump rationale, and receive project owner approval before adoption. Material
amendments MUST include a migration or compliance plan for affected specifications, plans, tasks, and
implementation artifacts.

Constitution versions use semantic versioning: MAJOR for backward-incompatible governance or principle
removals and redefinitions, MINOR for new principles or materially expanded sections, and PATCH for
clarifications, wording corrections, and non-semantic refinements. Compliance MUST be reviewed during
specification analysis, implementation review, and release acceptance. Complexity beyond these rules
requires explicit written justification in the relevant plan or review artifact.

**Version**: 4.0.0 | **Ratified**: 2026-12-06 | **Last Amended**: 2026-12-22

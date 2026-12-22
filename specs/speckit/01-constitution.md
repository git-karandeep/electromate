# Step 1 – Constitution

## Skill

Activate `speckit-constitution` with the prompt below.

## Prompt

```text
Create the project constitution for the Electromate marketing site (https://electromate.in).

Principles:
1. Brand fidelity: the Electromate logo is used exactly as supplied (never recolored, stretched, re-typeset or cropped). Palette is fixed: primary blue #28638F, secondary blue #3C91C5, light blue #EAF4FA, white #FFFFFF, electric blue #35B7F4, dark obsidian #101820, neutral text #344454. Tagline: "We Make Life Happier."
2. Minimalist premium design: spacious, light backgrounds, soft gradients, subtle shadows, rounded corners, no clutter, no gratuitous animation.
3. The interactive catalogue flipbook is the centrepiece; never replace it with a conventional product-card grid.
4. Accessibility first (WCAG 2.2 AA): semantic HTML, keyboard operable, visible focus, ARIA where needed, respects prefers-reduced-motion and prefers-color-scheme.
5. Performance: Lighthouse mobile >= 90 for Performance, >= 95 for Accessibility, Best Practices and SEO. Lazy-load the flipbook library, no remote image dependencies for product art, AVIF with PNG fallback for the logo.
6. Tech standards: React 18 + TypeScript (strict) + Vite, component-based and reusable, no UI framework dependency, plain CSS (CSS variables + CSS Modules or a single tokens stylesheet), ESLint + Prettier, Vitest + React Testing Library for logic and key components, Playwright for one end-to-end smoke test. API: root-level Vercel Node.js functions in `/api`, shared TypeScript logic, private Vercel Blob order storage, Vitest and Supertest. Do not use Express; a native Node HTTP adapter may be used for local development.
7. Data-driven: all product, category, copy and contact data lives in typed data/config modules so real catalogue data can replace placeholders without touching components.
8. Privacy and security: no trackers, no third-party scripts except the flipbook library bundled via npm. The cart is local (localStorage, wrapped in try/catch) until checkout; orders are persisted server-side only. The server never trusts client prices or totals, validates all input, stores only the personal data needed to fulfil an order, never handles card data and never logs customer personal data.
9. Spec-driven discipline: every change traces to a spec requirement; no feature outside the spec.
10. Data integrity: each new order and all line items are stored together in one canonical private Blob record; money is stored as integer minor units; order creation is idempotent and existing SQLite files are not read or imported.
```

## Current status

This prompt has been applied. The active project constitution is `.specify/memory/constitution.md` version `4.0.0`.

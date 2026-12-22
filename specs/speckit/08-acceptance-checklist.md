# Acceptance Checklist

Use this checklist after `speckit-implement` and before accepting the Electromate implementation.

- [ ] Six categories and 16 products exactly as Appendix A; ten-word hero sequence ending in ELECTROMATE.
- [ ] Flipbook is the largest element: click, drag/swipe, arrows, arrow keys, page label, progress bar, fullscreen, category jump all work; add-to-cart never flips the page.
- [ ] Cart: counter bump, green check, drawer quantity/remove/subtotal, Escape closes, focus returns, persists after reload, survives corrupted localStorage.
- [ ] Checkout: form validates inline, order and all line items are persisted in a private Vercel Blob record, server totals ignore client prices, confirmation shows the order number, cart empties, retry after a failure creates no duplicate, honeypot and rate limit work.
- [ ] Production Vercel project is connected to a private Blob store with OIDC or a server-only read-write token; new orders persist and can be retrieved through the API.
- [ ] Logo unaltered everywhere (header, cover, footer); AVIF with PNG fallback; favicon set from logo.
- [ ] Dark mode and reduced motion behave as specified; one h1; keyboard-only use is possible end to end.
- [ ] No remote images or third-party scripts; Lighthouse targets from the constitution met; the Vercel static build and root `/api` functions are deployed at https://electromate.in with canonical, OG tags, robots.txt and sitemap.xml.

## Audit results (2026-12-07, blocker-resolution rerun)

- [x] **PASS — catalogue-count consistency**: six categories and exactly sixteen products with ids 0-15 match Appendix A and the constitution. Active artifacts agree on the uneven distribution `[2,4,2,4,3,1]`, data-driven category starts `[1,3,7,9,13,16]`, and eighteen flipbook pages. Unknown or removed product IDs are rejected by order validation. Verified by `catalogueData.test.ts`, `pageLabel.test.ts`, `Flipbook.test.tsx`, `cart.test.ts`, and server unknown-product tests.
- [x] **PASS** — Flipbook: page-edge click, drag/swipe configuration, previous/next controls, arrow keys, page label, progress bar, fullscreen behavior, dynamic category jumps, and add-to-cart propagation blocking are implemented in `Flipbook.tsx`/`pageLabel.ts`; `pageLabel.test.ts`, `Flipbook.test.tsx`, keyboard tests, and the E2E category jump pass.
- [x] **PASS** — Cart: counter bump, green check, quantity/remove/subtotal, Escape close, focus return, persistence after reload, corrupted-localStorage recovery, and removal of outdated product id 16 during hydration are verified in `CartContext.tsx`, `CartButton.tsx`, `CartDrawer.tsx`, cart tests, and the E2E reload flow.
- [x] **PASS** — Checkout: inline blur/submit validation and ARIA associations are present; orders persist in private Vercel Blob records; server-side totals ignore client prices; confirmation shows the order number and empties the cart; idempotency prevents duplicate retries; honeypot and rate limiting work. Verified in `CheckoutForm.tsx`, `server/src/routes/orders.ts`, server tests, and the passing checkout E2E test.
- [x] **PASS** — Order storage uses private Blob records and order-number pointers; API tests use an isolated in-memory order store and mocked Blob calls. No SQLite database, migration, or database driver is part of the current application.
- [x] **PASS** — Logo is centralized in unaltered AVIF/PNG `Logo.tsx` usage for header, cover, and footer; favicon and touch icon reference the supplied logo assets (`index.html`).
- [x] **PASS** — Dark mode, reduced motion, exactly one `h1`, visible focus/focus management, and keyboard-only catalogue/cart/checkout operation are evidenced by `tokens.css`, `base.css`, `useReducedMotion.ts`, `GlitchWord.tsx`, passing keyboard/reduced-motion tests, and the checkout E2E test.
- [ ] **PARTIAL** — Production/SEO: no remote product-image dependencies or third-party scripts were found; canonical, OG/Twitter metadata, and sitemap are present; `public/robots.txt` is clean and allows public crawling with the sitemap. Production build passes. Lighthouse was not remeasured after the serverless migration, and the live Vercel deployment remains unverified.
- [x] **PASS — repository automated gates**: web tests, server API tests, Playwright E2E, lint, typecheck, and production build pass. Lighthouse is not part of these repository gates; its status is recorded separately above.

## Persistence update (2026-12-22)

- [x] Order persistence uses private Vercel Blob JSON records with order-number pointers; API tests use an isolated in-memory store.
- [ ] Connect the production private Blob store. New orders use Blob; legacy SQLite order history is not migrated.


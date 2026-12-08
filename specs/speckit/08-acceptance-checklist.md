# Acceptance Checklist

Use this checklist after `speckit-implement` and before accepting the Electromate implementation.

- [ ] Six categories and 16 products exactly as Appendix A; ten-word hero sequence ending in ELECTROMATE.
- [ ] Flipbook is the largest element: click, drag/swipe, arrows, arrow keys, page label, progress bar, fullscreen, category jump all work; add-to-cart never flips the page.
- [ ] Cart: counter bump, green check, drawer quantity/remove/subtotal, Escape closes, focus returns, persists after reload, survives corrupted localStorage.
- [ ] Checkout: form validates inline, order is saved in the SQLite file (orders + order_items in one transaction), server totals ignore client prices, confirmation shows the order number, cart empties, retry after a failure creates no duplicate, honeypot and rate limit work.
- [ ] DATABASE_FILE is configurable, git-ignored, created on first boot with migrations applied, and survives a server restart.
- [ ] Logo unaltered everywhere (header, cover, footer); AVIF with PNG fallback; favicon set from logo.
- [ ] Dark mode and reduced motion behave as specified; one h1; keyboard-only use is possible end to end.
- [ ] No remote images or third-party scripts; Lighthouse targets from the constitution met; the production build is served with the API by the Node server (or a static host with /api proxied) at https://electromate.in with canonical, OG tags, robots.txt and sitemap.xml.

## Audit results (2026-12-07, quick rerun)

- [ ] **BLOCKED — catalogue-count requirements conflict**: six categories pass (`shared/src/data/categories.ts`) and the hero sequence has exactly ten words ending in `ELECTROMATE` (`shared/src/data/heroWords.ts`). The implementation now matches the current Appendix A exactly, including all 17 products (`shared/src/data/products.ts`; `web/tests/catalogueData.test.ts` passes). However, this checklist asks for 16 products, while `spec.md`, the constitution, and `data-model.md` require 12 products/two per category, and current `specs/APPENDIX.md` defines 17. Acceptance cannot pass until one authoritative catalogue count is restored across all artifacts.
- [x] **PASS** — Flipbook: page-edge click, drag/swipe configuration, previous/next controls, arrow keys, page label, progress bar, fullscreen behavior, dynamic category jumps, and add-to-cart propagation blocking are implemented in `Flipbook.tsx`/`pageLabel.ts`; `pageLabel.test.ts`, `Flipbook.test.tsx`, keyboard tests, and the E2E category jump pass.
- [x] **PASS** — Cart: counter bump, green check, quantity/remove/subtotal, Escape close, focus return, persistence after reload, and corrupted-localStorage recovery are verified in `CartContext.tsx`, `CartButton.tsx`, `CartDrawer.tsx`, cart tests, and the E2E reload flow.
- [x] **PASS** — Checkout: inline blur/submit validation and ARIA associations are present; orders and order items persist in one SQLite transaction; server-side totals ignore client prices; confirmation shows the order number and empties the cart; idempotency prevents duplicate retries; honeypot and rate limiting work. Verified in `CheckoutForm.tsx`, `server/src/routes/orders.ts`, all 12 server tests, and the passing checkout E2E test.
- [x] **PASS** — `DATABASE_FILE` is configurable, generated SQLite files and sidecars are git-ignored, migrations are applied on boot, and reopening the same database is covered by the passing migration-idempotency test (`config.ts`, `.gitignore`, `db.ts`, `server/tests/orders.test.ts`).
- [x] **PASS** — Logo is centralized in unaltered AVIF/PNG `Logo.tsx` usage for header, cover, and footer; favicon and touch icon reference the supplied logo assets (`index.html`).
- [x] **PASS** — Dark mode, reduced motion, exactly one `h1`, visible focus/focus management, and keyboard-only catalogue/cart/checkout operation are evidenced by `tokens.css`, `base.css`, `useReducedMotion.ts`, `GlitchWord.tsx`, passing keyboard/reduced-motion tests, and the checkout E2E test.
- [ ] **PARTIAL** — Production/SEO: no remote product-image dependencies or third-party scripts were found; canonical, OG/Twitter metadata, and sitemap are present; production build passes; the compiled Node server served `/` with status 200 and `/api/health` successfully in a production smoke check. **`public/robots.txt` still has template leftovers** (`Disallow: /private/`, `Allow: /private/public-doc.html`); Lighthouse targets and the live `https://electromate.in` deployment remain unverified.
- [ ] **PARTIAL** — Automated gates: `npm test` passed 47/47 web tests, `npm run test:server` passed 12/12 server tests, `npm run test:e2e` passed 1/1, and `npm run build` passed. **`npm run lint` fails** on one unused `firstPageForCategory` import in `web/src/components/Catalogue/Flipbook.tsx`.


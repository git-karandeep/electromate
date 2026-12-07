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

## Audit results (2026-12-07)

- [ ] **FAIL** — Categories/products vs Appendix A: 6 categories OK (`shared/src/data/categories.ts`); hero = 10 words ending in ELECTROMATE OK (`heroWords.ts`); **products = 17 entries and names/prices diverge from Appendix A** (e.g. id 0 price 14420 vs spec 420; "Online UPS 600VA" vs spec "Online UPS 1 kVA"; extra ids 3-5, 9-11, 13-14 not in spec).
- [ ] **PARTIAL** — Flipbook: click/drag/arrows/arrow-keys/fullscreen/page-label/progress implemented, add-to-cart propagation stopped (`Flipbook.tsx`); **category jump broken** — `goToCategory` uses `1 + categoryIndex * 2` assuming 2 products per category, wrong for the uneven distribution; `pageLabel.test.ts` fails (2 tests).
- [x] Cart: counter bump, green check, quantity/remove/subtotal, Escape closes, focus returns, persists after reload, corrupted localStorage survived — verified in `CartContext.tsx` / `CartDrawer.tsx`.
- [x] Checkout: single-transaction orders+order_items, server-side pricing, idempotency key + request hash (no duplicate on retry), honeypot fake-201, rate limits — verified in `server/src/routes/orders.ts` and `app.ts`.
- [x] DATABASE_FILE configurable + git-ignored + migrations on boot + file persistence — `config.ts`, `.gitignore`, `db.ts`.
- [x] Logo unaltered via single `Logo.tsx`, AVIF with PNG fallback, favicon set — `index.html`.
- [x] Dark mode, reduced motion, single h1, keyboard operability — `useReducedMotion.ts`, `GlitchWord.tsx`.
- [ ] **PARTIAL** — No remote images/scripts OK; canonical/OG/sitemap OK; Node server serves `web/dist` OK; **`robots.txt` has template leftovers** (`Disallow: /private/`, `Allow: /private/public-doc.html`); Lighthouse targets not verified (needs production build run).
- [ ] **Tests not green**: server 4/12 fail (teardown `fs.rmSync` file-lock errors in `orders.test.ts`; app-logic assertions pass), web 2/47 fail (`pageLabel.test.ts`, same root cause as category jump).

**Verdict: NOT ACCEPTED.** Required fixes: (1) align product data exactly with Appendix A, (2) fix category-jump/page-label math for uneven categories, (3) clean `robots.txt`, (4) stabilise server test teardown on Windows, then re-run this checklist.

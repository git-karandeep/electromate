# Step 4 – Plan

## Skill

Activate `speckit-plan` with the prompt below after specification and clarification are complete.

## Prompt

```text
Technical plan. Stack: Vite 5 + React 18 + TypeScript (strict), plain CSS with CSS custom properties (no Tailwind/UI kit), `page-flip` npm package (St.PageFlip 2.0.x) for the flipbook, Vitest + React Testing Library, Playwright (one smoke test), ESLint + Prettier. Monorepo layout: `web/` (Vite SPA; every `src/` path below is inside `web/`), `server/` (Node.js 20 + Express + TypeScript + better-sqlite3 + zod + helmet + express-rate-limit; tests with Vitest + Supertest) and `shared/` (typed category/product data and order types imported by both; `data/categories.ts` and `data/products.ts` below live in `shared/` and are re-exported by `web/`). In production one Node process serves `web/dist` and `/api/*` behind an HTTPS reverse proxy (nginx or Caddy) at electromate.in; in development Vite proxies `/api` to http://localhost:3001.

ARCHITECTURE
src/
  main.tsx, App.tsx
  config/site.ts            (name, tagline, url, contact placeholders, currency, social links)
  data/categories.ts        (6 categories, Appendix A)
  data/products.ts          (12 products, Appendix A)
  data/art.ts               (illustration SVG markup, Appendix D) + <ProductArt id/>
  data/heroWords.ts         (Appendix B)
  context/CartContext.tsx   (useReducer; add, setQty, remove; persists to localStorage key "em-cart" in try/catch; hydrates safely; derives count and subtotal)
  hooks/useReducedMotion.ts, useFullscreen.ts, useLockedFocus.ts (drawer focus return)
  components/
    layout/Header.tsx, MobileNav, Footer.tsx
    Hero/Hero.tsx, GlitchWord.tsx, CircuitLines.tsx
    Catalogue/Catalogue.tsx, CategoryTabs.tsx, Flipbook.tsx, ProductPage.tsx, CoverPage.tsx, BackCover.tsx, FlipControls.tsx
    Cart/CartDrawer.tsx, CartLine.tsx, CartButton.tsx
    FeaturedCategories.tsx, WhyElectromate.tsx, BrandStatement.tsx
    DoodleBackground.tsx, Icon.tsx (inline SVG icons), Logo.tsx (<picture> AVIF with PNG fallback)
  styles/tokens.css, base.css, and one CSS file per component group
  lib/format.ts (currency), lib/pageLabel.ts
public/ assets (logo avif/png/svg, favicon set from logo, og-image.png 1200x630, robots.txt, sitemap.xml, site.webmanifest)
index.html: lang="en", viewport with viewport-fit=cover, title "Electromate – We Make Life Happier", meta description, canonical https://electromate.in/, Open Graph + Twitter card, theme-color #28638F, JSON-LD Organization (name, url, logo), preconnect not needed (no external hosts).

CHECKOUT FRONTEND
- The cart drawer has three views held in state: "cart", "details" and "success". Checkout moves cart to details (a Back link returns); focus moves to the view heading on every change; Escape and overlay still close the drawer.
- Components: CheckoutForm, OrderSummary, OrderConfirmation, FormField (label, hint, error with aria-describedby and aria-invalid), plus a hidden honeypot input named "website" that real users never fill. `lib/api.ts` wraps fetch to `/api/orders` with a timeout and typed errors; `lib/validation.ts` mirrors the server rules from Appendix E (shared zod schema in `shared/` is preferred).
- On submit send `{customer, note, items:[{productId, quantity}], website}` with header `Idempotency-Key` (crypto.randomUUID()). Keep the key in component state for the whole attempt so retries after a network error reuse it; create a new key after a success. While pending disable the button and show "Placing order...".
- On 201 or 200: clear the cart, store `{orderNumber, lookupToken}` in localStorage key "em-last-order" (try/catch), show OrderConfirmation. On 400 map `fields` to inline errors. On 422, 429, 5xx or network failure show a role="alert" message and keep cart and typed details.

SERVER (SQLite persistence)
- `server/src/db.ts` opens the file at env DATABASE_FILE (default ./data/electromate.db), creating the folder if needed, and sets PRAGMA journal_mode=WAL, synchronous=NORMAL, foreign_keys=ON, busy_timeout=5000. `server/migrations/*.sql` are applied in order at boot and recorded in schema_migrations. `:memory:` or a temp file is used in tests.
- On boot upsert the 12 products from `shared/products.ts` into the products table (price_paise = price x 100) so the database is the pricing authority.
- `server/src/routes/orders.ts`: validate with zod, look up every product id, recompute line and order totals in integer paise, then in ONE better-sqlite3 transaction insert the order and all order_items (snapshotting product name and unit price). Generate the order number and lookup token (Appendix E); retry order-number generation on a UNIQUE conflict up to 5 times. Store only the SHA-256 hash of the lookup token.
- Endpoints, schema and validation are specified in Appendix E. Add helmet, same-origin CORS (ALLOWED_ORIGIN for dev), JSON body limit 20kb, express-rate-limit (10 order POSTs per hour per IP, 100 requests per 15 minutes overall), `trust proxy` via env, parameterised statements only, a central error handler that never leaks stack traces, and request logging that excludes bodies and personal data.
- `server/src/app.ts` exports the Express app (for Supertest); `server/src/index.ts` starts it, serves `web/dist` with an SPA fallback for non-/api paths, and closes the database on SIGTERM/SIGINT.
- Order notification hook: a `onOrderPlaced(order)` function that currently logs the order number only (no personal data); email or webhook sending can be added there later.
- Operations notes in README: DATABASE_FILE must sit on a persistent volume, a nightly backup uses `sqlite3 file ".backup 'path'"` or `VACUUM INTO`, and `.env.example` lists PORT, DATABASE_FILE, ALLOWED_ORIGIN, SHIPPING_RATE, TAX_RATE, CURRENCY.

FLIPBOOK IMPLEMENTATION (must match the original artifact)
- Render all pages once into a container ref, then call `new PageFlip(el, opts)` and `loadFromHTML(nodes)`; PageFlip moves DOM nodes, so React must not re-render page children after init. Render page markup once (memoised, or via renderToStaticMarkup) and handle the add-to-cart buttons by event delegation on the container using data-id attributes, as the original did. Destroy the PageFlip instance in the effect cleanup (React StrictMode runs effects twice). Dynamic-import `page-flip` so it ships as a separate chunk.
- Options: width 400, height 560, size "stretch", minWidth 260, maxWidth 520, minHeight 380, maxHeight 728, showCover true, maxShadowOpacity 0.45, mobileScrollSupport false, swipeDistance 25, flippingTime 800. Cover and back cover have data-density="hard".
- Pages: index 0 cover; 1..12 products in order; 13 back cover (14 total). Category i maps to page index 1 + 2*i (flip(1+2*i)).
- Label rules: index 0 "Cover"; last "Back cover"; otherwise "Pages {i+1}-{i+2}" (or "Page {i+1}" if the second page would be the back cover). Progress width = (i+1)/total*100%. Active category = floor((i-1)/2) for 0<i<total-1, none on cover/back cover. Update on the flip event.
- Add button: capture-phase listeners for mousedown, touchstart and pointerdown call stopPropagation when the target is inside .add so the page does not flip; the click handler adds to cart.
- Arrow Left/Right keys flip when focus is not in an input. Full screen toggles on the flipbook panel and calls flip.update() 150 ms after fullscreenchange.
- If the library fails to load show "The catalogue could not load. Check your connection and refresh."

HERO GLITCH IMPLEMENTATION
Follow Appendix B exactly (word list, timings, jitter). Use setTimeout-based async loop in an effect with cancellation on unmount; honour useReducedMotion (render static "ELECTROMATE", no loop). The h1 keeps aria-label="ELECTROMATE" and aria-live="off" so assistive tech does not read the shuffle.

STYLING
Tokens and component CSS values are in Appendix C. Header is position:fixed pill. Safe-area insets are applied on :root and the header. Dark mode via prefers-color-scheme with :root:not([data-theme="light"]) and :root[data-theme="dark"] overrides. Respect prefers-reduced-motion by disabling animations/transitions and smooth scroll.

TESTING
Unit: cart reducer (add, qty, remove, persistence, corrupted storage), format, page label logic, checkout validation. Server (Vitest + Supertest, temp DB file): valid order is stored with correct totals; client-supplied prices are ignored; unknown product returns 422; validation errors return 400 with field messages; same Idempotency-Key returns the same order, same key with a different body returns 409; order and items roll back together on failure; order lookup needs the right token; rate limit returns 429; migrations are idempotent. Component: GlitchWord reduced-motion, CartDrawer interactions, CategoryTabs. E2E smoke (Playwright): load, shuffle visible, flip to category 3, add item, drawer shows it, reload keeps it, complete checkout against a test server with a temporary database file, see the order number, and confirm the cart is empty.
```

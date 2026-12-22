# Electromate – Spec Kit + React (Vite) Build Prompt Pack

Rebuilds the artifact **"Electromate – We Make Life Happier"** as a production React single-page application using **GitHub Spec Kit** (spec-driven development) and **Vite**, with root-level Vercel Node.js functions that store orders in private Vercel Blob. A native Node HTTP adapter is used only for local development and tests. Target: the live marketing site at **https://electromate.in**.

Run the steps in order. Each "PROMPT" block is pasted into your AI coding agent (Claude Code, Copilot, etc.) as the argument of the matching slash command. The appendices at the end are authoritative reference data. Save them into the repo before step 2.

---

## Step 0 – Bootstrap

```bash
uvx --from git+https://github.com/github/spec-kit.git specify init electromate --ai claude
cd electromate
mkdir -p public/assets/images web server shared
printf ".env\n" >> .gitignore
```

Copy into `public/assets/images/`: the logo exports (`electromate-logo-256|512.avif|png|svg|jpg`). Save Appendices A–D below as `specs/APPENDIX.md`.

---

## Step 1 – `/speckit.constitution`

**PROMPT**

```
Create the project constitution for the Electromate marketing site (https://electromate.in).

Principles:
1. Brand fidelity: the Electromate logo is used exactly as supplied (never recolored, stretched, re-typeset or cropped). Palette is fixed: primary blue #28638F, secondary blue #3C91C5, light blue #EAF4FA, white #FFFFFF, electric blue #35B7F4, dark obsidian #101820, neutral text #344454. Tagline: "We Make Life Happier."
2. Minimalist premium design: spacious, light backgrounds, soft gradients, subtle shadows, rounded corners, no clutter, no gratuitous animation.
3. The interactive catalogue flipbook is the centrepiece; never replace it with a conventional product-card grid.
4. Accessibility first (WCAG 2.2 AA): semantic HTML, keyboard operable, visible focus, ARIA where needed, respects prefers-reduced-motion and prefers-color-scheme.
5. Performance: Lighthouse mobile >= 90 for Performance, >= 95 for Accessibility, Best Practices and SEO. Lazy-load the flipbook library, no remote image dependencies for product art, AVIF with PNG fallback for the logo.
6. Tech standards: React 18 + TypeScript (strict) + Vite, component-based and reusable, no UI framework dependency, plain CSS (CSS variables + CSS Modules or a single tokens stylesheet), ESLint + Prettier, Vitest + React Testing Library for logic and key components, Playwright for one end-to-end smoke test. API: standard Node.js 22.13+ Vercel functions in the root `/api` directory, shared TypeScript logic, private Vercel Blob order storage, Vitest + Supertest tests; do not use Express.
7. Data-driven: all product, category, copy and contact data lives in typed data/config modules so real catalogue data can replace placeholders without touching components.
8. Privacy and security: no trackers, no third-party scripts except the flipbook library bundled via npm. The cart is local (localStorage, wrapped in try/catch) until checkout; orders are persisted server-side only. The server never trusts client prices or totals, validates all input, stores only the personal data needed to fulfil an order, never handles card data and never logs customer personal data.
9. Spec-driven discipline: every change traces to a spec requirement; no feature outside the spec.
10. Data integrity: each new order and all line items are stored together in one canonical private Blob record; money is stored as integer minor units; order creation is idempotent and existing SQLite files are not read or imported.
```

---

## Step 2 – `/speckit.specify`

(Describes WHAT and WHY only. Tech choices come in step 4.)

**PROMPT**

```
Build the Electromate marketing and catalogue website, a premium single-page experience for a power-electronics brand, live at https://electromate.in. Brand tagline: "We Make Life Happier." Use the logo files in public/assets/images unaltered. Reference data (products, copy, hero word sequence, illustrations) is in specs/APPENDIX.md and is authoritative.

VISUAL DIRECTION
Clean, spacious, premium; light page background (#F7FBFE) with a faint fixed background pattern of thin hand-drawn electronics doodles (circuit traces, microchip with pins, resistor zig-zag, capacitor, wifi symbol, nodes, battery, small gadget outlines) in primary blue at about 7% opacity so it never competes with content. A dark mode follows the visitor's system setting (dark page #0d141b, cards #16212b, text #eaf4fa).

USER STORIES
1. As a visitor I see a floating, sticky, pill-shaped header: logo on the left; Home, Products, Categories, About Us, Contact in the centre; search, account and cart icons on the right (cart shows a live item count). Links scroll smoothly to sections. On screens narrower than 820px the links collapse into a menu button.
2. As a visitor I land on a dark obsidian hero banner with glowing electric-blue circuit lines and a large central wordmark that rapidly glitch-shuffles through ten writing systems and settles on a crisp glowing white "ELECTROMATE", with the tagline "We Make Life Happier." beneath. Word sequence and timing are in Appendix B. If I prefer reduced motion I see only the static word.
3. As a visitor I browse the products in a large interactive magazine-style flipbook: a cover, sixteen product pages grouped by category in Appendix A order, and a back cover. I can click or tap a page edge, drag or swipe, use previous/next buttons or the left/right arrow keys, see page numbering and a progress bar, and open a full-screen view. A row of six category buttons jumps straight to that category's first product page and highlights the active category.
4. Each product page shows a category label, product image or fallback illustration, name, short description, price, availability ("In stock" green dot; "Only N left" or "Made to order" amber dot) and a round blue add-to-cart icon button. Appendix emphasis such as the Specs label is rendered as bold text. Clicking the button must not turn the page. It adds one unit, briefly turns green with a check mark for about 1.1 seconds, and the header cart counter bumps.
5. As a shopper I open a right-side slide-out cart drawer from the header: per line item a thumbnail, name, unit price, minus/plus quantity controls (quantity 0 removes), a Remove link, plus a subtotal and a Checkout button. An empty cart says "Your cart is empty. Add something from the catalogue." The Checkout button is disabled while the cart is empty and otherwise opens the checkout step described in story 8. The drawer closes with the close button, the dark overlay or Escape, and returns focus to the cart button. The cart persists across reloads.
6. Below the catalogue I see a horizontally scrollable Featured Categories row (six rounded cards with the category illustration and name). Choosing one scrolls to the catalogue and flips to that category.
7. I see a "Why Electromate?" section with four cards: Quality Electronics, Smart Technology, Reliable Products, Customer Satisfaction (copy in Appendix C), a large brand statement "We Make Life Happier." and a dark footer with logo, quick links, contact placeholders, social icons, Privacy Policy, Terms and Conditions and copyright.

8. As a shopper, when I press Checkout the drawer switches to a "Your details" form: full name, email, phone, address line 1, address line 2 (optional), city, state/region, postal code, country (default India) and an optional order note, beside an order summary (items, quantities, subtotal, shipping "Free", total). Fields are validated inline on blur and on submit with errors announced to screen readers. "Place order" sends only product ids and quantities (never prices) to the server, which prices the order from its own catalogue and stores the order and line items together in a private Vercel Blob record before returning an order number (format EM-YYYYMMDD-XXXXX). I then see a confirmation with the order number, items, total, status "Placed" and the message "Electromate will contact you to arrange payment. No online payment is taken." My cart is emptied and my last order reference is remembered in this browser. If the server is unreachable or rejects the order I see a clear message, my cart and typed details are kept, and retrying never creates a duplicate order. Existing SQLite files are not read or imported; no admin screen is in scope.

CATEGORIES (exact names, in order)
Servo Products; Uninterruptible Power Supply (UPS); Constant Voltage Transformer (CVT); Voltage Stabilizer (Voltage Regulator); Batteries; Data Center Power Solution (800V DC).

NON-FUNCTIONAL REQUIREMENTS
Responsive desktop, tablet, mobile (flipbook becomes a single-page portrait view on narrow screens); semantic landmarks with exactly one h1; keyboard accessible with visible focus rings; SEO-ready for https://electromate.in; fast load; works without an account (only checkout calls the server API); all prices are placeholder values until real catalogue data is supplied.

OUT OF SCOPE
Online payment processing, user accounts, search results, admin or back-office screens, sending order emails (leave a clear hook in the server code), CMS. Search and account icons are links only (to Products and Contact).
```

---

## Step 3 – `/speckit.clarify`

**PROMPT**

```
Review the spec for gaps. Use these decisions instead of asking me, and record them in the spec's Clarifications section:
- Currency: INR display "$1,234.00" (en-US), configurable in src/config/site.ts.
- Copyright year is computed at runtime; contact email/phone/address are placeholders in src/config/site.ts (hello@electromate.in, +91 00000 00000, "Address placeholder, India").
- Social icons (Facebook, Instagram, X, LinkedIn) link to "#" until real URLs are provided.
- Privacy Policy and Terms links are "#" placeholders.
- Fullscreen button uses the Fullscreen API and fails silently where unsupported.
- Checkout takes no online payment; orders are saved with status "placed" and Electromate arranges payment offline. Shipping and tax are 0 by default and configurable on the server (SHIPPING_RATE, TAX_RATE).
- Money is stored as integer paise in INR (catalogue price x 100), matching the displayed catalogue; currency is configurable.
- Required customer fields: name, email, phone, address line 1, city, state/region, postal code, country. Validation rules are in Appendix E.
- Limits: quantity 1-99 per line, at most 20 lines per order, note up to 500 characters. "Made to order" and "Only N left" products can still be ordered; stock is not decremented.
- Retries are made safe with an Idempotency-Key header; orders can be re-read with the order number plus the lookup token returned at creation. No customer accounts.
- Only plain hash anchors (#home, #products, #categories, #about, #contact) are used for navigation; no client-side router.
- Single h1 on the page: the hero wordmark.
Ask me only about anything still ambiguous after applying these.
```

---

## Step 4 – `/speckit.plan`

**PROMPT**

```
Technical plan. Stack: Vite 5 + React 18 + TypeScript (strict), plain CSS with CSS custom properties (no Tailwind/UI kit), `page-flip` npm package (St.PageFlip 2.0.x) for the flipbook, Vitest + React Testing Library, Playwright (one smoke test), ESLint + Prettier. Monorepo layout: `web/` (Vite SPA), root `api/` (Vercel Node.js function entrypoints), `server/` (shared TypeScript API logic, `@vercel/blob`, tests with Vitest + Supertest, and a local native Node HTTP adapter), and `shared/` (typed catalogue and order modules). Vercel serves `web/dist` and deploys `/api/*` as functions; in development Vite proxies `/api` to the local adapter at http://localhost:3001.

ARCHITECTURE
src/
  main.tsx, App.tsx
  config/site.ts            (name, tagline, url, contact placeholders, currency, social links)
  data/categories.ts        (6 categories, Appendix A)
  data/products.ts          (16 products, Appendix A)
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

SERVER (private Vercel Blob persistence)
- `server/src/orderStore.ts` stores each complete order and its line items in one private JSON record keyed by a SHA-256 hash of the idempotency key. A second private object keyed by a SHA-256 hash of the order number points to the canonical record.
- The shared `PRODUCTS` catalogue is the pricing authority. `server/src/routes/orders.ts` validates with zod, recomputes line and order totals in integer paise, snapshots product names and unit prices, and stores only the SHA-256 hash of the lookup token.
- Endpoints, schema and validation are specified in Appendix E. Use security headers, same-origin CORS (`ALLOWED_ORIGIN` for development), a 20 KB JSON body limit, per-instance rate limits (use Vercel Firewall or a shared limiter for deployment-wide limits), `TRUST_PROXY` behind Vercel, safe error responses, and request logging that excludes bodies and personal data.
- Root `/api` files export standard Vercel Node.js handlers. `server/src/app.ts` wires shared handlers for the local native Node adapter and tests; `server/src/index.ts` starts only that local adapter.
- Order notification hook: a `onOrderPlaced(order)` function that currently logs the order number only (no personal data); email or webhook sending can be added there later.
- Connect a private Blob store to the production Vercel project through OIDC or a server-only `BLOB_READ_WRITE_TOKEN`. Existing SQLite files are not read or imported.

FLIPBOOK IMPLEMENTATION (must match the original artifact)
- Render all pages once into a container ref, then call `new PageFlip(el, opts)` and `loadFromHTML(nodes)`; PageFlip moves DOM nodes, so React must not re-render page children after init. Render page markup once (memoised, or via renderToStaticMarkup) and handle the add-to-cart buttons by event delegation on the container using data-id attributes, as the original did. Destroy the PageFlip instance in the effect cleanup (React StrictMode runs effects twice). Dynamic-import `page-flip` so it ships as a separate chunk.
- Options: width 400, height 560, size "stretch", minWidth 260, maxWidth 520, minHeight 380, maxHeight 728, showCover true, maxShadowOpacity 0.45, mobileScrollSupport false, swipeDistance 25, flippingTime 800. Cover and back cover have data-density="hard".
- Pages: index 0 cover; 1..16 products in Appendix A order; 17 back cover (18 total). Category buttons jump to the first product page for that category: indexes 1, 3, 7, 9, 13, and 16.
- Label rules: index 0 "Cover"; last "Back cover"; otherwise "Pages {i+1}-{i+2}" (or "Page {i+1}" if the second page would be the back cover). Progress width = (i+1)/total*100%. Active category = floor((i-1)/2) for 0<i<total-1, none on cover/back cover. Update on the flip event.
- Add button: capture-phase listeners for mousedown, touchstart and pointerdown call stopPropagation when the target is inside .add so the page does not flip; the click handler adds to cart.
- Arrow Left/Right keys flip when focus is not in an input. Full screen toggles on the flipbook panel and calls flip.update() 150 ms after fullscreenchange.
- If the library fails to load show "The catalogue could not load. Check your connection and refresh."

HERO GLITCH IMPLEMENTATION
Follow Appendix B exactly (word list, timings, jitter). Use setTimeout-based async loop in an effect with cancellation on unmount; honour useReducedMotion (render static "ELECTROMATE", no loop). The h1 keeps aria-label="ELECTROMATE" and aria-live="off" so assistive tech does not read the shuffle.

STYLING
Tokens and component CSS values are in Appendix C. Header is position:fixed pill. Safe-area insets are applied on :root and the header. Dark mode via prefers-color-scheme with :root:not([data-theme="light"]) and :root[data-theme="dark"] overrides. Respect prefers-reduced-motion by disabling animations/transitions and smooth scroll.

TESTING
Unit: cart reducer (add, qty, remove, persistence, corrupted storage), format, page label logic, checkout validation. Server (Vitest + Supertest, isolated in-memory order store and mocked Blob): totals, validation, idempotency, lookup authorization, rate limits, and private Blob persistence. Component: GlitchWord reduced-motion, CartDrawer interactions, CategoryTabs. E2E smoke (Playwright): load, shuffle visible, flip to category 3, add item, drawer shows it, reload keeps it, complete checkout against the local adapter with an in-memory order store, see the order number, and confirm the cart is empty.
```

---

## Step 5 – `/speckit.tasks`

**PROMPT**

```
Generate tasks from the plan, ordered by user story with [P] marks for parallelizable work. Include: scaffold Vite + TS + lint/format/test tooling; tokens and base CSS; assets and index.html SEO; data modules from the Appendix; CartContext with tests; Header + mobile nav; Hero + GlitchWord with tests; Flipbook (library wiring, pages, controls, category tabs, fullscreen, keyboard, touch); CartDrawer; checkout form, order summary and confirmation UI; server scaffold, private Blob order store, order API with validation, idempotency, rate limiting and tests; Featured Categories; Why Electromate; Brand statement; Footer; DoodleBackground; dark mode; reduced motion; accessibility pass; Lighthouse pass; Playwright smoke test; build and deploy notes for electromate.in.
```

---

## Step 6 – `/speckit.analyze`

**PROMPT**

```
Check consistency between constitution, spec, plan and tasks. Specifically verify: exactly six categories and sixteen products with Appendix A values; ten-word hero sequence ending in ELECTROMATE; flipbook page indexing and label rules; cart key "em-cart"; single h1; no remote images or third-party scripts; the server recomputes prices from its shared catalogue and ignores client prices; orders persist as private Blob records; every user story has tasks and a test.
```

---

## Step 7 – `/speckit.implement`

**PROMPT**

```
Implement all tasks. Match the original artifact visually and behaviourally using specs/APPENDIX.md. After implementation: run lint, typecheck, web unit tests, server API tests (in-memory order store and mocked Blob), `vite build`, and the Playwright smoke test including checkout against the local adapter; report Lighthouse scores for the built preview; list any deviations from the spec.
```

---

# Appendix A – Data (authoritative)

**Categories (index → name)**
0 Servo Products · 1 Uninterruptible Power Supply (UPS) · 2 Constant Voltage Transformer (CVT) · 3 Voltage Stabilizer (Voltage Regulator) · 4 Batteries · 5 Data Center Power Solution (800V DC)

**Products** (16 items: id, category, name, description, price INR, availability, art key, image base)

| id | cat | name | description | price | availability | art | image base |
|---|---|---|---|---|---|---|---|
| 0 | 0 | Servo Motor 750W | Precise voltage regulation protecting industrial equipment while improving efficiency and reducing energy costs.| 14420 | In stock | servo | SERVO/EM-3PSRV |
| 1 | 0 | Servo Drive AC 400V | Automatic voltage correction ensures reliable equipment protection, stable performance, and reduced electricity consumption.| 5310 | In stock | servo | SERVO/EM-SRV5K |
| 2 | 1 | Online UPS 600VA | Double-conversion backup that keeps sensitive devices clean and running. <br /><b>Specs:</b> Inbuilt AVR, voltage fluctuation protection, fast battery switching.| 1899 | In stock | ups | UPS/EM-I600 |
| 3 | 1 | Rack UPS 800VA | Reliable uninterrupted power backup with AVR protection and fast battery transfer. <br /><b>Specs:</b> Fast sensing circuits for transfer energy.| 2149 | Only 11 left | ups | UPS/EM-I800 |
| 4 | 1 | Rack UPS 1800VA | Rack-mount online UPS. <br /><b>Specs:</b> PWM technology ensures stable, regulated output voltage.| 2899 | Only 8 left | ups | UPS/EM-IB800 |
| 5 | 1 | Rack UPS Battery Bundle | Rack-mount bundle UPS with hot-swappable batteries. | 3240 | In stock | ups | UPS/EM_BUNDLE |
| 6 | 2 | CVT 1 kVA | Heavy-duty CVT stabilizers delivering consistent voltage, protection, and energy efficiency. <br /><b>Specs:</b> Ferro-resonant technology, overload protection - 1KVA. | 2199 | In stock | cvt | CVT/EM-CV500 |
| 7 | 2 | CVT 300VA | Reliable constant voltage supply for labs and machinery. <br /><b>Specs:</b> power factor from 0.75 lag to 0.9% leadfrom 50 va to 5kva.| 1120 | In stock | cvt | CVT/EM-3CH |
| 8 | 3 | Voltage Stabilizer 500VA | Reliable voltage regulation from surges and dips. <br /><b>Specs:</b> multi-phase input, copper winding, spike protection, high-voltage cutoff.| 849 | In stock | stab | STAB/EM-SL05 |
| 9 | 3 | Voltage Regulator 1 kVA | Reliable voltage stabilization for sensitive appliances. <br /><b>Specs:</b> Hermetic-grade copper winding transformer.| 1580 | In stock | stab | STAB/EM-S4AL |
| 10 | 3 | Voltage Regulator 2 kVA | Servo-controlled regulator for shops, clinics and small plants. <br /><b>Specs:</b> High-voltage cutoff protection.| 2150 | Only 3 left | stab | STAB/EM-S4AC-S5SP |
| 11 | 3 | Voltage Regulator 700VA | Servo-controlled regulator for dedicated units. <br /><b>Specs:</b> Spike protection. Voltage rejection (Less than 2%).| 890 | Only 11 left | stab | STAB/EM-SL1-SL2 |
| 12 | 4 | Deep-Cycle Battery B90 | Sealed, maintenance-free batteries for reliable UPS and solar backup. <br /><b>Specs:</b> Sealed, leak-resistant, Deep-cycle / standby options.| 7350 | In stock | batt | BATT/EM-B90 |
| 13 | 4 | Tubular Battery B165 | Long-lasting tubular batteries for reliable inverter. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free. | 11200 | In stock | batt | BATT/EM-BT165 |
| 14 | 4 | Tubular Battery B180 | Long-lasting tubular batteries for higher performance. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free. | 13500 | In stock | batt | BATT/EM-BT180 |
| 15 | 5 | 800V DC Power Shelf | High-efficiency rack power for next-generation data center loads. | 150000 | Made to order | dc | — |

Price format: `₹` + en-US grouping + two decimals (e.g. ₹14,420.00). Availability dot is green only for exactly "In stock", otherwise amber. Render `<br />` as a line break and a `b`-tagged Specs label as React `<strong>` text; do not inject the description as raw HTML.

Responsive image contract: for image base `DIRECTORY/SKU`, render `/assets/images/products/DIRECTORY/SKU_512.jpg` as `src`; use `/assets/images/products/DIRECTORY/SKU_256.jpg 256w, /assets/images/products/DIRECTORY/SKU_512.jpg 512w` as `srcSet`; sizes are `(max-width: 640px) 72vw, (max-width: 1024px) 34vw, 260px`; width and height are 512; alt text is the product name. An em dash means `image` is null, so the product renders its vector art key instead (currently only the 800V DC Power Shelf).

**Product page layout (top to bottom):** category label (secondary blue, bold, small) → media panel (flex-grow, radius 18px, radial gradient white → #EAF4FA; responsive image or fallback vector art at 86% width, full panel height, `object-fit: contain`) → product name (h3, obsidian, clamp 1rem–1.4rem) → description (clamp .72rem–.9rem) → row: price (bold, primary blue, clamp 1.1rem–1.5rem), availability, round 42px add button (primary blue, hover electric blue + scale 1.08) → page number (small, 60% opacity). Page number for product i is i + 2. Pages are white (#fff) with inset shadow `inset 0 0 40px rgba(40,99,143,.08)`; text colour stays #344454 even in dark mode.

**Cover (hard page):** gradient 160deg #101820 → #28638F, logo at 80% width, h3 "Product Catalogue", text "Smart electronics for everyday happiness." (#cfe6f5).
**Back cover (hard page):** same gradient; h3 "We Make Life Happier."; text "Thank you for browsing."

# Appendix B – Hero banner

- Section: `border-radius: 0 0 40px 40px`, padding 150px 20px 80px, centre aligned, overflow hidden, background `radial-gradient(ellipse at 50% 40%, #16314a 0, #101820 70%)`, white text.
- Circuit layer: full-size SVG (viewBox 0 0 1200 500, preserveAspectRatio slice, 50% opacity). Paths `M0 120h260l40 40h200M0 380h180l50-50h260M1200 110h-240l-40 40h-180M1200 390h-200l-50-60h-240M600 0v70M600 500v-70`; stroke #35B7F4, width 1.4, dasharray `6 14`, animated dashoffset to -400 over 14s linear infinite; four filled #35B7F4 nodes r=4 at (300,160), (230,330), (920,150), (950,330).
- Wordmark: weight 800, `font-size: clamp(2.1rem, 10.5vw, 6.5rem)`, letter-spacing -.02em, nowrap, min-height 1.3em, white, `text-shadow: 0 0 28px rgba(53,183,244,.55)`. Glitch state: `text-shadow: -3px 0 rgba(53,183,244,.9), 3px 0 rgba(255,60,120,.6); filter: blur(.4px)`.
- Tagline: "We Make Life Happier." clamp(1.05rem, 3vw, 1.5rem), letter-spacing .08em, colour #b9dcf2, margin-top 18px.

**Word sequence (in order, array of 10):**
1. ఎలక్ట్రోమేట్ 2. エレクトロメイト 3. электромейт 4. إلكتروميت 5. 埃莱克特罗梅特 6. Electromate 7. ਇਲੈਕਟ੍ਰੋਮੇਟ 8. इलेक्ट्रोमेट 9. Électromate 10. ELECTROMATE

**Timing (loop forever):** initial/resting word is "ELECTROMATE". Each cycle: wait 2800 ms, then for each word i: set text, add glitch class; 3 jitter steps, each applying `transform: translateX(random −15…+15 px) skewX(random −5…+5 deg)` then waiting 80 ms (100 ms on the final word); clear transform; for words 1–9 remove the glitch class then wait 40 ms; for the final word wait 160 ms then remove the glitch class. Shuffle length is roughly 3 seconds; then the cycle repeats. Reduced motion: static "ELECTROMATE", no loop, no animation.

# Appendix C – Design tokens and section specs

```css
:root{
  --pb:#28638F; --sb:#3C91C5; --lb:#EAF4FA; --w:#fff; --ea:#35B7F4; --ob:#101820; --nt:#344454;
  --bg:#F7FBFE; --card:#fff; --ink:#101820; --line:#d6e6f1;
  box-sizing:border-box; padding-top:env(safe-area-inset-top,0px); padding-bottom:env(safe-area-inset-bottom,0px);
}
@media (prefers-color-scheme:dark){ :root:not([data-theme="light"]){ --bg:#0d141b; --card:#16212b; --ink:#eaf4fa; --nt:#b4c6d4; --lb:#16212b; --line:#27384a; } }
:root[data-theme="dark"]{ same dark values }
html{scroll-behavior:smooth; scroll-padding-top:90px}
body{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif; color:var(--nt); background:var(--bg); line-height:1.6; overflow-x:hidden}
:focus-visible{outline:3px solid var(--ea); outline-offset:2px}
```

- **Background doodles:** fixed full-viewport layer, `z-index:0`, `pointer-events:none`, opacity .07, tiled 360×360 SVG (fill none, stroke #28638F, width 1.5, round caps) containing: two trace lines with node circle, a 44px microchip square with pins on all four sides, a resistor zig-zag, a wifi arc set with dot, a capacitor symbol, a small device outline, two more traces with nodes, a battery-like rounded rect, arrows/brackets and a gear-like circle. Content layers sit above with `position:relative; z-index:1`.
- **Header:** `position:fixed; top:calc(env(safe-area-inset-top)+12px); left:50%; transform:translateX(-50%); width:min(1120px,calc(100% - 24px)); z-index:50; padding:8px 18px; border-radius:999px; background:color-mix(in srgb,var(--card) 88%,transparent); backdrop-filter:blur(14px); box-shadow:0 8px 30px rgba(16,24,32,.12)`. Logo height 34px. Nav gap 26px, weight 600, .95rem, hover colour secondary blue with 2px electric-blue bottom border. Icon buttons 40px round (hover bg light blue), 1.8px stroke icons. Cart badge: 18px pill, primary blue, white 0.7rem bold; bump animation (scale 1.25 at 40%, .5s) on change. Under 820px: nav hidden, burger visible; open menu is a rounded dropdown card under the pill.
- **Section titles:** centred, h2 `clamp(1.7rem,4vw,2.5rem)`, subtitle max-width 560px. Sections padding 84px 0; content wrapper max-width 1160px, 20px side padding.
- **Catalogue section (id="products"):** h2 "The Electromate Catalogue", sub "Click a page edge, swipe, or use the arrows to turn the page." Category tab pills (radius 999px, 1px #line border, card bg, 600 weight, .9rem; active `aria-pressed=true` = primary blue background, white text). Flipbook panel: `background:linear-gradient(160deg,var(--lb),var(--card)); border-radius:32px; padding:34px 16px 22px; box-shadow:0 30px 60px -20px rgba(40,99,143,.35)`; fullscreen state removes radius, centres vertically, uses page bg. Controls row (centred, gap 14px, wrap): prev button, page label (min-width 90px, 600), progress bar (width min(260px,40vw), 6px, track #line, fill gradient secondary → electric blue, width transition .4s, role="progressbar"), next button, fullscreen button. Control buttons are 40px round, card background, soft shadow.
- **Featured Categories (id="categories"):** h2 "Featured categories"; flex row, gap 16px, overflow-x auto, scroll-snap-type x mandatory; each card 170px wide, radius 24px, 1px border, centred category art (100px tall) above bold category name; hover lifts 4px with shadow `0 14px 30px -12px rgba(40,99,143,.4)`.
- **Why Electromate (id="about"):** h2 "Why Electromate?", sub "Everyday electronics, made simple and dependable." Four cards in an auto-fit grid (min 220px, gap 22px, radius 24px, border, card bg, padding 26px) each with a 34px secondary-blue line icon, h3 and one line:
  - Quality Electronics – "Carefully chosen devices built to feel good for years." (star icon)
  - Smart Technology – "Connected features that work out of the box." (chip icon)
  - Reliable Products – "Tested before they reach you, backed after they do." (shield with check)
  - Customer Satisfaction – "Friendly support and easy returns, always." (smile in circle)
- **Brand statement:** padding 110px 20px, vertical gradient transparent → light blue → transparent, centred h2 "We Make Life Happier." in primary blue, `clamp(2.2rem,7vw,4.6rem)`.
- **Footer (id="contact"):** background obsidian, text #9fb6c7, padding 54px 0 28px, radius `40px 40px 0 0`. Four auto-fit columns: logo (44px) + "Modern electronics for everyday happiness."; Explore (Home, Products, Categories, About Us); Contact (email, phone, address placeholders from config); Follow (four 38px circular outlined icons: Facebook, Instagram, X, LinkedIn). Bottom bar with top border `#22313f`: "© 2007-{year} Electromate. All rights reserved." left; "Privacy Policy · Terms and Conditions" right. Link hover colour electric blue.
- **Cart drawer:** fixed right, width min(420px,100%), card background, slide transform .35s, overlay rgba(16,24,32,.5) fade .3s, `role="dialog"` with `aria-label="Shopping cart"`, aria-hidden toggled. Header "Your cart" + close button; scrollable list; each line is a 3-column grid (64px thumbnail with 14px radius light-blue panel and art at 80%, name bold + unit price + quantity buttons 26px round, Remove link in #c0392b underlined); footer shows "Subtotal" and amount (bold), full-width pill Checkout button (primary blue, hover secondary blue) and a centred status message line. Checkout is disabled when the cart is empty; otherwise it switches the drawer to the details view (Appendix E).

# Appendix D – Product illustrations (inline SVG, viewBox 0 0 200 200)

Global constants: `D="#101820"`, `B="url(#g)"`, `L="#EAF4FA"`, `E="#35B7F4"`. The app mounts one hidden zero-size SVG containing `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3C91C5"/><stop offset="1" stop-color="#28638F"/></linearGradient>`. Each illustration is wrapped as `<svg viewBox="0 0 200 200" aria-hidden="true">…</svg>`.

```ts
export const ART: Record<string,string> = {
servo:`<rect x="30" y="70" width="90" height="60" rx="12" fill="${B}"/><rect x="120" y="58" width="16" height="84" rx="4" fill="${D}"/><rect x="136" y="92" width="44" height="16" rx="4" fill="#8fa9bc"/><path d="M44 70v60M60 70v60M76 70v60M92 70v60" stroke="#fff" stroke-width="2" opacity=".35"/><path d="M30 100H12v40" stroke="${D}" stroke-width="5" fill="none"/><circle cx="106" cy="100" r="5" fill="${E}"/>`,
ups:`<rect x="40" y="28" width="120" height="144" rx="14" fill="${D}"/><rect x="52" y="42" width="96" height="40" rx="6" fill="${B}"/><rect x="62" y="54" width="36" height="16" rx="3" fill="#fff" opacity=".8"/><path d="M118 48l-8 14h8l-4 12 12-16h-8z" fill="#fff"/><g fill="#3C91C5"><rect x="54" y="104" width="28" height="22" rx="4"/><rect x="86" y="104" width="28" height="22" rx="4"/><rect x="118" y="104" width="28" height="22" rx="4"/></g><circle cx="66" cy="150" r="4" fill="${E}"/>`,
cvt:`<rect x="36" y="50" width="128" height="110" rx="10" fill="${B}"/><rect x="52" y="68" width="96" height="58" rx="6" fill="${L}"/><path d="M62 78v38M78 78v38M94 78v38M110 78v38M126 78v38" stroke="#28638F" stroke-width="5" stroke-linecap="round"/><rect x="62" y="36" width="14" height="16" rx="3" fill="${D}"/><rect x="124" y="36" width="14" height="16" rx="3" fill="${D}"/><rect x="60" y="160" width="14" height="10" fill="${D}"/><rect x="126" y="160" width="14" height="10" fill="${D}"/><circle cx="100" cy="142" r="5" fill="${E}"/>`,
stab:`<rect x="28" y="56" width="144" height="96" rx="14" fill="${D}"/><circle cx="78" cy="104" r="30" fill="${L}"/><path d="M78 104l16-14" stroke="#28638F" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="104" r="5" fill="#28638F"/><g fill="${E}"><rect x="124" y="78" width="34" height="7" rx="3"/><rect x="124" y="94" width="26" height="7" rx="3"/><rect x="124" y="110" width="34" height="7" rx="3"/></g><rect x="124" y="128" width="34" height="8" rx="4" fill="#3C91C5"/>`,
batt:`<rect x="36" y="68" width="128" height="84" rx="12" fill="${B}"/><rect x="54" y="52" width="24" height="18" rx="4" fill="${D}"/><rect x="122" y="52" width="24" height="18" rx="4" fill="${D}"/><path d="M62 60h12M128 60h12M134 54v12" stroke="#fff" stroke-width="3"/><path d="M106 82l-18 28h14l-6 26 24-34h-14z" fill="#fff"/><rect x="36" y="140" width="128" height="12" rx="6" fill="${D}" opacity=".35"/>`,
dc:`<rect x="46" y="20" width="108" height="160" rx="10" fill="${D}"/><g fill="#16314a"><rect x="54" y="30" width="92" height="26" rx="4"/><rect x="54" y="62" width="92" height="26" rx="4"/><rect x="54" y="94" width="92" height="26" rx="4"/><rect x="54" y="126" width="92" height="26" rx="4"/></g><g fill="${E}"><circle cx="66" cy="43" r="3"/><circle cx="66" cy="75" r="3"/><circle cx="66" cy="107" r="3"/><circle cx="66" cy="139" r="3"/></g><path d="M82 43h50M82 75h50M82 107h50M82 139h50" stroke="#3C91C5" stroke-width="3" stroke-linecap="round"/><text x="100" y="170" font-size="12" font-weight="700" text-anchor="middle" fill="#35B7F4">800V DC</text>`
};
```

Featured-category cards use the art key of their first product (servo, ups, cvt, stab, batt, dc).

---

# Appendix E – Checkout, API and Blob Persistence

Each new order is stored as one private JSON record at `records/<sha256(Idempotency-Key)>.json`.
The record contains order/customer fields and its complete line-item array. A second private object at
`orders/<sha256(orderNumber)>.json` points to the canonical record. The raw lookup token is never
stored; only its SHA-256 hash is part of the record. Use Vercel OIDC for the connected store or a
server-only `BLOB_READ_WRITE_TOKEN`. Existing SQLite files are neither read nor imported.

**Order number:** `EM-YYYYMMDD-XXXXX` where XXXXX is 5 random characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no look-alikes), date in UTC. **Lookup token:** 32 random bytes, base64url, returned once; only its SHA-256 hash is stored. `request_hash` is the SHA-256 of the canonical request body, used to detect an Idempotency-Key reused with different content.

**Endpoints**

| Method and path | Purpose | Success | Errors |
|---|---|---|---|
| `GET /api/health` | Liveness | 200 `{status:"ok"}` | n/a |
| `POST /api/orders` | Create order. Header `Idempotency-Key` (UUID, required). | 201 order; 200 with the same order when the key and body repeat | 400 `{error:"validation_error", fields:{"customer.email":"..."}}`; 409 `{error:"idempotency_conflict"}`; 422 `{error:"unknown_product", productId}`; 429; 500 `{error:"server_error"}` |
| `GET /api/orders/:orderNumber` | Re-read an order. Header `X-Order-Token` required. | 200 order | 404 for unknown number or wrong token (identical response) |

**POST body**

```json
{
  "customer": { "name": "", "email": "", "phone": "", "addressLine1": "", "addressLine2": "", "city": "", "state": "", "postalCode": "", "country": "India" },
  "note": "",
  "items": [ { "productId": 2, "quantity": 1 } ],
  "website": ""
}
```

**Order response**

```json
{
  "orderNumber": "EM-20261206-7KQ4M", "lookupToken": "(returned on create only)", "status": "placed", "currency": "INR",
  "items": [ { "productId": 2, "name": "Online UPS 600VA", "unitPricePaise": 189900, "quantity": 1, "lineTotalPaise": 189900 } ],
  "subtotalPaise": 189900, "shippingPaise": 0, "taxPaise": 0, "totalPaise": 189900, "createdAt": "2026-12-06T12:00:00.000Z"
}
```

**Validation (trim all strings first; identical rules on client and server)**
- name 2-100 chars; email valid format, max 254, stored lowercase; phone 7-15 digits after removing spaces, dashes, brackets, with an optional leading +; addressLine1 3-120; addressLine2 0-120; city 2-80; state 2-80; postalCode 3-10 letters, digits, spaces or dashes; country 2-80; note 0-500.
- items: 1-20 entries, productId an existing id, quantity integer 1-99, duplicate product ids rejected (client merges lines first).
- `website` honeypot must be empty; if filled return 201 with a fake-looking success but store nothing.
- Totals: line = unit x quantity; subtotal = sum of lines; shipping = round(subtotal x SHIPPING_RATE); tax = round(subtotal x TAX_RATE); total = subtotal + shipping + tax, all integer paise.

**Environment:** `PORT=3001`, `ALLOWED_ORIGIN=http://localhost:5173`, `SHIPPING_RATE=0`, `TAX_RATE=0`, `CURRENCY=INR`; private Blob credentials are supplied by the Vercel project connection.

**Checkout UI copy:** details heading "Your details"; button "Place order" (pending: "Placing order..."); success heading "Thank you, your order is placed"; text "Order number {orderNumber}"; "Electromate will contact you to arrange payment. No online payment is taken."; button "Continue shopping". Error banner: "We could not place your order. Your cart is saved, please try again."

---

# Acceptance checklist

- [ ] Six categories and sixteen products exactly as Appendix A; ten-word hero sequence ending in ELECTROMATE.
- [ ] Flipbook is the largest element: click, drag/swipe, arrows, arrow keys, page label, progress bar, fullscreen, category jump all work; add-to-cart never flips the page.
- [ ] Cart: counter bump, green check, drawer quantity/remove/subtotal, Escape closes, focus returns, persists after reload, survives corrupted localStorage.
- [ ] Checkout: form validates inline, order and line items are stored in one private Blob record, server totals ignore client prices, confirmation shows the order number, cart empties, retry after a failure creates no duplicate, honeypot and rate limit work.
- [ ] Production Vercel project is connected to a private Blob store; new orders persist and can be retrieved after a server restart.
- [ ] Logo unaltered everywhere (header, cover, footer); AVIF with PNG fallback; favicon set from logo.
- [ ] Dark mode and reduced motion behave as specified; one h1; keyboard-only use is possible end to end.
- [ ] No remote images or third-party scripts; Lighthouse targets from the constitution met; the production build is served with the API by the Node server (or a static host with /api proxied) at https://electromate.in with canonical, OG tags, robots.txt and sitemap.xml.

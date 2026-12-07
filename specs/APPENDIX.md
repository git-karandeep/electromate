# Electromate Authoritative Reference Data

This file is extracted from `specs/electromate-spec-kit-prompt.md` and is authoritative for downstream specification, planning, analysis, implementation, and review. Product catalogue rows in Appendix A are synchronized with `shared/src/data/products.ts`.

# Appendix A – Data (authoritative)

**Categories (index → name)**
0 Servo Products · 1 Uninterruptible Power Supply (UPS) · 2 Constant Voltage Transformer (CVT) · 3 Voltage Stabilizer (Voltage Regulator) · 4 Batteries · 5 Data Center Power Solution (800V DC)

**Products** (17 items: id, category, name, description, price INR, availability, art key, image base)

| id | cat | name | description | price | availability | art | image base |
|---|---|---|---|---|---|---|---|
| 0 | 0 | Servo Motor 750W | Precise closed-loop motion control with a high-resolution encoder. | 14420 | In stock | servo | SERVO/EM-3PSRV |
| 1 | 0 | Servo Drive AC 400V | Compact drive with fast response for industrial automation. | 5310 | In stock | servo | SERVO/EM-SRV5K |
| 2 | 1 | Online UPS 600VA | Double-conversion backup that keeps sensitive devices clean and running. | 789 | In stock | ups | UPS/EM-I600 |
| 3 | 1 | Rack UPS 800VA | Rack-mount online UPS with hot-swappable batteries. | 1249 | Only 5 left | ups | UPS/EM-I800 |
| 4 | 1 | Rack UPS 1800VA | Rack-mount online UPS with hot-swappable batteries. | 1749 | Only 5 left | ups | UPS/EM-IB800 |
| 5 | 1 | Rack UPS Battery Bundle | Rack-mount online UPS with hot-swappable batteries. | 5749 | Only 5 left | ups | UPS/EM_BUNDLE |
| 6 | 2 | CVT 1 kVA | Ferroresonant transformer that holds output steady through voltage swings. | 2199 | In stock | cvt | CVT/EM-CV500 |
| 7 | 2 | CVT 300VA | Heavy-duty constant voltage supply for labs and machinery. | 460 | In stock | cvt | CVT/EM-3CH |
| 8 | 3 | Voltage Stabilizer 500VA | Automatic regulation protects home appliances from surges and dips. | 549 | In stock | stab | STAB/EM-SL05 |
| 9 | 3 | Voltage Regulator 1 kVA | Servo-controlled regulator for shops, clinics and small plants. | 820 | Only 3 left | stab | STAB/EM-S4AL |
| 10 | 3 | Voltage Regulator 2 kVA | Servo-controlled regulator for shops, clinics and small plants. | 820 | Only 3 left | stab | STAB/EM-S4AC-S5SP |
| 11 | 3 | Voltage Regulator 700VA | Servo-controlled regulator for shops, clinics and small plants. | 890 | Only 3 left | stab | STAB/EM-SL1-SL2 |
| 12 | 4 | Deep-Cycle Battery B90 | Sealed maintenance-free battery for UPS and solar storage. | 1169 | In stock | batt | BATT/EM-B90 |
| 13 | 4 | Tubular Battery B165 | Long-life lithium pack with built-in battery management. | 890 | In stock | batt | BATT/EM-BT165 |
| 14 | 4 | Tubular Battery B180 | Long-life lithium pack with built-in battery management. | 890 | In stock | batt | BATT/EM-BT180 |
| 15 | 5 | 800V DC Power Shelf | High-efficiency rack power for next-generation data center loads. | 150000 | Made to order | dc | — |
| 16 | 5 | 800V DC Distribution Cabinet | Safe, scalable DC distribution for AI and cloud facilities. | 150000 | Made to order | dc | — |

Price format: `₹` + en-US grouping + two decimals (e.g. ₹14,420.00). Availability dot is green only for exactly "In stock", otherwise amber.

Responsive image contract: for image base `DIRECTORY/SKU`, render `/assets/images/products/DIRECTORY/SKU_512.jpg` as `src`; use `/assets/images/products/DIRECTORY/SKU_256.jpg 256w, /assets/images/products/DIRECTORY/SKU_512.jpg 512w` as `srcSet`; sizes are `(max-width: 640px) 72vw, (max-width: 1024px) 34vw, 260px`; width and height are 512; alt text is the product name. An em dash means `image` is null, so the product renders its vector art key instead (currently only the two 800V DC products).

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
- **Footer (id="contact"):** background obsidian, text #9fb6c7, padding 54px 0 28px, radius `40px 40px 0 0`. Four auto-fit columns: logo (44px) + "Modern electronics for everyday happiness."; Explore (Home, Products, Categories, About Us); Contact (email, phone, address placeholders from config); Follow (four 38px circular outlined icons: Facebook, Instagram, X, LinkedIn). Bottom bar with top border `#22313f`: "© {year} Electromate. All rights reserved." left; "Privacy Policy · Terms and Conditions" right. Link hover colour electric blue.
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

Featured-category cards use the first product in each category. They render that product's responsive image when available and fall back to its vector art key otherwise (servo, ups, cvt, stab, batt, dc).

---

# Appendix E – Checkout, API and SQLite

**Migration `001_init.sql`**

```sql
CREATE TABLE schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
  availability TEXT NOT NULL,
  art_key TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  lookup_token_hash TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  request_hash TEXT,
  status TEXT NOT NULL DEFAULT 'placed' CHECK (status IN ('placed','confirmed','shipped','delivered','cancelled')),
  currency TEXT NOT NULL DEFAULT 'INR',
  subtotal_paise INTEGER NOT NULL,
  shipping_paise INTEGER NOT NULL DEFAULT 0,
  tax_paise INTEGER NOT NULL DEFAULT 0,
  total_paise INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit_price_paise INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  line_total_paise INTEGER NOT NULL
);

CREATE INDEX idx_orders_created ON orders (created_at);
CREATE INDEX idx_orders_email ON orders (customer_email);
CREATE INDEX idx_items_order ON order_items (order_id);
```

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
  "items": [ { "productId": 2, "name": "Online UPS 600VA", "unitPricePaise": 78900, "quantity": 1, "lineTotalPaise": 78900 } ],
  "subtotalPaise": 78900, "shippingPaise": 0, "taxPaise": 0, "totalPaise": 78900, "createdAt": "2026-12-06T12:00:00.000Z"
}
```

**Validation (trim all strings first; identical rules on client and server)**
- name 2-100 chars; email valid format, max 254, stored lowercase; phone 7-15 digits after removing spaces, dashes, brackets, with an optional leading +; addressLine1 3-120; addressLine2 0-120; city 2-80; state 2-80; postalCode 3-10 letters, digits, spaces or dashes; country 2-80; note 0-500.
- items: 1-20 entries, productId an existing id, quantity integer 1-99, duplicate product ids rejected (client merges lines first).
- `website` honeypot must be empty; if filled return 201 with a fake-looking success but store nothing.
- Totals: line = unit x quantity; subtotal = sum of lines; shipping = round(subtotal x SHIPPING_RATE); tax = round(subtotal x TAX_RATE); total = subtotal + shipping + tax, all integer paise.

**Environment (.env.example):** `PORT=3001`, `DATABASE_FILE=./data/electromate.db`, `ALLOWED_ORIGIN=http://localhost:5173`, `SHIPPING_RATE=0`, `TAX_RATE=0`, `CURRENCY=INR`.

**Checkout UI copy:** details heading "Your details"; button "Place order" (pending: "Placing order..."); success heading "Thank you, your order is placed"; text "Order number {orderNumber}"; "Electromate will contact you to arrange payment. No online payment is taken."; button "Continue shopping". Error banner: "We could not place your order. Your cart is saved, please try again."

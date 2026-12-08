# Tasks: Electromate Catalogue Site

**Input**: `plan.md`, `spec.md`, `data-model.md`, `contracts/orders-api.md`, `research.md`, `quickstart.md`  
**Feature branch**: `001-electromate-catalogue-site`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the strict TypeScript monorepo and shared tooling.

- [ ] T001 Scaffold the Vite React `web/`, Express `server/`, typed `shared/`, and Playwright `e2e/` project structure per `specs/001-electromate-catalogue-site/plan.md`
- [ ] T002 Create root workspace scripts and dependency manifests with React 18, Vite 5, strict TypeScript, Express, native `node:sqlite`, zod, helmet, express-rate-limit, Vitest, React Testing Library, Supertest, and Playwright in `package.json`, `web/package.json`, `server/package.json`, and `shared/package.json`
- [ ] T003 [P] Configure strict TypeScript in `tsconfig.base.json`, `web/tsconfig.json`, `server/tsconfig.json`, and `shared/tsconfig.json`
- [ ] T004 [P] Configure ESLint, Prettier, Vitest, React Testing Library, Supertest, and Playwright test tooling in `eslint.config.js`, `.prettierrc`, `.prettierignore`, `web/vitest.config.ts`, `server/vitest.config.ts`, `web/tests/setup.ts`, and `playwright.config.ts`
- [ ] T005 [P] Copy supplied unaltered Electromate logo assets into `web/public/assets/images/` and create favicon, manifest, robots, sitemap, and Open Graph asset references in `web/public/`
- [ ] T006 Create Vite development/proxy configuration plus production metadata and document shell in `web/vite.config.ts` and `web/index.html`

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared data, styling tokens, validation, database, API shell, and app shell required by all stories.

- [ ] T007 Create typed categories from Appendix A in `shared/data/categories.ts`
- [ ] T008 Create the sixteen typed products from Appendix A in `shared/data/products.ts`
- [ ] T009 Create order and API types in `shared/types/order.ts`
- [ ] T010 Create shared checkout validation using the exact constraints "name 2-100 chars; email valid format, max 254, stored lowercase; phone 7-15 digits after removing spaces, dashes, brackets, with an optional leading +; addressLine1 3-120; addressLine2 0-120; city 2-80; state 2-80; postalCode 3-10 letters, digits, spaces or dashes; country 2-80; note 0-500" and "items: 1-20 entries, productId an existing id, quantity integer 1-99, duplicate product ids rejected" in `shared/validation/order.ts`
- [ ] T011 Create design tokens, base accessibility styles, dark mode, reduced-motion rules, and doodle background in `web/src/styles/tokens.css` and `web/src/styles/base.css`
- [ ] T012 Create site configuration with INR formatting, placeholders, exact tagline, production URL, and social `#` links in `web/src/config/site.ts`
- [ ] T013 Create currency/page-label utilities in `web/src/lib/format.ts` and `web/src/lib/pageLabel.ts`, implementing the exact zero-based index, label, progress, and active-category rules in the Flipbook Page Model section of `specs/001-electromate-catalogue-site/data-model.md`
- [ ] T014 Create product illustration definitions and hidden SVG gradient support in `web/src/data/art.ts`
- [ ] T015 Create cart reducer/provider with safe `em-cart` hydration/persistence, merge behavior, quantity bounds, count, and subtotal derivation in `web/src/context/CartContext.tsx`
- [ ] T016 Create reusable reduced-motion, fullscreen, and focus-management hooks in `web/src/hooks/`
- [ ] T017 Create SQLite migration `001_init.sql` exactly matching Appendix E in `server/migrations/001_init.sql`
- [ ] T018 Implement database opening, pragmas, ordered migrations, and product upsert in `server/src/db.ts`
- [ ] T019 Implement environment parsing for `PORT`, `DATABASE_FILE`, `ALLOWED_ORIGIN`, `SHIPPING_RATE`, `TAX_RATE`, and `CURRENCY` in `server/src/config.ts`
- [ ] T020 Implement Express application shell with helmet, JSON limits, CORS, rate limits, safe error handling, health endpoint, static production serving, and non-personal request logging in `server/src/app.ts` and `server/src/index.ts`

**Checkpoint**: Shared data, app shell, and database/API foundation are ready.

## Phase 3: User Story 3 - Interactive Flipbook Catalogue (Priority: P1) 🎯 MVP

**Goal**: Deliver the magazine-style flipbook as the product-discovery centerpiece.

**Independent Test**: Open the catalogue, turn pages with controls and keyboard, jump through six categories, observe labels/progress/fullscreen behavior, and verify loading failure copy without using cart or checkout.

### Tests for User Story 3

- [ ] T021 [P] [US3] Create page-label unit tests for cover, spreads, final page, back cover, and progress in `web/tests/pageLabel.test.ts`
- [ ] T022 [P] [US3] Create category tab interaction tests in `web/tests/CategoryTabs.test.tsx`

### Implementation for User Story 3

- [ ] T023 [P] [US3] Implement cover and back-cover flipbook pages in `web/src/components/Catalogue/CoverPage.tsx` and `web/src/components/Catalogue/BackCover.tsx`
- [ ] T024 [P] [US3] Implement product page markup in `web/src/components/Catalogue/ProductPage.tsx`
- [ ] T025 [US3] Implement lazy-loaded PageFlip initialization, stable page markup, event delegation, drag/swipe/touch turning, flip state, keyboard controls, failure recovery, and cleanup in `web/src/components/Catalogue/Flipbook.tsx`
- [ ] T026 [P] [US3] Implement category jump pills in `web/src/components/Catalogue/CategoryTabs.tsx`
- [ ] T027 [P] [US3] Implement previous/next/fullscreen controls, labels, and progressbar in `web/src/components/Catalogue/FlipControls.tsx`
- [ ] T028 [US3] Compose the catalogue section in `web/src/components/Catalogue/Catalogue.tsx`
- [ ] T029 [US3] Style catalogue, tabs, flipbook panel, controls, product pages, covers, responsive portrait behavior, and fullscreen state in `web/src/styles/catalogue.css`

**Checkpoint**: The catalogue is independently usable and testable.

## Phase 4: User Story 4 - Product Details and Add-to-Cart (Priority: P1)

**Goal**: Render complete authoritative product details and enable direct add-to-cart without page turns.

**Independent Test**: Inspect every product page for authoritative copy/price/availability/artwork, add items, observe green feedback and count changes, and confirm page position is preserved.

### Tests for User Story 4

- [ ] T030 [P] [US4] Create cart reducer tests for add, quantity changes, removal, corrupted storage, outdated products, and quantity bounds in `web/tests/cart.test.ts`
- [ ] T031 [P] [US4] Create INR formatting tests in `web/tests/format.test.ts`
- [ ] T076 [P] [US4] Create product page rendering and add-to-cart interaction tests for authoritative name/description/price copy, exact availability colors, green check feedback, cart count changes, and preserved page position in `web/tests/ProductPage.test.tsx`

### Implementation for User Story 4

- [ ] T032 [US4] Integrate add-to-cart event delegation and 1.1-second green check feedback in `web/src/components/Catalogue/Flipbook.tsx` and `web/src/components/Catalogue/ProductPage.tsx`
- [ ] T033 [US4] Implement exact availability colors: green only for exactly `In stock`, amber otherwise, in `web/src/components/Catalogue/ProductPage.tsx` and `web/src/styles/catalogue.css`
- [ ] T034 [US4] Verify all sixteen product records and category mappings render exactly from shared data in `web/src/components/Catalogue/Catalogue.tsx`

**Checkpoint**: Product discovery converts into cart additions without disrupting browsing.

## Phase 5: User Story 5 - Persistent Shopping Cart (Priority: P1)

**Goal**: Provide an accessible persistent cart drawer with quantity and removal controls.

**Independent Test**: Add items, open/close the drawer through every method, edit quantities, remove lines, reload, verify persistence and focus return without checkout.

### Tests for User Story 5

- [ ] T035 [P] [US5] Create cart drawer interaction tests for empty state, quantity controls, removal, close behavior, and focus return in `web/tests/CartDrawer.test.tsx`

### Implementation for User Story 5

- [ ] T036 [US5] Implement cart line rendering and quantity/remove controls in `web/src/components/Cart/CartLine.tsx`
- [ ] T037 [US5] Implement accessible right-side drawer, overlay/Escape/close behavior, focus movement, empty state, subtotal, and disabled checkout in `web/src/components/Cart/CartDrawer.tsx`
- [ ] T038 [P] [US5] Implement cart trigger and live count badge in `web/src/components/Cart/CartButton.tsx`
- [ ] T039 [US5] Style cart drawer, overlay, line items, controls, empty state, and responsive behavior in `web/src/styles/cart.css`

**Checkpoint**: Cart management is independently functional and persistent.

## Phase 6: User Story 7 - Checkout and Order Reference (Priority: P1)

**Goal**: Complete validated offline-payment ordering with transactional server persistence and safe retries.

**Independent Test**: Submit invalid and valid checkout data, verify field errors, confirmation, cart clearing, order format, idempotency behavior, rollback, token lookup, and failure recovery.

### Tests for User Story 7

- [ ] T040 [P] [US7] Create shared validation boundary tests in `web/tests/validation.test.ts`
- [ ] T041 [P] [US7] Create server API tests for valid totals, ignored client prices, unknown products, validation errors, idempotency success/conflict, rollback, lookup token, rate limiting, and migration idempotency in `server/tests/orders.test.ts`
- [ ] T042 [P] [US7] Create end-to-end checkout smoke test in `e2e/checkout.spec.ts`

### Implementation for User Story 7

- [ ] T043 [US7] Implement typed API client with timeout, stable per-attempt idempotency key, and typed errors in `web/src/lib/api.ts`
- [ ] T044 [P] [US7] Implement checkout form fields, hidden honeypot, inline errors, blur validation, aria associations, and preserve-on-failure behavior in `web/src/components/Cart/CheckoutForm.tsx` and `web/src/components/Cart/FormField.tsx`
- [ ] T045 [P] [US7] Implement order summary in `web/src/components/Cart/OrderSummary.tsx`
- [ ] T046 [P] [US7] Implement confirmation copy, order details, status `Placed`, and continue-shopping action in `web/src/components/Cart/OrderConfirmation.tsx`
- [ ] T047 [US7] Integrate cart/details/success drawer views, focus movement, submission outcomes, cart clearing, and `em-last-order` persistence in `web/src/components/Cart/CartDrawer.tsx`
- [ ] T048 [US7] Implement order-number generation, lookup token generation/hash, canonical request hashing, total computation, and order serialization in `server/src/lib/orderUtils.ts`
- [ ] T049 [US7] Implement idempotent transactional order creation, honeypot behavior, validation, unknown-product handling, conflict handling, rollback, and lookup endpoint in `server/src/routes/orders.ts`
- [ ] T050 [US7] Style checkout layout, form errors, summary, confirmation, alerts, and responsive behavior in `web/src/styles/checkout.css`

**Checkpoint**: End-to-end order placement works independently and safely.

## Phase 7: User Story 8 - Cross-Device Access and Themes (Priority: P1)

**Goal**: Make all implemented journeys usable across devices, keyboard, assistive technology, dark mode, and reduced motion.

**Independent Test**: Complete browse/cart/checkout with keyboard only, reduced motion, dark appearance, and desktop/tablet/mobile widths.

### Tests for User Story 8

- [ ] T051 [P] [US8] Create reduced-motion tests covering the static hero wordmark and nonessential animation behavior in `web/tests/GlitchWord.test.tsx`
- [ ] T077 [P] [US8] Create keyboard operability and focus-management interaction tests covering catalogue controls, cart drawer open/close/focus return, and checkout focus movement in `web/tests/keyboard.test.tsx`

### Implementation for User Story 8

- [ ] T052 [US8] Audit and complete semantic landmarks, exactly one `h1`, focus visibility, keyboard operability, labels, live regions, and reduced-motion behavior across `web/src/`
- [ ] T053 [US8] Complete responsive and dark-theme refinements in `web/src/styles/`
- [ ] T054 [US8] Remove unintended horizontal page scrolling while preserving intentional category-row scrolling in `web/src/styles/`

**Checkpoint**: Accessibility and responsive behavior are release-ready.

## Phase 8: User Story 1 - Premium Site Navigation (Priority: P2)

**Goal**: Provide floating pill navigation with logo, section links, utility destinations, cart access, count, and mobile menu.

**Independent Test**: Use every desktop and mobile navigation destination and verify hash-only smooth scrolling, icon behavior, and cart count.

### Tests for User Story 1

- [ ] T078 [P] [US1] Create header and mobile navigation interaction tests for hash section links, search/account destinations, cart access and count badge, mobile menu open/close, and aria expanded state in `web/tests/Header.test.tsx`

### Implementation for User Story 1

- [ ] T055 [P] [US1] Implement unaltered AVIF/PNG logo rendering in `web/src/components/Logo.tsx`
- [ ] T056 [P] [US1] Implement reusable inline SVG icons in `web/src/components/Icon.tsx`
- [ ] T057 [US1] Implement fixed pill header, desktop navigation, search/account links, cart access, badge bump, mobile menu, and aria state in `web/src/components/layout/Header.tsx` and `web/src/components/layout/MobileNav.tsx`
- [ ] T058 [US1] Implement footer navigation/contact/social/legal/copyright structure in `web/src/components/layout/Footer.tsx`
- [ ] T059 [US1] Style header, navigation, mobile menu, logo, icon buttons, badge, and footer in `web/src/styles/layout.css`

**Checkpoint**: Site navigation is independently functional.

## Phase 9: User Story 2 - Hero Brand Introduction (Priority: P2)

**Goal**: Present the animated multilingual Electromate hero exactly as specified.

**Independent Test**: Load with normal motion and reduced motion; verify word sequence, timing behavior, glitch styling, final wordmark, circuit lines, and exact tagline.

### Tests for User Story 2

- [ ] T079 [P] [US2] Create hero glitch sequence tests using fake timers for the exact ten-word Appendix B order, shuffle/hold timing behavior, final static `ELECTROMATE` state, `aria-label` stability, and exact tagline in `web/tests/Hero.test.tsx`

### Implementation for User Story 2

- [ ] T060 [P] [US2] Create authoritative hero word sequence in `shared/data/heroWords.ts`
- [ ] T061 [P] [US2] Implement animated circuit-line SVG in `web/src/components/Hero/CircuitLines.tsx`
- [ ] T062 [US2] Implement cancellable timing/jitter glitch loop and reduced-motion static state in `web/src/components/Hero/GlitchWord.tsx`
- [ ] T063 [US2] Compose hero section with single `h1` and exact tagline in `web/src/components/Hero/Hero.tsx`
- [ ] T064 [US2] Style hero banner, circuit animation, wordmark, glitch state, and tagline in `web/src/styles/hero.css`

**Checkpoint**: Hero brand experience works independently.

## Phase 10: User Story 6 - Categories and Brand Content (Priority: P3)

**Goal**: Provide featured category discovery, value cards, brand statement, footer content, and doodle-backed presentation.

**Independent Test**: Scroll below catalogue, activate every featured category card, verify four authoritative value cards, brand statement, and footer placeholders.

### Tests for User Story 6

- [ ] T080 [P] [US6] Create section rendering tests for all six featured category cards with catalogue jump behavior, the four authoritative value cards, brand statement copy, and footer placeholder links in `web/tests/Sections.test.tsx`

### Implementation for User Story 6

- [ ] T065 [P] [US6] Implement horizontal featured-category cards and catalogue jump integration in `web/src/components/FeaturedCategories.tsx`
- [ ] T066 [P] [US6] Implement four authoritative value cards in `web/src/components/WhyElectromate.tsx`
- [ ] T067 [P] [US6] Implement centered brand statement in `web/src/components/BrandStatement.tsx`
- [ ] T068 [P] [US6] Implement subtle electronics doodle background in `web/src/components/DoodleBackground.tsx`
- [ ] T069 [US6] Style featured categories, value cards, brand statement, footer content columns, and background layering in `web/src/styles/sections.css` and `web/src/styles/layout.css`

**Checkpoint**: Marketing content and alternate category discovery are independently functional.

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, operations, validation, and release readiness.

- [ ] T070 Integrate all sections, providers, hidden SVG definitions, and drawer state in `web/src/App.tsx` and `web/src/main.tsx`
- [ ] T071 Create environment defaults plus build and deployment notes for `https://electromate.in`, including Node static serving, HTTPS reverse proxy, persistent SQLite volume, backup/restore, and required environment variables in `.env.example`, `README.md`, and `docs/deployment.md`
- [ ] T072 [P] Run lint, strict typecheck, web tests, server tests, and production builds using scripts defined in `package.json`, then fix all defects in affected source files
- [ ] T073 [P] Run Playwright end-to-end checkout smoke validation in `e2e/checkout.spec.ts` according to `specs/001-electromate-catalogue-site/quickstart.md`
- [ ] T074 Perform manual accessibility, dark-mode, reduced-motion, keyboard, and responsive validation according to `specs/001-electromate-catalogue-site/quickstart.md`
- [ ] T075 Measure built-preview Lighthouse performance/accessibility/best-practices/SEO and document results plus any remediation in `README.md`
- [X] T081 Add FR-070 database persistence ignore requirement coverage: verify `.gitignore` excludes generated SQLite database, journal, WAL, and SHM files; document custom `DATABASE_FILE` version-control handling in `specs/001-electromate-catalogue-site/quickstart.md`; ensure `.env` is untracked
- [X] T082 [P] Create authoritative catalogue-data conformance tests for exact category order and all sixteen product ids, category assignments, names, descriptions, INR prices, availability labels, artwork keys, and paise conversion in `web/tests/catalogueData.test.ts`
- [X] T083 [P] Create flipbook initialization, input, and failure tests covering explicit mouse/touch page-turn configuration, swipe distance, keyboard arrows, previous/next controls, category jumps, fullscreen unsupported failure, and exact loading-failure copy in `web/tests/Flipbook.test.tsx`
- [X] T084 [P] Extend server honeypot coverage in `server/tests/orders.test.ts` to prove fake-looking success shape and that neither orders nor order items are persisted
- [X] T085 Migrate server persistence from `better-sqlite3` to native `node:sqlite` `DatabaseSync`, implement savepoint-backed transactions, remove external SQLite driver dependencies, require Node.js 22.13+, and verify rollback/idempotency in `server/src/db.ts`, `server/src/routes/orders.ts`, `server/tests/orders.test.ts`, package manifests, and active planning artifacts

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: no dependencies.
- **Phase 2 Foundational**: depends on Setup; blocks all user stories.
- **P1 story phases 3-7**: depend on Foundational; implement in catalogue → product/cart → checkout → cross-access order for a coherent commerce MVP.
- **P2/P3 phases 8-10**: depend on Foundational and integrate with catalogue/cart shell; can be parallelized after Phase 2 if staffing permits.
- **Phase 11 Polish**: depends on all implemented stories.

### User Story Dependencies

- **US3 flipbook**: depends on shared catalogue data and foundational styling.
- **US4 product details/add-to-cart**: depends on US3 product pages and foundational cart context.
- **US5 cart**: depends on foundational cart context; integrates with US4 additions.
- **US7 checkout**: depends on US5 cart drawer and server foundation.
- **US8 access/themes**: cross-cuts all P1 stories.
- **US1 navigation**: independent after Foundational; exposes cart trigger used by US5.
- **US2 hero**: independent after Foundational.
- **US6 categories/content**: independent after Foundational; category cards integrate with US3 jump behavior.

### Parallel Opportunities

- Setup tooling tasks T003-T006 can run in parallel after structure creation.
- Shared types/data/validation tasks T007-T010 can run in parallel.
- Server foundation tasks T017-T020 can run in parallel with web foundation tasks T011-T016 where file ownership is distinct.
- Tests within each story marked `[P]` can run in parallel.
- Content components in US6 can run in parallel.
- Hero data/circuit tasks T060-T061 can run in parallel.

## Parallel Example: Checkout Story

```text
Run together:
- T040 shared validation boundary tests
- T041 server API tests
- T042 end-to-end smoke test setup

Then implement in order:
- shared/server order utilities and routes
- frontend API client/form/summary/confirmation
- drawer integration and styling
```

## Implementation Strategy

### MVP Scope

The smallest meaningful commerce MVP is **US3 + US4 + US5 + US7**, supported by required setup and foundation: browse the flipbook, add products, manage cart, and place an order.

### Incremental Delivery

1. Complete Setup and Foundational phases.
2. Deliver catalogue flipbook and validate independently.
3. Add product add-to-cart, then persistent cart.
4. Add server-backed checkout and validate transaction/idempotency behavior.
5. Add accessibility hardening, navigation, hero, and marketing content.
6. Finish integration, documentation, automated validation, and measurement.

## Notes

- `[P]` tasks use different files or have no dependency on incomplete work.
- `[USn]` labels map to the original numbered stories in `spec.md`.
- Each story has independent verification criteria and can be reviewed at its checkpoint.
- Tests are included because the constitution and plan explicitly require automated verification.

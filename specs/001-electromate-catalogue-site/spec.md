# Feature Specification: Electromate Catalogue Site

**Feature Branch**: `001-electromate-catalogue-site`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Build the Electromate marketing and catalogue website, a premium single-page experience for a power-electronics brand, live at https://electromate.in. Brand tagline: 'We Make Life Happier.' Use the supplied logo files unaltered. Reference data in specs/APPENDIX.md is authoritative." Full source input: `specs/speckit/02-specify.md`.

## Clarifications

### Session 2026-12-06

- Q: How should currency, copyright, contact details, social links, and legal links be handled? → A: Display INR in en-US format such as "₹1,234.00" through configuration in `src/config/site.ts`; compute copyright year at runtime; use placeholder contact details hello@electromate.in, +91 00000 00000, and "Address placeholder, India" in `src/config/site.ts`; point Facebook, Instagram, X, LinkedIn, Privacy Policy, and Terms links to "#" until real URLs exist.
- Q: How should fullscreen behavior, navigation, and document heading structure behave? → A: Use the Fullscreen API and fail silently where unsupported; use only plain hash anchors #home, #products, #categories, #about, and #contact with no client-side router; make the hero wordmark the page's single h1.
- Q: How should payment, shipping, tax, and monetary representation be handled? → A: Take no online payment; save orders with lowercase status "placed" while Electromate arranges payment offline; default shipping and tax to zero with configurable server settings SHIPPING_RATE and TAX_RATE; store monetary amounts as integer INR paise while keeping currency configurable.
- Q: What customer validation, quantity, note, and inventory rules apply? → A: Require name, email, phone, address line 1, city, state/region, postal code, and country using the Appendix E validation rules; limit quantity to 1-99 per line, orders to at most 20 lines, and notes to 500 characters; allow "Made to order" and "Only N left" products to be ordered without decrementing stock.
- Q: How should checkout retries, order re-reading, and customer identity be handled? → A: Require an Idempotency-Key for safe retries; allow an order to be re-read only with its order number plus the lookup token returned at creation; do not provide customer accounts.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navigate the premium brand site (Priority: P2)

A visitor arrives at Electromate and uses a floating pill-shaped header to move smoothly between Home, Products, Categories, About Us, and Contact. The visitor always recognizes the brand through the unaltered logo and can reach search, account, and cart destinations from the header. On narrow screens, the same destinations remain available through a menu button.

**Why this priority**: Navigation frames the entire experience and supports every primary journey, but it is less valuable than the catalogue itself.

**Independent Test**: Can be fully tested by opening the page on desktop and mobile widths, using every header destination, and confirming that the visitor can reach each section without using the browser back button.

**Acceptance Scenarios**:

1. **Given** the page is open on a desktop-width screen, **When** the visitor selects Products, **Then** the page scrolls smoothly to the catalogue section.
2. **Given** the page is open below 820 pixels wide, **When** the visitor opens the menu button, **Then** all primary navigation destinations are visible and operable.
3. **Given** items are in the cart, **When** the header is visible, **Then** the cart icon shows the current number of cart items.

---

### User Story 2 - Experience the Electromate hero introduction (Priority: P2)

A visitor lands on a dark obsidian hero banner with glowing electric-blue circuit lines. A large central wordmark cycles through ten writing systems and settles on glowing white "ELECTROMATE" above the exact tagline "We Make Life Happier." Visitors who prefer reduced motion see only the static final wordmark.

**Why this priority**: The hero establishes brand quality and recognition, but visitors must still be able to reach products even if the decorative sequence is unavailable.

**Independent Test**: Can be fully tested by loading the home section with normal motion and reduced-motion preferences, observing the word sequence, final wordmark, tagline, and decorative circuit treatment.

**Acceptance Scenarios**:

1. **Given** normal motion is enabled, **When** the page loads, **Then** the wordmark follows the ten-word sequence and settles on "ELECTROMATE".
2. **Given** reduced motion is requested, **When** the page loads, **Then** only static "ELECTROMATE" is shown without the shuffle animation.
3. **Given** the hero is displayed, **When** the visitor reads the banner, **Then** the exact tagline "We Make Life Happier." appears beneath the wordmark.

---

### User Story 3 - Browse products in the interactive flipbook (Priority: P1)

A visitor browses the catalogue as a large magazine-style flipbook with a cover, sixteen product pages grouped by category in authoritative Appendix A order, and a back cover. The visitor can turn pages by clicking or tapping a page edge, dragging or swiping, using previous/next controls, or using left and right arrow keys. Page numbering, a progress indicator, fullscreen viewing, and six category jump controls keep the visitor oriented.

**Why this priority**: The flipbook is the centerpiece of the product experience and the primary way visitors discover what Electromate sells.

**Independent Test**: Can be fully tested by opening the catalogue and completing page turns through every supported input method while confirming page labels, progress, fullscreen behavior, and category jumps.

**Acceptance Scenarios**:

1. **Given** the catalogue is visible, **When** the visitor activates the next control or right arrow key, **Then** the flipbook advances and the page label and progress indicator update.
2. **Given** the catalogue is visible, **When** the visitor selects a category button, **Then** the flipbook opens that category's spread and marks that category active.
3. **Given** the flipbook is open on a narrow screen, **When** the visitor browses, **Then** it remains usable in a single-page portrait orientation.
4. **Given** fullscreen viewing is supported, **When** the visitor activates fullscreen, **Then** the catalogue expands without losing page position or control access.

---

### User Story 4 - Review product details and add items (Priority: P1)

A visitor reading a product page sees its category, product image or fallback illustration, name, short description, price, availability, and a round add-to-cart action. Appendix emphasis such as the Specs label is rendered as bold text. Activating add-to-cart adds one unit without turning the page, briefly confirms the action with a green check state, and updates the header cart count.

**Why this priority**: Product evaluation and add-to-cart are the essential shopping actions that convert browsing into purchase intent.

**Independent Test**: Can be fully tested by opening any product page, inspecting all required product information, adding the product, and confirming page position, visual feedback, and cart count.

**Acceptance Scenarios**:

1. **Given** a product page is visible, **When** the visitor reads it, **Then** category, illustration, name, description, price, and availability are all visible.
2. **Given** a product is in stock, **When** availability is displayed, **Then** it uses a green "In stock" indicator.
3. **Given** a product is limited or made to order, **When** availability is displayed, **Then** it uses an amber indicator with the correct availability text.
4. **Given** a product page is visible, **When** the visitor activates add-to-cart, **Then** one unit is added, the page does not turn, feedback appears for about 1.1 seconds, and the cart count increases.

---

### User Story 5 - Manage the persistent shopping cart (Priority: P1)

A shopper opens a right-side cart drawer from the header, reviews line items with thumbnails, names, unit prices, quantities, removal controls, and subtotal, then changes quantities or removes items. The cart persists across page reloads on the same browser and clearly explains when it is empty.

**Why this priority**: Reliable cart management is required before checkout and directly affects purchase completion.

**Independent Test**: Can be fully tested without checkout by adding products, opening the drawer, changing quantities, removing lines, closing it through every supported method, reloading, and verifying the cart contents.

**Acceptance Scenarios**:

1. **Given** the cart has items, **When** the shopper opens the cart, **Then** each line shows thumbnail, name, unit price, quantity controls, removal action, and the subtotal.
2. **Given** a cart line is visible, **When** the shopper lowers its quantity to zero, **Then** that line is removed.
3. **Given** the cart is empty, **When** the shopper opens it, **Then** the message "Your cart is empty. Add something from the catalogue." appears and Checkout is disabled.
4. **Given** items were added, **When** the page reloads, **Then** the same cart contents and count remain available.
5. **Given** the drawer is open, **When** the shopper presses Escape, selects the close button, or selects the overlay, **Then** the drawer closes and focus returns to the cart button.

---

### User Story 6 - Explore categories and brand value content (Priority: P3)

A visitor scrolls below the catalogue to a horizontal row of six featured category cards, chooses one to jump into that catalogue category, reads four "Why Electromate?" value cards, sees the large brand statement "We Make Life Happier.", and can use footer links and contact placeholders.

**Why this priority**: These sections reinforce trust and provide alternate discovery paths, but they are secondary to catalogue browsing and checkout.

**Independent Test**: Can be fully tested by scrolling through the sections, activating each category card, verifying the copy and footer content, and confirming the selected category opens in the catalogue.

**Acceptance Scenarios**:

1. **Given** the featured categories section is visible, **When** the visitor selects a category card, **Then** the page scrolls to the catalogue and opens that category.
2. **Given** the About section is visible, **When** the visitor reads it, **Then** four cards appear for Quality Electronics, Smart Technology, Reliable Products, and Customer Satisfaction.
3. **Given** the footer is visible, **When** the visitor reviews it, **Then** logo, quick links, contact placeholders, social links, Privacy Policy, Terms and Conditions, and copyright are present.

---

### User Story 7 - Checkout and receive an order reference (Priority: P1)

A shopper proceeds from the cart to a "Your details" checkout form beside an order summary. The shopper enters contact and delivery details, receives inline validation feedback, places the order without online payment, and receives a confirmation containing an order number in the format `EM-YYYYMMDD-XXXXX`, items, total, and status "Placed". The cart empties, the browser remembers the last order reference, and retrying after a failure does not create a duplicate order.

**Why this priority**: Checkout is the central business outcome and must preserve shopper trust even when validation or connectivity fails.

**Independent Test**: Can be fully tested by placing items in the cart, completing valid and invalid checkout attempts, verifying stored order outcomes and confirmation details, reloading, and repeating a failed submission safely.

**Acceptance Scenarios**:

1. **Given** the cart has items, **When** the shopper selects Checkout, **Then** the drawer switches to "Your details" with the order summary beside the form.
2. **Given** required fields are incomplete or invalid, **When** the shopper leaves a field or submits, **Then** inline errors identify the problem and are announced to assistive technology.
3. **Given** valid details and items, **When** the shopper places the order, **Then** only product identifiers and quantities are used for the order request and the system determines authoritative prices and totals.
4. **Given** an order is accepted, **When** confirmation appears, **Then** it shows the order number, items, total, status "Placed", and the message "Electromate will contact you to arrange payment. No online payment is taken."
5. **Given** an order is accepted, **When** confirmation appears, **Then** the cart is empty and the last order reference is remembered on that browser.
6. **Given** the ordering system is unreachable or rejects the order, **When** submission fails, **Then** a clear error appears, cart contents and typed details remain, and retrying does not create a duplicate order.

---

### User Story 8 - Use the site across devices, themes, and access needs (Priority: P1)

A visitor can use the complete experience on desktop, tablet, and mobile; in light or system-selected dark appearance; with keyboard alone; with visible focus; with reduced motion; and with assistive technology. The page uses a clean premium visual system with subtle electronics doodles that never compete with content.

**Why this priority**: Broad access is non-negotiable for a public marketing and ordering experience and affects every user journey.

**Independent Test**: Can be fully tested by completing browse, cart, and checkout tasks at multiple viewport sizes, in both color schemes, with keyboard-only interaction, reduced motion enabled, and assistive technology inspection.

**Acceptance Scenarios**:

1. **Given** any supported viewport size, **When** the visitor browses and checks out, **Then** all content and controls remain usable without horizontal page scrolling except intentional category-row scrolling.
2. **Given** dark appearance is requested by the system, **When** the page renders, **Then** it uses the specified dark background, card, and text colors.
3. **Given** keyboard-only use, **When** the visitor completes browsing, cart management, and checkout, **Then** every action is reachable and visible focus is always present.
4. **Given** reduced motion is requested, **When** the visitor uses the page, **Then** nonessential animation and smooth motion are disabled while content and functionality remain available.

---

### Edge Cases

- The cart storage is unavailable, full, corrupted, or contains outdated product identifiers.
- The shopper attempts checkout with an empty cart.
- A product is limited quantity or made to order.
- The ordering system is unavailable, times out, rejects invalid input, or receives a repeated submission after a network failure.
- The visitor's browser does not support fullscreen viewing.
- The catalogue cannot load its interactive behavior; the visitor receives a clear recovery message.
- The visitor uses a very narrow screen, large text settings, keyboard-only navigation, reduced motion, or a dark system appearance.
- Product prices and contact details remain placeholders until authoritative business data is supplied.
- The shopper enters duplicate products, boundary-length values, or invalid contact and address details.
- The same idempotency key is reused with different checkout content, or a repeated retry arrives after the first attempt actually succeeded.
- A hidden automated-submission field is filled; the system appears to accept the submission while storing no order.
- The fullscreen capability is unavailable or denied, and browsing must continue without a visible failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST present a premium single-page marketing and catalogue experience for Electromate at `https://electromate.in` using the exact tagline "We Make Life Happier."
- **FR-002**: The Electromate logo MUST appear unaltered wherever the logo is used.
- **FR-003**: The visual presentation MUST use the fixed Electromate brand palette specified in the constitution and authoritative reference material.
- **FR-004**: The page background MUST use a clean light appearance with subtle electronics-themed doodles that do not interfere with readability or interaction.
- **FR-005**: The experience MUST provide a system-following dark appearance using the specified dark background, card, and text colors.
- **FR-006**: The header MUST remain available as a floating pill-shaped navigation bar with logo, section links, search/account destinations, cart access, and a live cart count.
- **FR-007**: Navigation links MUST use only the plain hash anchors `#home`, `#products`, `#categories`, `#about`, and `#contact`, scroll smoothly to their sections, and MUST NOT require client-side routing.
- **FR-008**: On screens narrower than 820 pixels, primary navigation MUST collapse into an operable menu button.
- **FR-009**: Search and account icons MUST act only as links to Products and Contact respectively; no search results or account functionality is included.
- **FR-010**: The hero MUST use a dark obsidian banner, glowing electric-blue circuit lines, the ten-word authoritative sequence, the final wordmark "ELECTROMATE", and the exact tagline.
- **FR-011**: The hero word sequence and timing MUST match the authoritative reference data.
- **FR-012**: Visitors requesting reduced motion MUST see a static hero wordmark with no shuffle loop.
- **FR-013**: The catalogue MUST be an interactive magazine-style flipbook and MUST remain the centerpiece of the product experience.
- **FR-014**: The flipbook MUST contain a cover, sixteen product pages grouped by the six categories in authoritative order, and a back cover.
- **FR-015**: The catalogue MUST contain exactly these categories in this order: Servo Products; Uninterruptible Power Supply (UPS); Constant Voltage Transformer (CVT); Voltage Stabilizer (Voltage Regulator); Batteries; Data Center Power Solution (800V DC).
- **FR-016**: The catalogue MUST contain exactly the sixteen authoritative products, names, descriptions, prices, availability labels, responsive images, and fallback illustrations from the reference data.
- **FR-017**: Visitors MUST be able to turn catalogue pages by page-edge click or tap, drag or swipe, previous/next controls, and left/right arrow keys.
- **FR-018**: The catalogue MUST display page numbering in the specified cover, spread, page, and back-cover format.
- **FR-019**: The catalogue MUST display a progress indicator reflecting current browsing position.
- **FR-020**: The catalogue MUST provide fullscreen viewing through the Fullscreen API where supported and MUST fail silently without disrupting the experience where unsupported.
- **FR-021**: Six category controls MUST jump directly to the first catalogue page in their corresponding category and expose the active category.
- **FR-022**: On narrow screens, the catalogue MUST adapt to a single-page portrait browsing mode.
- **FR-023**: If the interactive catalogue cannot load, the visitor MUST see the message "The catalogue could not load. Check your connection and refresh."
- **FR-024**: Each product page MUST show category label, product image or fallback illustration, name, short description, price, availability, and a round add-to-cart action.
- **FR-025**: Product availability MUST use a green indicator only for exactly "In stock" and an amber indicator for limited-quantity or made-to-order states.
- **FR-026**: Add-to-cart activation MUST add one unit without turning the catalogue page.
- **FR-027**: Add-to-cart activation MUST show a brief green check confirmation for approximately 1.1 seconds and update the header cart count.
- **FR-028**: The cart MUST be available in a right-side drawer clearly identified as the shopping cart.
- **FR-029**: Each cart line MUST show thumbnail, product name, unit price, quantity decrease/increase controls, and a Remove action.
- **FR-030**: Reducing a line quantity to zero MUST remove that line.
- **FR-031**: The cart drawer MUST show subtotal and a Checkout action.
- **FR-032**: An empty cart MUST show "Your cart is empty. Add something from the catalogue." and disable Checkout.
- **FR-033**: The cart drawer MUST close through its close button, overlay, and Escape key, and MUST return focus to the cart button.
- **FR-034**: Cart contents MUST persist across page reloads on the same browser and MUST fail safely if stored cart data is unavailable or corrupted.
- **FR-035**: A horizontally scrollable Featured Categories section MUST show six rounded cards using category illustrations and names.
- **FR-036**: Selecting a featured category card MUST scroll to the catalogue and open that category.
- **FR-037**: The About section MUST present four value cards: Quality Electronics, Smart Technology, Reliable Products, and Customer Satisfaction, using the authoritative copy.
- **FR-038**: The page MUST present a large centered brand statement reading "We Make Life Happier."
- **FR-039**: The footer MUST include logo, quick links, placeholder contact details hello@electromate.in, +91 00000 00000, and "Address placeholder, India", social links, Privacy Policy, Terms and Conditions, runtime-computed copyright year, and the specified dark visual treatment.
- **FR-040**: Checkout MUST begin from a non-empty cart and switch the drawer to a "Your details" form while preserving a way back to the cart view.
- **FR-041**: Checkout MUST collect full name, email, phone, address line 1, optional address line 2, city, state/region, postal code, country defaulting to India, and an optional order note; name, email, phone, address line 1, city, state/region, postal code, and country are required.
- **FR-042**: Checkout MUST display an order summary with items, quantities, subtotal, shipping shown as "Free" under the default zero-shipping configuration, and total.
- **FR-043**: Required checkout fields MUST validate inline when fields lose focus and when the shopper submits, applying the exact Appendix E validation rules consistently before and during submission.
- **FR-044**: Validation errors MUST be associated with their fields and announced to assistive technology.
- **FR-045**: Order submission MUST use product identifiers and quantities only, require an Idempotency-Key, and MUST NOT allow shopper-supplied prices or totals to determine the order amount.
- **FR-046**: The ordering system MUST determine authoritative product prices, calculate totals in integer INR paise, and persist the order and its line items as one all-or-nothing order with lowercase status `placed`.
- **FR-047**: A successful order MUST return an order number in the format `EM-YYYYMMDD-XXXXX`.
- **FR-048**: Order confirmation MUST show order number, items, total, status "Placed", and the offline-payment message specified in the user story.
- **FR-049**: After successful ordering, the cart MUST be emptied and the last order reference MUST be remembered on the same browser.
- **FR-050**: If ordering fails, the shopper MUST see a clear error while cart contents and typed details remain intact.
- **FR-051**: Repeated attempts after a network or submission failure MUST NOT create duplicate orders.
- **FR-052**: The order record MUST support later re-reading through its order number plus the private lookup token returned once at creation, without requiring a customer account.
- **FR-053**: Online payment processing, customer accounts, search results, administrative screens, outgoing order email, and content-management functionality MUST remain out of scope.
- **FR-054**: The page MUST use semantic landmarks and exactly one h1; that h1 MUST be the hero wordmark.
- **FR-055**: All interactive functionality MUST be keyboard operable with visible focus.
- **FR-056**: The experience MUST respect reduced-motion preferences by disabling nonessential animation, transitions, and smooth scrolling behavior.
- **FR-057**: The public experience MUST work without a customer account.
- **FR-058**: Product and contact data MUST be replaceable with authoritative business data without redesigning the user experience.
- **FR-059**: The site MUST avoid trackers, remote product-image dependencies, and third-party embedded content.
- **FR-060**: The production presentation MUST provide search-engine and social-sharing metadata appropriate for `https://electromate.in`.
- **FR-061**: Prices and order amounts MUST display in INR using en-US formatting such as `₹1,234.00` under the default configuration, while the display currency remains configurable in site settings.
- **FR-062**: Monetary values MUST be represented as integer minor units for storage and calculation, using integer INR paise under the default configuration and converting catalogue prices consistently from their displayed values.
- **FR-063**: Shipping and tax MUST default to zero, be calculated from subtotal using the configurable server rates `SHIPPING_RATE` and `TAX_RATE`, and produce integer-paise amounts.
- **FR-064**: Checkout validation MUST enforce the Appendix E limits for all customer fields, including trimming strings, lowercase email storage, phone normalization, and a maximum order note length of 500 characters.
- **FR-065**: Each order MUST contain 1-20 distinct product lines; quantity MUST be an integer from 1-99 per line; duplicate product identifiers MUST be rejected after the shopper-facing cart merges duplicate lines.
- **FR-066**: Products labeled "Made to order" or "Only N left" MUST remain orderable, and ordering MUST NOT decrement stock in the initial release.
- **FR-067**: Social icons for Facebook, Instagram, X, and LinkedIn plus Privacy Policy and Terms links MUST use `#` placeholders until real URLs are supplied.
- **FR-068**: A repeated Idempotency-Key with identical content MUST return the original order rather than create a duplicate; the same key with different content MUST be rejected as an idempotency conflict.
- **FR-069**: The private lookup token MUST be returned only when an order is created and MUST NOT be exposed as reusable customer-account credentials.
- **FR-070**: New orders MUST be persisted as private objects in the project's Vercel Blob store. The production project MUST be connected to a private store using Vercel OIDC or a server-only read-write token. Legacy SQLite order history is out of scope and MUST NOT be migrated or read by the application.

### Key Entities *(include if feature involves data)*

- **Product**: A purchasable catalogue item with identifier, category, name, description, display price, availability state, and illustrative artwork.
- **Category**: A named product grouping with a defined order, illustrative artwork, and the authoritative uneven number of associated products in the initial catalogue.
- **Cart**: The shopper's local collection of intended purchases before checkout, including line items, total quantity, and subtotal.
- **Cart Line Item**: A product and quantity selected by the shopper, with unit price and line subtotal derived from authoritative product data.
- **Customer Details**: Contact and delivery information required to fulfil an order, including optional secondary address and order note.
- **Order**: A persisted purchase request with order number, customer details, line items, integer-paise amounts, currency, lowercase `placed` lifecycle state at creation, creation time, idempotency information, and private lookup reference.
- **Order Line Item**: A product snapshot within an order, including product identifier, product name, unit price, quantity, and line total.
- **Order Reference**: The order number plus the private lookup token returned once at creation and required to re-read an order without an account.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the six required categories and sixteen required products match the authoritative names, ordering, copy, prices, availability labels, and artwork assignments.
- **SC-002**: 100% of catalogue navigation methods—edge activation, drag or swipe, previous/next controls, arrow keys, category jumps, and fullscreen where supported—successfully change or preserve position as specified.
- **SC-003**: A shopper can complete the path from product selection to successful order confirmation in under 3 minutes when using valid details.
- **SC-004**: 100% of cart contents and quantities persist correctly across a page reload on the same browser when storage is available and uncorrupted.
- **SC-005**: 100% of keyboard-only users can complete catalogue browsing, add-to-cart, cart management, and checkout without a pointing device.
- **SC-006**: 100% of valid checkout submissions display an order number matching `EM-YYYYMMDD-XXXXX` and the required offline-payment confirmation message.
- **SC-007**: 0 duplicate orders are created when a shopper retries the same checkout attempt after a network or submission failure.
- **SC-008**: 0 shopper-supplied prices or totals are used as authoritative order amounts.
- **SC-009**: The production experience achieves at least 90 for mobile performance and at least 95 for accessibility, best practices, and search readiness in independent page-quality measurement.
- **SC-010**: All primary content and controls remain usable at representative desktop, tablet, and mobile widths with no unintended horizontal page scrolling.

## Assumptions

- Visitors use a modern browser capable of the interactive experience; catalogue loading failure still produces a clear recovery message.
- Product prices are placeholders until authoritative commercial pricing is supplied.
- Display currency is INR in en-US format and remains configurable through site settings.
- Contact details are hello@electromate.in, +91 00000 00000, and "Address placeholder, India"; social links, Privacy Policy, and Terms and Conditions use `#` placeholders until authoritative business content is supplied.
- Shipping and tax are zero by default and configurable through server settings before launch.
- No online payment is collected; Electromate contacts the customer to arrange payment offline after order placement.
- Availability labels do not prevent ordering in the initial release unless a later requirement adds inventory enforcement.
- Operators access order records directly through the order storage mechanism; no administrative interface is required.
- The authoritative reference file remains available to implementation and review activities.

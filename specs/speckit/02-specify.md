# Step 2 – Specify

## Skill

Activate `speckit-specify` with the prompt below after the constitution has been generated. Describes WHAT and WHY only; technology choices come in step 4.

## Prompt

```text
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

8. As a shopper, when I press Checkout the drawer switches to a "Your details" form: full name, email, phone, address line 1, address line 2 (optional), city, state/region, postal code, country (default India) and an optional order note, beside an order summary (items, quantities, subtotal, shipping "Free", total). Fields are validated inline on blur and on submit with errors announced to screen readers. "Place order" sends only product ids and quantities (never prices) to the server, which prices the order from its own catalogue and stores the order and its line items together in a private Vercel Blob record before returning an order number (format EM-YYYYMMDD-XXXXX). I then see a confirmation with the order number, items, total, status "Placed" and the message "Electromate will contact you to arrange payment. No online payment is taken." My cart is emptied and my last order reference is remembered in this browser. If the server is unreachable or rejects the order I see a clear message, my cart and typed details are kept, and retrying never creates a duplicate order. Existing SQLite files are not read or imported; no admin screen is in scope.

CATEGORIES (exact names, in order)
Servo Products; Uninterruptible Power Supply (UPS); Constant Voltage Transformer (CVT); Voltage Stabilizer (Voltage Regulator); Batteries; Data Center Power Solution (800V DC).

NON-FUNCTIONAL REQUIREMENTS
Responsive desktop, tablet, mobile (flipbook becomes a single-page portrait view on narrow screens); semantic landmarks with exactly one h1; keyboard accessible with visible focus rings; SEO-ready for https://electromate.in; fast load; works without an account (only checkout calls the server API); all prices are placeholder values until real catalogue data is supplied.

OUT OF SCOPE
Online payment processing, user accounts, search results, admin or back-office screens, sending order emails (leave a clear hook in the server code), CMS. Search and account icons are links only (to Products and Contact).
```

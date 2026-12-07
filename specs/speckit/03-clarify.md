# Step 3 – Clarify

## Skill

Activate `speckit-clarify` with the prompt below after `speckit-specify` has produced the feature specification.

## Prompt

```text
Review the spec for gaps. Use these decisions instead of asking me, and record them in the spec's Clarifications section:
- Currency: INR display "₹1,234.00" (en-US), configurable in src/config/site.ts.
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

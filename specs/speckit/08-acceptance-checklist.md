# Acceptance Checklist

Use this checklist after `speckit-implement` and before accepting the Electromate implementation.

- [ ] Six categories and 12 products exactly as Appendix A; ten-word hero sequence ending in ELECTROMATE.
- [ ] Flipbook is the largest element: click, drag/swipe, arrows, arrow keys, page label, progress bar, fullscreen, category jump all work; add-to-cart never flips the page.
- [ ] Cart: counter bump, green check, drawer quantity/remove/subtotal, Escape closes, focus returns, persists after reload, survives corrupted localStorage.
- [ ] Checkout: form validates inline, order is saved in the SQLite file (orders + order_items in one transaction), server totals ignore client prices, confirmation shows the order number, cart empties, retry after a failure creates no duplicate, honeypot and rate limit work.
- [ ] DATABASE_FILE is configurable, git-ignored, created on first boot with migrations applied, and survives a server restart.
- [ ] Logo unaltered everywhere (header, cover, footer); AVIF with PNG fallback; favicon set from logo.
- [ ] Dark mode and reduced motion behave as specified; one h1; keyboard-only use is possible end to end.
- [ ] No remote images or third-party scripts; Lighthouse targets from the constitution met; the production build is served with the API by the Node server (or a static host with /api proxied) at https://electromate.in with canonical, OG tags, robots.txt and sitemap.xml.

# Phase 0 Research: Electromate Catalogue Site

**Date**: 2026-12-06  
**Feature**: `001-electromate-catalogue-site`

No unresolved clarification items remain. The active specification, clarification session, constitution, `specs/speckit/04-plan.md`, and authoritative `specs/APPENDIX.md` supply the required decisions.

## Technology Decisions

### Decision: React 18 + Vite 5 + strict TypeScript
**Rationale**: Matches the constitutional technology baseline, supports a componentized premium single-page experience, and produces an optimized static bundle for the Node production server.  
**Alternatives considered**: Plain JavaScript (rejected: no strict shared typing); Tailwind/UI kit (rejected: explicit constitution and plan constraint).

### Decision: Plain CSS with design tokens
**Rationale**: Appendix C provides exact token, layout, responsive, dark-mode, and reduced-motion values that map directly to custom CSS without an abstraction layer.  
**Alternatives considered**: CSS-in-JS or Tailwind (rejected: unnecessary dependency and contrary to mandate).

### Decision: `page-flip` 2.0.x for the catalogue
**Rationale**: It supplies the required magazine page-turn physics, drag/swipe/edge interactions, hard covers, and stretch sizing. It is lazy-loaded and controlled through event delegation because it moves DOM nodes outside React's normal ownership.  
**Alternatives considered**: Custom CSS transforms (rejected: high complexity and inferior interaction fidelity); product-card grid (rejected constitutionally).

### Initial decision (superseded): Express + private Vercel Blob + zod
The original implementation used Express for the API. This was superseded by root-level Vercel Node.js functions in `/api`; the local Node adapter remains for development and tests. Private Blob objects persist orders across function instances, while shared zod schemas keep client/server validation aligned.
**Alternatives considered**: In-memory persistence (rejected for production); SQLite files (rejected because deployment filesystems are ephemeral); a relational database (not selected for this Blob-backed deployment).

### Decision: Shared catalogue, validation, and order types in `shared/`
**Rationale**: Keeps Appendix A/E data authoritative and prevents client/server validation drift while preserving server pricing authority.  
**Alternatives considered**: Duplicated rules (rejected: drift risk); server-only schema (rejected: client cannot mirror inline validation consistently).

## Interaction and Accessibility Decisions

### Decision: One `h1` in the hero; all other section titles use lower-level headings
**Rationale**: Gives assistive technology a clear document structure and avoids duplicate page-level headings.  
**Alternatives considered**: Hidden duplicate `h1` elements (rejected: violates clarified document structure).

### Decision: React controls the drawer state but not page internals after `PageFlip` initialization
**Rationale**: `page-flip` moves page DOM nodes; stable markup plus event delegation avoids React/DOM ownership conflicts.  
**Alternatives considered**: React rerendering every page on state changes (rejected: can destroy or duplicate nodes managed by the flipbook library).

### Decision: Fullscreen is progressive enhancement
**Rationale**: The Fullscreen API is unavailable or denied in some environments; failure is silent and browsing remains uninterrupted.  
**Alternatives considered**: Required fullscreen support (rejected: not universally available).

### Decision: Reduced motion disables the hero loop and nonessential animation
**Rationale**: Required by WCAG-oriented constitution and clarified specification.  
**Alternatives considered**: Merely shortening animations (rejected: does not satisfy explicit static-hero behavior).

## Checkout and Persistence Decisions

### Decision: Integer paise for all monetary storage and calculation
**Rationale**: Prevents floating-point errors and complies with the constitution and selected INR clarification. Display formatting converts paise to rupees.  
**Alternatives considered**: Decimal floating-point values (rejected: rounding defects); cents/USD (superseded by clarification).

### Decision: Shipping and tax are proportional subtotal rates
**Rationale**: `SHIPPING_RATE` and `TAX_RATE` are the clarified setting names; Appendix E defines `round(subtotal x rate)` and integer-paise outputs. Both default to zero.  
**Alternatives considered**: Flat shipping minor-unit setting (superseded by the selected `SHIPPING_RATE` decision).

### Decision: Idempotency-Key plus canonical request hash
**Rationale**: A repeated retry with identical content returns the original order, while reuse with different content is a conflict. This is the smallest reliable server-side idempotency mechanism.  
**Alternatives considered**: Client-only disabling (rejected: network retries still duplicate); no conflict detection (rejected: unsafe key reuse).

### Decision: Lookup token returned once and stored only as SHA-256
**Rationale**: Supports order re-reading without customer accounts while limiting the impact of private-store disclosure.
**Alternatives considered**: Public order lookup by number alone (rejected: enumerable); customer accounts (out of scope).

### Decision: Honeypot automated submissions return fake success without persistence
**Rationale**: Appendix E explicitly requires this anti-spam behavior without exposing whether automated input was detected.  
**Alternatives considered**: Visible rejection (rejected: discloses the honeypot signal).

## Performance, Security, and Operations Decisions

### Decision: Lazy-load flipbook code and keep illustrations inline/local
**Rationale**: Reduces initial bundle cost and satisfies the no-remote-product-image requirement.  
**Alternatives considered**: Static import (rejected: unnecessary initial cost); CDN library/artwork (rejected: third-party dependency and tracking risk).

### Decision: Security headers, narrow CORS, JSON body limits, and rate limits
**Rationale**: The API accepts customer personal data and must use defensive defaults even though the public surface is small.  
**Alternatives considered**: Framework defaults only (rejected: insufficient explicit controls).

### Decision: Private Blob objects with project-managed access
**Rationale**: Each new canonical order is stored privately and addressed through private order/idempotency pointers; Vercel OIDC is preferred over a long-lived token. Existing SQLite order history is out of scope and is not imported.
**Alternatives considered**: Public Blob objects (rejected: order records contain customer personal data); ephemeral local files (rejected: lose or fragment orders across deployments).

## Resolved Unknowns

All implementation-critical decisions are resolved. Remaining business placeholders—product prices, contact details, social URLs, and legal URLs—are explicitly specified placeholders and do not block implementation.

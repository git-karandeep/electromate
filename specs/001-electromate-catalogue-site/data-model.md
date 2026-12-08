# Phase 1 Data Model: Electromate Catalogue Site

**Date**: 2026-12-06  
**Source**: `spec.md` key entities and `specs/APPENDIX.md` Appendices A/E

## Shared Frontend/Domain Entities

### Category
| Field | Type | Rules |
|---|---|---|
| `id` | integer `0-5` | Stable catalogue order |
| `name` | string | Exact Appendix A category name |
| `artKey` | string | Artwork key of first product in category |

Relationships: categories contain uneven product counts in authoritative Appendix A order. Each category opens the zero-based flipbook page containing its first product (see Flipbook Page Model).

### Flipbook Page Model

Flipbook positions are **zero-based page indexes**; labels use one-based sheet numbers where the cover is sheet 1. These rules are normative for `web/src/lib/pageLabel.ts`, `Flipbook.tsx`, `CategoryTabs.tsx`, and `FlipControls.tsx`.

- 18 pages total: index 0 is the cover, indexes 1-16 are the sixteen products in authoritative Appendix A order, index 17 is the back cover.
- Category `i` (0-5) jumps to `1 + j`, where `j` is the zero-based position of the first product whose `categoryId` is `i`. Example: category 0 opens index 1, labelled sheet 2; category 5 opens index 16.
- Label rules: index 0 → `Cover`; the last index → `Back cover`; otherwise `Pages {i+1}-{i+2}`, or `Page {i+1}` when the second sheet would be the back cover (index 16 → `Page 17`).
- Progress width = `(i+1) / total * 100%`, updated on the flip event.
- Active category is the `categoryId` of the product shown at index `i` for `0 < i < total-1`; no category is active on the cover or back cover.

### Product
| Field | Type | Rules |
|---|---|---|
| `id` | integer `0-15` | Stable authoritative order |
| `categoryId` | integer `0-5` | Must reference a category |
| `name` | string | Exact Appendix A name |
| `description` | string | Exact Appendix A copy |
| `price` | number | Display-level INR amount in shared source data; converted to paise by multiplying by 100 |
| `pricePaise` | integer | Server/persistence representation, `>= 0` |
| `availability` | string | `In stock`, `Only N left`, or `Made to order` |
| `artKey` | string | One of `servo`, `ups`, `cvt`, `stab`, `batt`, `dc` |

No stock is decremented in the initial release.

### Cart
| Field | Type | Rules |
|---|---|---|
| `items` | CartLineItem[] | Local browser state only until checkout |
| `count` | integer | Sum of quantities, derived |
| `subtotalPaise` | integer | Sum of line totals, derived |

Persisted under localStorage key `em-cart`; corrupted, unavailable, outdated, or invalid entries fail safely.

### CartLineItem
| Field | Type | Rules |
|---|---|---|
| `productId` | integer | Must reference current catalogue |
| `quantity` | integer | `1-99`; zero or below removes the line in shopper-facing controls |

Duplicate product identifiers are merged by the client before submission.

## Checkout Request Entities

### CustomerDetails
| Field | Validation |
|---|---|
| `name` | trim; 2-100 characters; required |
| `email` | trim; valid email format; max 254; stored lowercase; required |
| `phone` | trim; 7-15 digits after removing spaces, dashes, brackets; optional leading `+`; required |
| `addressLine1` | trim; 3-120 characters; required |
| `addressLine2` | trim; 0-120 characters; optional |
| `city` | trim; 2-80 characters; required |
| `state` | trim; 2-80 characters; required |
| `postalCode` | trim; 3-10 letters, digits, spaces, or dashes; required |
| `country` | trim; 2-80 characters; required; defaults to `India` |

Strings are trimmed before validation. Client and server use equivalent rules.

### OrderRequest
| Field | Type | Rules |
|---|---|---|
| `customer` | CustomerDetails | Required |
| `note` | string | Trimmed, maximum 500 characters |
| `items` | `{productId, quantity}[]` | 1-20 entries, quantity 1-99, duplicate product identifiers rejected |
| `website` | string | Honeypot; must be empty for real submissions |

The request never includes shopper-supplied prices or totals.

## Persisted SQLite Entities

The database file location is configured through `DATABASE_FILE`. Generated database files and SQLite journal/WAL/SHM sidecar files must remain excluded from version control; repository-local custom paths must also remain untracked.

### ProductRow
Schema fields: `id`, `category_id`, `name`, `description`, `price_paise`, `availability`, `art_key`. On boot the server upserts the sixteen shared products so SQLite is the pricing authority. Obsolete product rows are removed when no order item references them; any row retained only for historical referential integrity is not part of the current catalogue and cannot be ordered.

### OrderRow
| Field | Rules |
|---|---|
| `id` | SQLite autoincrement internal id |
| `order_number` | Unique; `EM-YYYYMMDD-XXXXX`; UTC date; suffix alphabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` |
| `lookup_token_hash` | SHA-256 hash only; raw token returned once at creation |
| `idempotency_key` | UUID from client header; unique when present |
| `request_hash` | SHA-256 of canonical request body |
| `status` | Initially lowercase `placed`; lifecycle constraint allows `placed`, `confirmed`, `shipped`, `delivered`, `cancelled` |
| `currency` | Defaults to `INR` |
| `subtotal_paise`, `shipping_paise`, `tax_paise`, `total_paise` | Integer values recomputed server-side |
| customer/address fields | Only data needed to fulfil the order |
| `note` | Optional, max 500 characters |
| `created_at` | UTC timestamp generated by SQLite |

### OrderItemRow
| Field | Rules |
|---|---|
| `order_id` | References parent order with cascade delete |
| `product_id` | References product |
| `product_name` | Snapshot at order time |
| `unit_price_paise` | Server-authoritative price snapshot |
| `quantity` | Integer 1-99 |
| `line_total_paise` | `unit_price_paise * quantity` |

Order insertion and all item insertion occur in one all-or-nothing transaction.

## Computations and State Transitions

### Totals
1. `lineTotalPaise = unitPricePaise * quantity`
2. `subtotalPaise = sum(lineTotalPaise)`
3. `shippingPaise = round(subtotalPaise * SHIPPING_RATE)`
4. `taxPaise = round(subtotalPaise * TAX_RATE)`
5. `totalPaise = subtotalPaise + shippingPaise + taxPaise`

`SHIPPING_RATE` and `TAX_RATE` default to `0`; all persisted results remain integer paise.

### Order creation outcomes
- Valid real submission → atomically persisted `placed` order, HTTP 201.
- Repeated idempotency key with identical canonical body → original order, HTTP 200, no duplicate.
- Repeated key with different body → HTTP 409, no new order.
- Filled honeypot → fake-looking success, HTTP 201, no stored order.
- Validation failure → HTTP 400 with field errors.
- Unknown product → HTTP 422.

### Cart drawer views
`cart` → `details` → `success`; checkout can return from details to cart. Successful ordering clears the cart and stores `{orderNumber, lookupToken}` under `em-last-order`.

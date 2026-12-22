# API Contract: Electromate Orders

**Version**: 2026-12-06  
**Base URL (development)**: `http://localhost:3001`  
**Base URL (production)**: same origin as `https://electromate.in`

## Common Rules

- JSON requests and responses use UTF-8.
- Order requests are limited to 20 KB.
- Monetary API fields are integer INR paise.
- The server is the sole pricing and total authority.
- Error responses never expose stack traces.
- `POST /api/orders` requires an `Idempotency-Key` header containing a UUID.
- Order re-reading requires `X-Order-Token` containing the lookup token returned once at creation.

## GET `/api/health`

Liveness endpoint.

### Success `200`
```json
{"status":"ok"}
```

## POST `/api/orders`

Creates an order without taking online payment.

### Request headers
| Header | Required | Rule |
|---|---:|---|
| `Content-Type: application/json` | yes | JSON body |
| `Idempotency-Key` | yes | UUID; reused unchanged for retries in the same checkout attempt |

### Request body
```json
{
  "customer": {
    "name": "Asha Example",
    "email": "asha@example.com",
    "phone": "+91 90000 00000",
    "addressLine1": "1 Example Road",
    "addressLine2": "",
    "city": "Bengaluru",
    "state": "Karnataka",
    "postalCode": "560001",
    "country": "India"
  },
  "note": "Delivery note",
  "items": [{"productId": 2, "quantity": 1}],
  "website": ""
}
```

Validation rules are defined in [data-model.md](../data-model.md). Client-supplied prices, totals, currency, or status are not part of the contract and must not affect persistence.

### Created success `201`
```json
{
  "orderNumber": "EM-20261206-7KQ4M",
  "lookupToken": "returned-on-create-only",
  "status": "placed",
  "currency": "INR",
  "items": [
    {"productId": 2, "name": "Online UPS 600VA", "unitPricePaise": 189900, "quantity": 1, "lineTotalPaise": 189900}
  ],
  "subtotalPaise": 189900,
  "shippingPaise": 0,
  "taxPaise": 0,
  "totalPaise": 189900,
  "createdAt": "2026-12-06T12:00:00.000Z"
}
```

### Idempotent repeat success `200`
Same response body as creation when the `Idempotency-Key` and canonical request body repeat. `lookupToken` is not returned again.

### Validation error `400`
```json
{
  "error": "validation_error",
  "fields": {"customer.email": "Enter a valid email address"}
}
```

### Idempotency conflict `409`
```json
{"error":"idempotency_conflict"}
```

### Unknown product `422`
```json
{"error":"unknown_product","productId":999}
```

### Rate limited `429`
No implementation-sensitive body is required.

### Server error `500`
```json
{"error":"server_error"}
```

### Honeypot behavior
If `website` is non-empty, the endpoint returns a fake-looking `201` success response but stores no order.

## GET `/api/orders/:orderNumber`

Re-reads an order without customer accounts.

### Request headers
| Header | Required | Rule |
|---|---:|---|
| `X-Order-Token` | yes | Raw lookup token returned once at creation |

### Success `200`
Same order representation as creation except `lookupToken` is omitted.

### Unknown order or wrong token `404`
The response is intentionally identical for an unknown order number and an incorrect token.

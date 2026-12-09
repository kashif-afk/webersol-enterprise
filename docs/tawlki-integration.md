# Webersol → Tawlki: account provisioning API

Webersol sells marketing packages. Customers who choose a package or option that includes Tawlki
get a **Tawlki Pro** account at no extra charge. When that happens, the Webersol backend sends one
HTTPS request to Tawlki so the customer's account is created (or upgraded) and they can log in.

This document describes the request Webersol sends and what Tawlki needs to build to receive it.

## 1. Endpoint Tawlki must provide

```
POST https://<tawlki-host>/<path-of-your-choice>      e.g. /partner/v1/accounts
```

Webersol will be given the full URL and an API key. Both are stored as server-side secrets
(`TAWLKI_API_URL`, `TAWLKI_API_KEY`) and are never exposed to browsers.

## 2. Request from Webersol

Headers:

| Header | Value |
|---|---|
| `Content-Type` | `application/json` |
| `Authorization` | `Bearer <API key issued by Tawlki to Webersol>` |
| `Idempotency-Key` | `webersol-handoff-<id>`, unique per customer request, identical on every retry |

Body (JSON):

```json
{
  "externalRef": "webersol-handoff-42",
  "source": "custom_request",
  "email": "customer@example.com",
  "fullName": "Jane Customer",
  "company": "Jane Ltd",
  "phone": "+92 300 1234567",
  "plan": "pro"
}
```

| Field | Type | Notes |
|---|---|---|
| `externalRef` | string | Webersol's reference. Same value as the Idempotency-Key. Store it on the Tawlki account. |
| `source` | string | `custom_request` (visitor asked for Tawlki in the custom-package form) or `subscription` (customer paid for a package that includes Tawlki). |
| `email` | string | Customer's email. This is the **account identifier**. Always lower-case. |
| `fullName` | string | Customer's name. |
| `company` | string or null | Optional. |
| `phone` | string or null | Optional. |
| `plan` | string | Always `"pro"` today. |

**This is all the personal data Webersol shares.** No payment details, card data, addresses or
Instagram credentials are ever sent. The customer gives explicit consent for this sharing on the
Webersol form before it is sent.

## 3. What Tawlki should do when it receives the request

1. Check the API key. Reject with `401` if invalid.
2. Validate the body. Reject with `400` if `email` or `fullName` is missing or invalid.
3. **Idempotency:** if this `Idempotency-Key` (or `externalRef`) was already processed, return the
   original result with `200`. Never create a second account.
4. **Find or create** the account by `email`:
   - No account: create one on the **Pro** plan.
   - Account exists (free or pro): upgrade or keep it on **Pro**. Do not create a duplicate and do not
     overwrite the customer's existing data.
5. Send the customer an email so they can log in (invite or magic link, or set-password link).
   The customer connects their own Instagram account inside Tawlki; Webersol cannot do that for them.
6. Respond quickly, within 10 seconds. Webersol times out after 10 seconds and retries.

## 4. Response Tawlki should return

Success (`200` or `201`):

```json
{ "accountId": "tw_123456", "status": "created" }
```

`accountId` is stored by Webersol for support. `status` can be `created`, `upgraded` or `existing`.
Any other body is accepted, but a 2xx status is required.

Errors:

| Status | Meaning |
|---|---|
| `400` | Invalid body |
| `401` | Bad or missing API key |
| `409` | Conflict (describe in the body) |
| `429` / `5xx` | Temporary; Webersol retries |

Webersol treats **any non-2xx** as failure and retries up to 5 times, waiting 2, 4, 8 and 16 minutes
between attempts, always with the same `Idempotency-Key`. After that it stops and flags the request
for a person to look at.

## 5. Test environment

Please provide a **sandbox URL and a test API key** so Webersol can test end to end without creating
real accounts or sending real emails.

## 6. Planned second endpoint (not built yet)

When a customer cancels or stops paying, Webersol will need to downgrade or suspend their Tawlki
account. Proposed:

```
POST /<path>/suspend
{ "email": "customer@example.com", "externalRef": "webersol-sub-77", "action": "downgrade_to_free" }
```

with the same authentication and idempotency rules. Tell Webersol if Tawlki prefers a different
shape, for example `DELETE` or `PATCH` on the account.

## 7. What Tawlki must tell Webersol

- The endpoint URL (production and sandbox) and the API key.
- Confirmation that "Pro" is the right plan identifier, and what happens if a customer has no
  Instagram connected yet.
- Whether Tawlki can set custom reply limits for Webersol customers (today's public Pro plan is
  3,000 replies and 3,000 comment DMs a month).
- Whether WhatsApp is supported. Webersol's Pro package currently mentions WhatsApp Business.

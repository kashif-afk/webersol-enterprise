# Webersol → Tawlki partner API

Webersol includes a **Tawlki Pro** account in every package. When a Webersol client's payment is confirmed,
their details become available on this API. Tawlki calls it, creates or upgrades the client's Tawlki Pro account,
and then tells Webersol it is done.

Only clients who should get Tawlki are listed, with only the details needed to set up their account.
Nothing else is shared: no prices, payments, bank details or other leads. Every client agreed to share these
details with Tawlki.

## Access

| | |
|---|---|
| Base URL | `https://api.webersol.com/tawlki/v1` |
| Auth header | `Authorization: Bearer <API key from Webersol>` |
| Format | JSON, UTF-8 |
| Rate limit | 60 requests a minute |

Webersol sends the API key privately. Keep it on your server only.

## 1. List clients waiting for a Tawlki account

```
GET /tawlki/v1/clients            (same as ?status=pending)
GET /tawlki/v1/clients?status=done
GET /tawlki/v1/clients?status=all&limit=100
```

Example:

```bash
curl -H "Authorization: Bearer $WEBERSOL_KEY" https://api.webersol.com/tawlki/v1/clients
```

Response (sample data):

```json
{
  "ok": true,
  "count": 1,
  "clients": [
    {
      "ref": "dash-payment-901",
      "fullName": "Sara Khan",
      "email": "sara@example.com",
      "phone": "+92 300 0000000",
      "company": "Sara Boutique",
      "plan": "pro",
      "status": "pending",
      "tawlkiAccountId": null,
      "requestedAt": "2026-12-11T10:35:49.000Z",
      "completedAt": null
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| `ref` | string | Webersol's unique reference for this request. Use it as your idempotency key and store it on the account. |
| `fullName` | string | Client's name. |
| `email` | string | Lower-case. Use it to find or create the Tawlki account. |
| `phone` | string or null | Optional. |
| `company` | string or null | Business name, optional. |
| `plan` | string | Always `pro` for now. |
| `status` | string | `pending` (to set up) or `done` (you confirmed it). |
| `tawlkiAccountId` | string or null | The id you sent back when confirming. |
| `requestedAt` | ISO time (UTC) | When the payment was confirmed. |
| `completedAt` | ISO time or null | When you confirmed it. |

## 2. Get one client

```
GET /tawlki/v1/clients/{ref}
```

Returns `{ "ok": true, "client": { ...same fields... } }`, or `404` if the ref doesn't exist.

## 3. Confirm the account is set up

```
POST /tawlki/v1/clients/{ref}/done
Content-Type: application/json

{ "tawlkiAccountId": "tw_000123" }
```

```bash
curl -X POST -H "Authorization: Bearer $WEBERSOL_KEY" -H "Content-Type: application/json" \
  -d '{"tawlkiAccountId":"tw_000123"}' \
  https://api.webersol.com/tawlki/v1/clients/dash-payment-901/done
```

Returns the client with `"status": "done"`. Calling it again is safe and returns the same result.
After this the client drops off the `pending` list.

## Suggested flow for Tawlki

1. Every 5 to 15 minutes, call `GET /clients`.
2. For each client: find the Tawlki account by `email`, or create it. Put it on **Pro** (no duplicates), and send the
   client your usual invite or login email. The client connects their own Facebook/Instagram inside Tawlki.
3. Call `POST /clients/{ref}/done` with your account id.

## Errors

| Status | Meaning |
|---|---|
| `401` | Missing or wrong API key |
| `404` | Unknown `ref` (or the API is not switched on yet) |
| `429` | Too many requests, try again in a minute |
| `500` | Problem on Webersol's side, try again later |

## Questions for Tawlki

- Is `pro` the right plan name on your side?
- Billing: Webersol pays Tawlki $15 a month per client on Pro. How do you want to invoice it (monthly list of active accounts)?
- When a client cancels, how should Webersol tell you to downgrade them? We can add `GET /clients?status=cancelled` the same way.

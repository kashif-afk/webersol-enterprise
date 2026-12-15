# Webersol website (webersol.com)

The public Webersol site, plus its small backend API. The pricing page is https://webersol.com/packages/.

## Parts

| Folder | What it is | Runs where |
|---|---|---|
| `app/`, `components/`, `lib/` | Next.js 16 site, built as static HTML (`output: 'export'`) | cPanel, `public_html/webersol.com` |
| `api/` | Node/Express API: `POST /custom-request` (bundle + custom-package forms), Tawlki handoff queue | cPanel "Setup Node.js App" (api.webersol.com) |
| `db/` | MySQL schema and migrations for the cPanel database `webrsoln_n8n` | cPanel MySQL |
| `docs/` | `tawlki-integration.md` (spec for the Tawlki developer), `PLAN-2026-12.md` (current plan) | |

Packages, prices and offer dates all live in `lib/packages.ts`. Custom-form item ids must match `api/customRequest.js` `ALLOWED_ITEMS`.

WeberPilot: the product page is plain HTML in `public/weberpilot/index.html` (webersol.com/weberpilot/). Its plans and prices live in `lib/weberpilot.json`, together with the section on the Packages page; `npm run build` copies them to `public/weberpilot/prices.js`.
Payments: `paddle/README.md`. Until `public/weberpilot/paddle-config.js` exists, the order form sends requests by WhatsApp or email.

## Run locally

```powershell
npm install
npm run dev          # site on http://localhost:3000
npm run build        # writes the static site to out/
```

API (needs `api/.env`, copy from `api/.env.example`, never commit it):

```powershell
cd api
npm install
npm run dev          # http://localhost:3001, GET /health
```

## Deploy

Push to `main` on GitHub (`kashif-afk/webersol-enterprise`) and deploy from cPanel Git; `.cpanel.yml` copies `out/` into `public_html/webersol.com/`. The API is uploaded separately (cPanel Node.js app, env vars set in cPanel).

## How it connects to the rest of Webersol

- **Dashboard** (`D:\webersol gpu\dashboard`, port 8900) and **BD workflows** (n8n on the GPU PC) use the `bd-db` Postgres in Docker. Payments are confirmed there by Kashif (`dash.payment_claims`).
- **Tawlki**: when a client's plan includes Tawlki, the API queues their details in `tawlki_handoffs` and sends them to Tawlki's API (empty until Tawlki gives us a URL and key). See `docs/tawlki-integration.md`.
- Plan to link payment confirmation to Tawlki and merge the databases: `docs/PLAN-2026-12.md`.

## Rules

- Never run anything against the production database, send real emails, or touch payments without Kashif's explicit go. Back up before any DB change.
- Secrets stay in `.env` files and cPanel env vars only.

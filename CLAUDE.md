@AGENTS.md

# Webersol website: notes for Claude

Read `README.md` for structure, run and deploy steps, and `docs/PLAN-2026-12.md` for the current plan.

- Owner: Kashif. He often works from his phone, so keep status updates short.
- Static export site: no server code in `app/`. Anything dynamic goes in `api/` (Express + mysql2).
- Prices and offers: `lib/packages.ts` only. The AI tool is spelled **Tawlki**.
- Never touch the production cPanel database, send real emails, or create real Tawlki accounts without Kashif's explicit say-so. Back up (`mysqldump`) before any schema change; test on a copy.
- Don't commit `.env`, `api/.env` or `out/`.

'use strict';
const pool = require('./db');
const { sendRequestNotification } = require('./mailer');

// Items a visitor can pick on the "customised package" form. Keep in sync with the site
// (lib/packages.ts -> customRequestItems).
const ALLOWED_ITEMS = new Set([
  'social-campaigns',
  'designed-posts',
  'short-videos',
  'tawlki-automation',
  'meta-ads-management',
  'google-ads-ppc',
  'website-development',
  'seo',
  'landing-pages',
  'analytics-reporting',
  'mobile-app',
  'email-marketing',
  'other',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Very small in-memory rate limit: 5 submissions per IP per hour.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (recent.length >= 5) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

async function handleCustomRequest(req, res) {
  const b = req.body || {};

  // Honeypot: real users never fill this hidden field.
  if (clean(b.website_confirm, 100)) return res.status(200).json({ ok: true });

  if (limited(req.ip)) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });

  const fullName = clean(b.fullName, 255);
  const email = clean(b.email, 255).toLowerCase();
  const phone = clean(b.phone, 64) || null;
  const company = clean(b.company, 255) || null;
  // 'bundle' = the visitor built a bundle from the plan cards. That is a lead, not a payment, so no Tawlki account is created yet.
  const isBundle = b.kind === 'bundle';
  let details = clean(b.details, 3900) || null;
  if (isBundle) details = `[BUNDLE REQUEST]\n${details || ''}`.trim();
  const months = [1, 3, 6].includes(Number(b.billingMonths)) ? Number(b.billingMonths) : null;
  const items = Array.isArray(b.items) ? [...new Set(b.items.filter((i) => ALLOWED_ITEMS.has(i)))] : [];

  if (!fullName) return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  if (!items.length && !details) return res.status(400).json({ ok: false, error: 'Pick at least one item or describe what you need.' });

  // Tawlki is a separate product: we only share the visitor's details with it if they agree.
  const wantsTawlki = items.includes('tawlki-automation');
  if (wantsTawlki && b.tawlkiConsent !== true) {
    return res.status(400).json({ ok: false, error: 'Please tick the box to let us share your details with Tawlki.' });
  }

  if (wantsTawlki) details = `${details || ''}\n[Consent given to share details with Tawlki]`.trim();

  const [saved] = await pool.execute(
    `INSERT INTO custom_requests (full_name, email, phone, company, selected_items, details, preferred_billing_months)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [fullName, email, phone, company, JSON.stringify(items), details, months],
  );

  // Tawlki is only set up after the payment is confirmed (dashboard -> POST /internal/tawlki-handoff),
  // not when the form is sent. The consent note above travels with the request to the dashboard.

  // Tell us about it by email. Fire and forget: the request is already saved, so a mail problem must not fail it.
  sendRequestNotification({ id: saved.insertId, isBundle, fullName, email, phone, company, months, items, details })
    .catch((err) => console.error('Request notification email failed:', err.code || '', err.message));

  res.status(201).json({ ok: true });
}

module.exports = { handleCustomRequest };

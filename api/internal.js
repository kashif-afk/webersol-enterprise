'use strict';
// Server-to-server endpoints for the Webersol dashboard (the main database lives on the PC in Postgres).
// The dashboard pulls new website requests from here and asks for Tawlki handoffs after a payment is confirmed.
// Every call needs the X-Internal-Key header (INTERNAL_API_KEY). Without that env var these endpoints are off.
const crypto = require('crypto');
const express = require('express');
const pool = require('./db');
const { createHandoff, sendHandoff, getHandoffs, configured } = require('./tawlki');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Express 4 does not catch async errors: log them and answer 500 without details.
const wrap = (fn) => (req, res) => fn(req, res).catch((err) => {
  console.error('internal API error:', err.message);
  res.status(500).json({ ok: false, error: 'Internal error' });
});
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function sameKey(given, expected) {
  const a = crypto.createHash('sha256').update(String(given)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

router.use((req, res, next) => {
  const key = process.env.INTERNAL_API_KEY;
  if (!key || key.length < 32) return res.status(404).json({ ok: false, error: 'Not found' });
  if (!sameKey(req.get('x-internal-key') || '', key)) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  next();
});

// New website form submissions after a given id (the dashboard remembers the last id it copied).
router.get('/custom-requests', wrap(async (req, res) => {
  const after = Math.max(0, Number.parseInt(req.query.after, 10) || 0);
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
  const [rows] = await pool.query(
    `SELECT id, full_name, email, phone, company, selected_items, details, preferred_billing_months, status, created_at
     FROM custom_requests WHERE id > ? ORDER BY id LIMIT ?`,
    [after, limit],
  );
  res.json({ ok: true, rows });
}));

// Queue (and try to send) a Tawlki handoff. Idempotent on externalRef.
router.post('/tawlki-handoff', wrap(async (req, res) => {
  const b = req.body || {};
  const externalRef = clean(b.externalRef, 128);
  const email = clean(b.email, 255).toLowerCase();
  const fullName = clean(b.fullName, 255);
  if (!/^[a-z0-9-]{6,128}$/.test(externalRef)) return res.status(400).json({ ok: false, error: 'externalRef is required' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: 'A valid email is required' });
  if (!fullName) return res.status(400).json({ ok: false, error: 'fullName is required' });
  if (b.consent !== true) return res.status(400).json({ ok: false, error: 'Client consent to share details with Tawlki is required' });

  const id = await createHandoff({
    source: 'dashboard_payment',
    externalRef,
    email,
    fullName,
    company: clean(b.company, 255) || null,
    phone: clean(b.phone, 64) || null,
    plan: clean(b.plan, 64) || 'pro',
  });
  await sendHandoff(id); // never throws; the outcome is on the row and retried on the timer
  const [row] = await getHandoffs([id]);
  res.status(201).json({ ok: true, handoff: row, tawlkiConfigured: configured() });
}));

// Status of handoffs the dashboard is tracking: ?ids=1,2,3
router.get('/tawlki-handoffs', wrap(async (req, res) => {
  const ids = String(req.query.ids || '').split(',').map((s) => Number.parseInt(s, 10)).filter((n) => n > 0).slice(0, 100);
  res.json({ ok: true, rows: await getHandoffs(ids), tawlkiConfigured: configured() });
}));

module.exports = router;

'use strict';
// Tawlki partner API: Tawlki calls Webersol to collect the clients who should get a Tawlki account.
// Only clients whose payment Kashif confirmed for a package that includes Tawlki appear here, and only the
// fields Tawlki needs (name, email, phone, company, plan). No prices, payments, leads or anything else.
// Auth: Authorization: Bearer <TAWLKI_PULL_KEY>. Without that env var (32+ chars) the API is off (404).
const crypto = require('crypto');
const express = require('express');
const pool = require('./db');

const router = express.Router();
const wrap = (fn) => (req, res) => fn(req, res).catch((err) => {
  console.error('tawlki partner API error:', err.message);
  res.status(500).json({ ok: false, error: 'Internal error' });
});
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Small per-IP limit: 60 calls a minute is plenty for polling.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 60;
}

router.use((req, res, next) => {
  const key = process.env.TAWLKI_PULL_KEY;
  if (!key || key.length < 32) return res.status(404).json({ ok: false, error: 'Not found' });
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: 'Too many requests' });
  const given = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(key).digest();
  if (!crypto.timingSafeEqual(a, b)) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  next();
});

const shape = (h) => ({
  ref: h.external_ref || `webersol-handoff-${h.id}`,
  fullName: h.full_name,
  email: h.email,
  phone: h.phone,
  company: h.company,
  plan: h.tawlki_plan,
  status: h.status === 'sent' ? 'done' : 'pending',
  tawlkiAccountId: h.tawlki_account_id,
  requestedAt: h.created_at,
  completedAt: h.sent_at,
});

// GET /tawlki/v1/clients?status=pending|done|all&limit=50
router.get('/clients', wrap(async (req, res) => {
  const status = ['pending', 'done', 'all'].includes(req.query.status) ? req.query.status : 'pending';
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const where = status === 'pending' ? "status IN ('pending','failed')" : status === 'done' ? "status = 'sent'" : '1=1';
  const [rows] = await pool.query(
    `SELECT id, external_ref, full_name, email, phone, company, tawlki_plan, status, tawlki_account_id, created_at, sent_at
     FROM tawlki_handoffs WHERE source = 'dashboard_payment' AND ${where} ORDER BY id LIMIT ?`,
    [limit],
  );
  res.json({ ok: true, count: rows.length, clients: rows.map(shape) });
}));

// GET /tawlki/v1/clients/:ref
router.get('/clients/:ref', wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, external_ref, full_name, email, phone, company, tawlki_plan, status, tawlki_account_id, created_at, sent_at
     FROM tawlki_handoffs WHERE source = 'dashboard_payment' AND external_ref = ?`,
    [clean(req.params.ref, 128)],
  );
  if (!rows[0]) return res.status(404).json({ ok: false, error: 'Not found' });
  res.json({ ok: true, client: shape(rows[0]) });
}));

// POST /tawlki/v1/clients/:ref/done  { "tawlkiAccountId": "tw_123" }  -> Tawlki confirms the account is set up
router.post('/clients/:ref/done', wrap(async (req, res) => {
  const ref = clean(req.params.ref, 128);
  const accountId = clean((req.body || {}).tawlkiAccountId, 128) || null;
  const [r] = await pool.execute(
    `UPDATE tawlki_handoffs SET status = 'sent', sent_at = COALESCE(sent_at, NOW()), last_error = NULL,
       tawlki_account_id = COALESCE(?, tawlki_account_id), response = 'confirmed by Tawlki via partner API'
     WHERE source = 'dashboard_payment' AND external_ref = ?`,
    [accountId, ref],
  );
  if (!r.affectedRows) return res.status(404).json({ ok: false, error: 'Not found' });
  const [rows] = await pool.query(
    `SELECT id, external_ref, full_name, email, phone, company, tawlki_plan, status, tawlki_account_id, created_at, sent_at
     FROM tawlki_handoffs WHERE external_ref = ?`, [ref],
  );
  res.json({ ok: true, client: shape(rows[0]) });
}));

module.exports = router;

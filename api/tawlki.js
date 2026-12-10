'use strict';
const pool = require('./db');

const MAX_ATTEMPTS = 5;
const TIMEOUT_MS = 10_000;

// Tawlki is included in every package (Kashif, 11 Dec 2026); $15/month of each package goes to Tawlki.
const TAWLKI_PACKAGES = new Set(['starter', 'growth', 'pro', 'search']);

const configured = () => Boolean(process.env.TAWLKI_API_URL && process.env.TAWLKI_API_KEY);

/** Queue a handoff. Safe to call twice for the same request/subscription (unique keys). */
async function createHandoff({ source, customRequestId = null, subscriptionId = null, externalRef = null, email, fullName, company = null, phone = null, plan = 'pro' }) {
  const [r] = await pool.execute(
    `INSERT INTO tawlki_handoffs (source, custom_request_id, subscription_id, external_ref, email, full_name, company, phone, tawlki_plan)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [source, customRequestId, subscriptionId, externalRef, email, fullName, company, phone, plan],
  );
  return r.insertId;
}

/** Try to deliver one handoff to Tawlki. Never throws; outcome is recorded on the row. */
async function sendHandoff(id) {
  const [rows] = await pool.execute('SELECT * FROM tawlki_handoffs WHERE id = ?', [id]);
  const h = rows[0];
  if (!h || h.status === 'sent' || h.attempts >= MAX_ATTEMPTS) return;

  // Tawlki API not set up yet: leave it queued (no attempt burned) so it goes out later.
  if (!configured()) return;

  const ref = h.external_ref || `webersol-handoff-${h.id}`;
  try {
    const res = await fetch(process.env.TAWLKI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.TAWLKI_API_KEY}`,
        'Idempotency-Key': ref, // same ref => Tawlki must not create a duplicate
      },
      body: JSON.stringify({
        externalRef: ref,
        source: h.source,
        email: h.email,
        fullName: h.full_name,
        company: h.company,
        phone: h.phone,
        plan: h.tawlki_plan,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`Tawlki replied ${res.status}: ${text.slice(0, 300)}`);
    let accountId = null;
    try { accountId = JSON.parse(text).accountId ?? null; } catch { /* response body is optional */ }
    await pool.execute(
      `UPDATE tawlki_handoffs SET status='sent', attempts=attempts+1, sent_at=NOW(), last_error=NULL,
         tawlki_account_id=?, response=? WHERE id=?`,
      [accountId, text.slice(0, 2000), id],
    );
  } catch (err) {
    // Exponential backoff: 2, 4, 8, 16 minutes...
    const delayMin = 2 ** (h.attempts + 1);
    await pool.execute(
      `UPDATE tawlki_handoffs SET status='failed', attempts=attempts+1, last_error=?,
         next_attempt_at=DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE id=?`,
      [String(err.message).slice(0, 1000), delayMin, id],
    );
    console.error(`Tawlki handoff ${id} failed:`, err.message);
  }
}

/** Retry anything pending/failed that is due. Called on a timer. */
async function retryDue() {
  const [rows] = await pool.query(
    `SELECT id FROM tawlki_handoffs
     WHERE status IN ('pending','failed') AND attempts < ? AND (next_attempt_at IS NULL OR next_attempt_at <= NOW())
     ORDER BY id LIMIT 20`,
    [MAX_ATTEMPTS],
  );
  for (const { id } of rows) await sendHandoff(id);
}

/** Status of handoffs, for the dashboard. Never returns Tawlki's raw response. */
async function getHandoffs(ids) {
  if (!ids.length) return [];
  const [rows] = await pool.query(
    `SELECT id, external_ref, status, attempts, last_error, tawlki_account_id, created_at, sent_at
     FROM tawlki_handoffs WHERE id IN (?)`,
    [ids],
  );
  return rows;
}

module.exports = { TAWLKI_PACKAGES, createHandoff, sendHandoff, retryDue, getHandoffs, configured };

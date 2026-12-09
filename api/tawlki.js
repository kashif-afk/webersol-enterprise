'use strict';
const pool = require('./db');

const MAX_ATTEMPTS = 5;
const TIMEOUT_MS = 10_000;

// Packages that include Tawlki (see lib/packages.ts). Search & Website does not.
const TAWLKI_PACKAGES = new Set(['starter', 'growth', 'pro']);

const configured = () => Boolean(process.env.TAWLKI_API_URL && process.env.TAWLKI_API_KEY);

/** Queue a handoff. Safe to call twice for the same request/subscription (unique keys). */
async function createHandoff({ source, customRequestId = null, subscriptionId = null, email, fullName, company = null, phone = null, plan = 'pro' }) {
  const [r] = await pool.execute(
    `INSERT INTO tawlki_handoffs (source, custom_request_id, subscription_id, email, full_name, company, phone, tawlki_plan)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [source, customRequestId, subscriptionId, email, fullName, company, phone, plan],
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

  try {
    const res = await fetch(process.env.TAWLKI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.TAWLKI_API_KEY}`,
        'Idempotency-Key': `webersol-handoff-${h.id}`, // same id => Tawlki must not create a duplicate
      },
      body: JSON.stringify({
        externalRef: `webersol-handoff-${h.id}`,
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

module.exports = { TAWLKI_PACKAGES, createHandoff, sendHandoff, retryDue };

'use strict';
const express = require('express');
const pool = require('./db');
const { handleCustomRequest } = require('./customRequest');
const { retryDue } = require('./tawlki');
const internal = require('./internal');
const tawlkiPull = require('./tawlkiPull');

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));

const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);

// CORS: only the Webersol site may call this API from a browser.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'up' });
  } catch (err) {
    // Log the reason server-side only (never returned to the client, never includes the password).
    console.error('Health check DB error:', err.code, err.message);
    console.error('DB env seen:', {
      DB_HOST: Boolean(process.env.DB_HOST),
      DB_NAME: Boolean(process.env.DB_NAME),
      DB_USER: Boolean(process.env.DB_USER),
      DB_USER_length: (process.env.DB_USER || '').length,
      DB_PASSWORD: Boolean(process.env.DB_PASSWORD),
      db_like_names: Object.keys(process.env).filter((k) => /db|database|mysql/i.test(k)),
    });
    res.status(500).json({ ok: false, db: 'down' });
  }
});

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
  });

app.post('/custom-request', wrap(handleCustomRequest));

// Dashboard-only endpoints (server to server, X-Internal-Key). See internal.js.
app.use('/internal', internal);

// Tawlki partner API: Tawlki pulls the clients who should get a Tawlki account (Bearer TAWLKI_PULL_KEY).
app.use('/tawlki/v1', tawlkiPull);

app.use((_req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

app.listen(process.env.PORT || 3001);

// Re-send Tawlki handoffs that failed or were queued before Tawlki's API was configured.
setInterval(() => retryDue().catch((e) => console.error(e)), 5 * 60 * 1000).unref();

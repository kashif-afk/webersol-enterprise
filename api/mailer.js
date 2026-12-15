'use strict';
const nodemailer = require('nodemailer');

// Notification email for new website requests. Configured only through environment variables.
// Option A (same as public/contact.php, no password): MAIL_TRANSPORT=sendmail  (uses the server's own mail system)
// Option B: SMTP_HOST, SMTP_PORT (default 465), SMTP_USER, SMTP_PASSWORD
//   MAIL_FROM  (default: noreply@webersol.com for sendmail, SMTP_USER for SMTP)
//   NOTIFY_TO  (default: info@webersol.com)
// If neither option is configured, nothing is sent and a warning is logged.
// A mail failure must never make the visitor's request fail: the request is already saved.

const oneLine = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();

let transport = null;
function getTransport() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (process.env.MAIL_TRANSPORT === 'sendmail') {
    if (!transport) transport = nodemailer.createTransport({ sendmail: true, newline: 'unix', path: process.env.SENDMAIL_PATH || '/usr/sbin/sendmail' });
    return transport;
  }
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) return null;
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transport;
}

/** Builds the email for a saved request (pure function, easy to test). */
function buildRequestEmail(r) {
  const kind = r.isBundle ? 'Bundle request' : 'Custom package request';
  const items = r.items && r.items.length ? r.items.join(', ') : '(none ticked)';
  const lines = [
    `${kind} from the website`,
    '',
    `Name:    ${oneLine(r.fullName)}`,
    `Email:   ${oneLine(r.email)}`,
    `Phone:   ${oneLine(r.phone) || '-'}`,
    `Company: ${oneLine(r.company) || '-'}`,
    `Billing: ${r.months ? `${r.months} month(s)` : 'not chosen'}`,
    `Ticked:  ${items}`,
    '',
    'Details:',
    r.details || '-',
    '',
    `Saved as request #${r.id}. Reply to this email to reach the customer.`,
  ];
  return {
    subject: `${kind}: ${oneLine(r.fullName)}`.slice(0, 200),
    text: lines.join('\n'),
  };
}

async function sendRequestNotification(r) {
  const t = getTransport();
  if (!t) {
    console.warn('Mail not configured (set MAIL_TRANSPORT=sendmail, or SMTP_HOST / SMTP_USER / SMTP_PASSWORD): notification skipped for request', r.id);
    return false;
  }
  const { subject, text } = buildRequestEmail(r);
  await t.sendMail({
    from: process.env.MAIL_FROM || (process.env.MAIL_TRANSPORT === 'sendmail' ? 'noreply@webersol.com' : process.env.SMTP_USER),
    to: process.env.NOTIFY_TO || 'info@webersol.com',
    replyTo: r.email, // already validated: no spaces or line breaks
    subject,
    text,
  });
  return true;
}

module.exports = { sendRequestNotification, buildRequestEmail };

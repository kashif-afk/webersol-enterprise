-- 2026-12-11: Tawlki handoffs requested by the Webersol dashboard when Kashif confirms a payment.
-- The dashboard (Postgres, the main database) calls POST /internal/tawlki-handoff; the row is queued here and
-- sent to Tawlki by the existing outbox in api/tawlki.js. Run ONCE (back up first: mysqldump).
ALTER TABLE tawlki_handoffs
  MODIFY source ENUM('custom_request','subscription','dashboard_payment') NOT NULL;
ALTER TABLE tawlki_handoffs
  ADD COLUMN external_ref VARCHAR(128) NULL AFTER subscription_id,
  ADD UNIQUE KEY uq_handoff_external (external_ref);

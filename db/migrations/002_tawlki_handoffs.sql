-- Outbox of "give this customer Tawlki access" requests. A row is written first, then sent to
-- Tawlki's API; failures are retried with backoff. Safe to re-run.
CREATE TABLE IF NOT EXISTS tawlki_handoffs (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  source            ENUM('custom_request','subscription') NOT NULL,
  custom_request_id BIGINT UNSIGNED NULL,
  subscription_id   BIGINT UNSIGNED NULL,
  email             VARCHAR(255) NOT NULL,
  full_name         VARCHAR(255) NOT NULL,
  company           VARCHAR(255) NULL,
  phone             VARCHAR(64)  NULL,
  tawlki_plan       VARCHAR(64)  NOT NULL DEFAULT 'pro',
  status            ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
  attempts          SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  next_attempt_at   DATETIME NULL,
  last_error        TEXT NULL,
  tawlki_account_id VARCHAR(128) NULL,
  response          TEXT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at           DATETIME NULL,
  UNIQUE KEY uq_handoff_custom (custom_request_id),
  UNIQUE KEY uq_handoff_sub (subscription_id),
  KEY ix_handoff_status (status, next_attempt_at),
  CONSTRAINT fk_handoff_custom FOREIGN KEY (custom_request_id) REFERENCES custom_requests(id),
  CONSTRAINT fk_handoff_sub    FOREIGN KEY (subscription_id)   REFERENCES subscriptions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

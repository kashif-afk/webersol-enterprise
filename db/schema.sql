-- Webersol payments & subscriptions schema (MySQL / MariaDB, InnoDB, utf8mb4).
-- Money is stored in cents (integers). Safe to re-run: every table uses IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS customers (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email            VARCHAR(255) NOT NULL,
  full_name        VARCHAR(255) NOT NULL,
  phone            VARCHAR(64)  NULL,
  company          VARCHAR(255) NULL,
  country          CHAR(2)      NULL,
  website_url      VARCHAR(512) NULL,
  paddle_customer_id VARCHAR(64) NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_customers_email (email),
  KEY ix_customers_paddle (paddle_customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row per checkout attempt. Price is always calculated on the server.
CREATE TABLE IF NOT EXISTS orders (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id      BIGINT UNSIGNED NOT NULL,
  package_ids      VARCHAR(255) NOT NULL,            -- e.g. "growth" or "growth,search"
  billing_months   TINYINT UNSIGNED NOT NULL,        -- 1, 3 or 6
  discount_pct     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  list_amount_cents  INT UNSIGNED NOT NULL,          -- before discount
  total_amount_cents INT UNSIGNED NOT NULL,          -- charged
  currency         CHAR(3) NOT NULL DEFAULT 'USD',
  includes_tawlki  TINYINT(1) NOT NULL DEFAULT 0,
  status           ENUM('pending','paid','failed','canceled') NOT NULL DEFAULT 'pending',
  paddle_transaction_id VARCHAR(64) NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY ix_orders_customer (customer_id),
  UNIQUE KEY uq_orders_paddle_txn (paddle_transaction_id),
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS subscriptions (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id      BIGINT UNSIGNED NOT NULL,
  order_id         BIGINT UNSIGNED NULL,
  paddle_subscription_id VARCHAR(64) NOT NULL,
  status           VARCHAR(32) NOT NULL,             -- Paddle status: active, past_due, paused, canceled, trialing
  billing_months   TINYINT UNSIGNED NOT NULL,
  current_period_start DATETIME NULL,
  current_period_end   DATETIME NULL,
  next_billed_at   DATETIME NULL,
  canceled_at      DATETIME NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_subscriptions_paddle (paddle_subscription_id),
  KEY ix_subscriptions_customer (customer_id),
  CONSTRAINT fk_subs_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
  CONSTRAINT fk_subs_order    FOREIGN KEY (order_id)    REFERENCES orders(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- "Request a customised package" submissions (picked items + free text).
CREATE TABLE IF NOT EXISTS custom_requests (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id      BIGINT UNSIGNED NULL,
  full_name        VARCHAR(255) NOT NULL,
  email            VARCHAR(255) NOT NULL,
  phone            VARCHAR(64)  NULL,
  company          VARCHAR(255) NULL,
  selected_items   TEXT NOT NULL,                    -- JSON array of picked items
  details          TEXT NULL,                        -- free-text requirements
  preferred_billing_months TINYINT UNSIGNED NULL,
  status           ENUM('new','contacted','quoted','paid','closed') NOT NULL DEFAULT 'new',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_custom_status (status),
  CONSTRAINT fk_custom_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Every Paddle webhook, kept for idempotency (event_id is unique) and debugging.
CREATE TABLE IF NOT EXISTS webhook_events (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id         VARCHAR(64) NOT NULL,
  event_type       VARCHAR(64) NOT NULL,
  payload          MEDIUMTEXT NOT NULL,
  processed_at     DATETIME NULL,
  error            TEXT NULL,
  received_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_webhook_event (event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tawlki access granted because of a subscription.
CREATE TABLE IF NOT EXISTS tawlki_access (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subscription_id  BIGINT UNSIGNED NOT NULL,
  customer_id      BIGINT UNSIGNED NOT NULL,
  tawlki_plan      VARCHAR(64) NOT NULL,             -- starter / growth / pro
  tawlki_account_id VARCHAR(128) NULL,
  status           ENUM('pending','active','failed','suspended','revoked') NOT NULL DEFAULT 'pending',
  attempts         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  last_error       TEXT NULL,
  granted_at       DATETIME NULL,
  revoked_at       DATETIME NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_tawlki_sub (subscription_id),
  KEY ix_tawlki_status (status),
  CONSTRAINT fk_tawlki_sub      FOREIGN KEY (subscription_id) REFERENCES subscriptions(id),
  CONSTRAINT fk_tawlki_customer FOREIGN KEY (customer_id)     REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

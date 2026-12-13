-- Wellness Cafe MySQL Schema
-- Note: The Next.js app creates these tables automatically on first request.
-- You can also run this file manually in Hostinger phpMyAdmin if preferred.

CREATE TABLE IF NOT EXISTS wc_content (
  id INT PRIMARY KEY,
  data LONGTEXT NOT NULL,
  updated_at VARCHAR(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wc_history (
  id VARCHAR(64) PRIMARY KEY,
  published_at VARCHAR(32) NOT NULL,
  note VARCHAR(255) NOT NULL DEFAULT '',
  kb DECIMAL(10,1) NOT NULL DEFAULT 0,
  data LONGTEXT NOT NULL,
  created_at BIGINT NOT NULL,
  INDEX idx_wc_history_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wc_orders (
  id VARCHAR(32) PRIMARY KEY,
  received VARCHAR(32) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'New',
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  need_date VARCHAR(20) NOT NULL,
  method VARCHAR(24) NOT NULL DEFAULT 'Pickup',
  where_text TEXT NOT NULL,
  items TEXT NOT NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  message VARCHAR(120) NOT NULL DEFAULT '',
  note TEXT NOT NULL,
  staff TEXT NOT NULL,
  updated VARCHAR(32) NOT NULL,
  created_at BIGINT NOT NULL,
  INDEX idx_wc_orders_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wc_messages (
  id VARCHAR(32) PRIMARY KEY,
  received VARCHAR(32) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'New',
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  email VARCHAR(160) NOT NULL DEFAULT '',
  topic VARCHAR(64) NOT NULL DEFAULT 'General',
  message TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  INDEX idx_wc_messages_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wc_media (
  id VARCHAR(160) PRIMARY KEY,
  mime VARCHAR(64) NOT NULL,
  data LONGBLOB NOT NULL,
  created_at BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

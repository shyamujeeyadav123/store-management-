-- ============================================================
-- Store Rating Platform - MySQL Schema (reference)
-- Sequelize creates these tables automatically via `sync`,
-- this file documents the canonical schema and constraints.
-- ============================================================

CREATE DATABASE IF NOT EXISTS store_rating
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE store_rating;

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(60) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  password    VARCHAR(255) NOT NULL,
  address     VARCHAR(400) NULL,
  role        ENUM('SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER')
              NOT NULL DEFAULT 'NORMAL_USER',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- stores
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stores (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  address     VARCHAR(400) NULL,
  owner_id    INT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_stores_email UNIQUE (email),
  CONSTRAINT uq_stores_owner UNIQUE (owner_id),
  CONSTRAINT fk_stores_owner FOREIGN KEY (owner_id)
    REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- ratings
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ratings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  store_id    INT NOT NULL,
  rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ratings_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_store FOREIGN KEY (store_id)
    REFERENCES stores (id) ON DELETE CASCADE,
  CONSTRAINT uq_user_store_rating UNIQUE (user_id, store_id)
) ENGINE=InnoDB;

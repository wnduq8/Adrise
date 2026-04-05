-- Migration: ema_users → adrise_users, ema_user_ad_accounts → adrise_user_ad_accounts
-- Phase 1: 인증 시스템 교체 (SaaS 전환)
-- 기존 데이터 없음 — 클린 스타트

-- 1. 기존 테이블 삭제
DROP TABLE IF EXISTS ema_user_ad_accounts;
DROP TABLE IF EXISTS ema_users;

-- 2. adrise_users 생성
CREATE TABLE adrise_users (
  user_id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  owner_id TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES adrise_users(user_id)
);

CREATE INDEX idx_au_owner ON adrise_users(owner_id);
CREATE INDEX idx_au_email ON adrise_users(email);

-- 3. adrise_user_ad_accounts 생성
CREATE TABLE adrise_user_ad_accounts (
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  permissions TEXT NOT NULL DEFAULT '["dashboard"]',
  granted_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, account_id),
  FOREIGN KEY (user_id) REFERENCES adrise_users(user_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

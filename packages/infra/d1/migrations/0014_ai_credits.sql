-- Migration: AI 크레딧 시스템
-- Phase 5a: 크레딧 잔액 + 충전/차감 이력 + 대화 기록

CREATE TABLE ai_credits (
  master_id TEXT PRIMARY KEY,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);

CREATE TABLE ai_credit_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  description TEXT,
  tokens_used INTEGER,
  model TEXT,
  conversation_id INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_act_master ON ai_credit_transactions(master_id);

CREATE TABLE ai_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  type TEXT NOT NULL,
  request_summary TEXT,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  cost_credits INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id),
  FOREIGN KEY (user_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_aconv_master ON ai_conversations(master_id);
CREATE INDEX idx_aconv_account ON ai_conversations(account_id);

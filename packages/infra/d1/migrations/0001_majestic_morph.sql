PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_meta_ad_accounts` (
	`account_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`currency` text DEFAULT 'KRW',
	`timezone_name` text DEFAULT 'Asia/Seoul',
	`account_status` integer,
	`amount_spent` real,
	`spend_cap` real,
	`is_active` integer DEFAULT false NOT NULL,
	`synced_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
INSERT INTO `__new_meta_ad_accounts`("account_id", "name", "currency", "timezone_name", "account_status", "amount_spent", "spend_cap", "is_active", "synced_at") SELECT "account_id", "name", "currency", "timezone_name", "account_status", "amount_spent", "spend_cap", "is_active", "synced_at" FROM `meta_ad_accounts`;--> statement-breakpoint
DROP TABLE `meta_ad_accounts`;--> statement-breakpoint
ALTER TABLE `__new_meta_ad_accounts` RENAME TO `meta_ad_accounts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;
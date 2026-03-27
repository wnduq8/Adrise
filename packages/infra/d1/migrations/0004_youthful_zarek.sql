CREATE TABLE `slack_config` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`account_id` text NOT NULL,
	`value` text NOT NULL,
	`iv` text,
	`created_at` text DEFAULT 'datetime(''now'')',
	`updated_at` text DEFAULT 'datetime(''now'')'
);
--> statement-breakpoint
CREATE INDEX `idx_sc_type_account` ON `slack_config` (`type`,`account_id`);
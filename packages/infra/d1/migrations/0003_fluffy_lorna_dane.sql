CREATE TABLE `alert_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`alert_type` text NOT NULL,
	`severity` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`metadata` text,
	`triggered_at` text NOT NULL,
	`read_at` text
);
--> statement-breakpoint
CREATE INDEX `idx_ah_account` ON `alert_history` (`account_id`,`triggered_at`);
CREATE TABLE `competitor_ad_favorites` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`ad_id` integer NOT NULL,
	`account_id` text NOT NULL,
	`memo` text,
	`saved_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE INDEX `idx_caf_user_account` ON `competitor_ad_favorites` (`user_id`,`account_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_caf_ad_user` ON `competitor_ad_favorites` (`ad_id`,`user_id`);
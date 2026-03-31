CREATE TABLE `competitor_brands` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`keyword` text NOT NULL,
	`page_id` text,
	`display_name` text NOT NULL,
	`country` text DEFAULT 'KR' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`max_results` integer DEFAULT 50 NOT NULL,
	`created_at` text DEFAULT (datetime('now')),
	`updated_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE INDEX `idx_cb_account` ON `competitor_brands` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_cb_active` ON `competitor_brands` (`account_id`,`is_active`);--> statement-breakpoint
CREATE TABLE `competitor_ads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`library_id` text NOT NULL,
	`brand_id` integer NOT NULL,
	`account_id` text NOT NULL,
	`brand_name` text NOT NULL,
	`brand_img` text,
	`body` text,
	`cta_link` text,
	`platforms` text,
	`images` text,
	`videos` text,
	`media_type` text,
	`ad_start_date` text,
	`is_active` integer DEFAULT true NOT NULL,
	`first_seen_at` text DEFAULT (datetime('now')),
	`last_seen_at` text DEFAULT (datetime('now')),
	`became_inactive_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `competitor_ads_library_id_unique` ON `competitor_ads` (`library_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_ca_library` ON `competitor_ads` (`library_id`);--> statement-breakpoint
CREATE INDEX `idx_ca_brand` ON `competitor_ads` (`brand_id`);--> statement-breakpoint
CREATE INDEX `idx_ca_account` ON `competitor_ads` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_ca_active` ON `competitor_ads` (`account_id`,`is_active`);--> statement-breakpoint
CREATE INDEX `idx_ca_start` ON `competitor_ads` (`account_id`,`ad_start_date`);
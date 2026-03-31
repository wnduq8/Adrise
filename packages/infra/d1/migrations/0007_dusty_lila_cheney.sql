PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_competitor_brands` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`keyword` text NOT NULL,
	`page_id` text,
	`display_name` text NOT NULL,
	`country` text DEFAULT 'KR' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`max_results` integer DEFAULT 200 NOT NULL,
	`sort_by` text DEFAULT 'relevancy_monthly_grouped' NOT NULL,
	`media_type` text DEFAULT 'all' NOT NULL,
	`active_status` text DEFAULT 'active' NOT NULL,
	`start_date_min` text,
	`start_date_max` text,
	`created_at` text DEFAULT (datetime('now')),
	`updated_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
INSERT INTO `__new_competitor_brands`("id", "account_id", "keyword", "page_id", "display_name", "country", "is_active", "max_results", "sort_by", "media_type", "active_status", "start_date_min", "start_date_max", "created_at", "updated_at") SELECT "id", "account_id", "keyword", "page_id", "display_name", "country", "is_active", "max_results", "sort_by", "media_type", "active_status", "start_date_min", "start_date_max", "created_at", "updated_at" FROM `competitor_brands`;--> statement-breakpoint
DROP TABLE `competitor_brands`;--> statement-breakpoint
ALTER TABLE `__new_competitor_brands` RENAME TO `competitor_brands`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `idx_cb_account` ON `competitor_brands` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_cb_active` ON `competitor_brands` (`account_id`,`is_active`);
CREATE TABLE `ema_users` (
	`user_id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`role` text DEFAULT 'viewer' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (datetime('now')),
	`updated_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ema_users_email_unique` ON `ema_users` (`email`);--> statement-breakpoint
CREATE TABLE `meta_ad_accounts` (
	`account_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`currency` text DEFAULT 'KRW',
	`timezone_name` text DEFAULT 'Asia/Seoul',
	`account_status` integer,
	`amount_spent` real,
	`spend_cap` real,
	`is_active` integer DEFAULT true NOT NULL,
	`synced_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE TABLE `ema_user_ad_accounts` (
	`user_id` text NOT NULL,
	`account_id` text NOT NULL,
	`permissions` text DEFAULT '["dashboard"]' NOT NULL,
	`granted_at` text DEFAULT (datetime('now')),
	PRIMARY KEY(`user_id`, `account_id`),
	FOREIGN KEY (`user_id`) REFERENCES `ema_users`(`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`campaign_id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`name` text NOT NULL,
	`status` text,
	`effective_status` text,
	`configured_status` text,
	`objective` text,
	`buying_type` text,
	`bid_strategy` text,
	`daily_budget` real,
	`lifetime_budget` real,
	`budget_remaining` real,
	`spend_cap` real,
	`special_ad_categories` text,
	`start_time` text,
	`stop_time` text,
	`created_time` text,
	`updated_time` text,
	`synced_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `adsets` (
	`adset_id` text PRIMARY KEY NOT NULL,
	`campaign_id` text NOT NULL,
	`account_id` text NOT NULL,
	`name` text NOT NULL,
	`status` text,
	`effective_status` text,
	`daily_budget` real,
	`lifetime_budget` real,
	`budget_remaining` real,
	`optimization_goal` text,
	`billing_event` text,
	`bid_strategy` text,
	`bid_amount` integer,
	`attribution_spec` text,
	`start_time` text,
	`end_time` text,
	`created_time` text,
	`updated_time` text,
	`synced_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`campaign_id`) REFERENCES `campaigns`(`campaign_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ads` (
	`ad_id` text PRIMARY KEY NOT NULL,
	`adset_id` text NOT NULL,
	`campaign_id` text NOT NULL,
	`account_id` text NOT NULL,
	`name` text NOT NULL,
	`status` text,
	`effective_status` text,
	`creative_id` text,
	`created_time` text,
	`updated_time` text,
	`synced_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`adset_id`) REFERENCES `adsets`(`adset_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`campaign_id`) REFERENCES `campaigns`(`campaign_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ad_creatives` (
	`creative_id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`name` text,
	`body` text,
	`title` text,
	`image_url` text,
	`image_hash` text,
	`thumbnail_url` text,
	`link_url` text,
	`call_to_action_type` text,
	`object_story_id` text,
	`effective_object_story_id` text,
	`actor_id` text,
	`asset_feed_spec` text,
	`object_story_spec` text,
	`synced_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `daily_insights` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`campaign_id` text,
	`adset_id` text,
	`ad_id` text,
	`date_start` text NOT NULL,
	`date_stop` text NOT NULL,
	`level` text NOT NULL,
	`impressions` integer DEFAULT 0,
	`reach` integer DEFAULT 0,
	`frequency` real DEFAULT 0,
	`clicks` integer DEFAULT 0,
	`inline_link_clicks` integer DEFAULT 0,
	`outbound_clicks` text,
	`spend` real DEFAULT 0,
	`cpc` real DEFAULT 0,
	`cpm` real DEFAULT 0,
	`cpp` real DEFAULT 0,
	`cost_per_inline_link_click` real DEFAULT 0,
	`cost_per_unique_click` real DEFAULT 0,
	`ctr` real DEFAULT 0,
	`inline_link_click_ctr` real DEFAULT 0,
	`actions` text,
	`action_values` text,
	`conversions` text,
	`conversion_values` text,
	`cost_per_action_type` text,
	`cost_per_unique_action_type` text,
	`purchase_roas` text,
	`website_purchase_roas` text,
	`video_play_actions` text,
	`video_p25_watched_actions` text,
	`video_p50_watched_actions` text,
	`video_p75_watched_actions` text,
	`video_p95_watched_actions` text,
	`video_p100_watched_actions` text,
	`video_avg_time_watched_actions` text,
	`cost_per_thruplay` text,
	`inline_post_engagement` integer DEFAULT 0,
	`cost_per_outbound_click` text,
	`results` text,
	`cost_per_result` text,
	`objective` text,
	`optimization_goal` text,
	`synced_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `di_account_campaign_adset_ad_date_level_uniq` ON `daily_insights` (`account_id`,`campaign_id`,`adset_id`,`ad_id`,`date_start`,`level`);--> statement-breakpoint
CREATE INDEX `idx_di_date` ON `daily_insights` (`date_start`);--> statement-breakpoint
CREATE INDEX `idx_di_account` ON `daily_insights` (`account_id`,`date_start`);--> statement-breakpoint
CREATE INDEX `idx_di_campaign` ON `daily_insights` (`campaign_id`,`date_start`);--> statement-breakpoint
CREATE INDEX `idx_di_level` ON `daily_insights` (`level`,`date_start`);--> statement-breakpoint
CREATE TABLE `daily_insights_breakdowns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`campaign_id` text,
	`adset_id` text,
	`ad_id` text,
	`date_start` text NOT NULL,
	`level` text NOT NULL,
	`breakdown_type` text NOT NULL,
	`age` text,
	`gender` text,
	`publisher_platform` text,
	`platform_position` text,
	`device_platform` text,
	`country` text,
	`impressions` integer DEFAULT 0,
	`reach` integer DEFAULT 0,
	`clicks` integer DEFAULT 0,
	`spend` real DEFAULT 0,
	`cpc` real DEFAULT 0,
	`cpm` real DEFAULT 0,
	`ctr` real DEFAULT 0,
	`actions` text,
	`action_values` text,
	`synced_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bd_composite_uniq` ON `daily_insights_breakdowns` (`account_id`,`campaign_id`,`adset_id`,`ad_id`,`date_start`,`level`,`breakdown_type`,`age`,`gender`,`publisher_platform`,`platform_position`,`device_platform`,`country`);--> statement-breakpoint
CREATE INDEX `idx_bd_date` ON `daily_insights_breakdowns` (`date_start`,`breakdown_type`);--> statement-breakpoint
CREATE INDEX `idx_bd_account` ON `daily_insights_breakdowns` (`account_id`,`date_start`);--> statement-breakpoint
CREATE TABLE `today_spend` (
	`account_id` text NOT NULL,
	`campaign_id` text NOT NULL,
	`campaign_name` text,
	`spend` real DEFAULT 0,
	`impressions` integer DEFAULT 0,
	`clicks` integer DEFAULT 0,
	`daily_budget` real,
	`budget_remaining` real,
	`spend_ratio` real,
	`synced_at` text DEFAULT (datetime('now')),
	PRIMARY KEY(`account_id`, `campaign_id`)
);
--> statement-breakpoint
CREATE TABLE `sync_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sync_type` text NOT NULL,
	`account_id` text,
	`status` text NOT NULL,
	`rows_synced` integer DEFAULT 0,
	`error_code` integer,
	`error_message` text,
	`started_at` text NOT NULL,
	`finished_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE INDEX `idx_sl_type` ON `sync_logs` (`sync_type`,`finished_at`);
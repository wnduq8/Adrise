CREATE TABLE `ad_videos` (
	`video_id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`title` text,
	`length` real,
	`source_url` text,
	`picture_url` text,
	`synced_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`account_id`) REFERENCES `meta_ad_accounts`(`account_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `ad_creatives` ADD `video_id` text;
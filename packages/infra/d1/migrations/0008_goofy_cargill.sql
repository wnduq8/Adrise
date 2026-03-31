ALTER TABLE `competitor_ads` ADD `r2_video_url` text;--> statement-breakpoint
ALTER TABLE `competitor_ads` ADD `r2_poster_url` text;--> statement-breakpoint
ALTER TABLE `competitor_brands` DROP COLUMN `sort_by`;--> statement-breakpoint
ALTER TABLE `competitor_brands` DROP COLUMN `media_type`;--> statement-breakpoint
ALTER TABLE `competitor_brands` DROP COLUMN `active_status`;--> statement-breakpoint
ALTER TABLE `competitor_brands` DROP COLUMN `start_date_min`;--> statement-breakpoint
ALTER TABLE `competitor_brands` DROP COLUMN `start_date_max`;
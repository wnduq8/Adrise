ALTER TABLE `competitor_ads` ADD `impression_rank` integer;--> statement-breakpoint
CREATE INDEX `idx_ca_impression_rank` ON `competitor_ads` (`brand_id`,`impression_rank`);
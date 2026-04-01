CREATE INDEX `idx_camp_account` ON `campaigns` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_adset_campaign` ON `adsets` (`campaign_id`);--> statement-breakpoint
CREATE INDEX `idx_ad_account` ON `ads` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_ad_campaign` ON `ads` (`campaign_id`);--> statement-breakpoint
CREATE INDEX `idx_ad_creative` ON `ads` (`creative_id`);--> statement-breakpoint
CREATE INDEX `idx_ac_video` ON `ad_creatives` (`video_id`);--> statement-breakpoint
CREATE INDEX `idx_ac_account` ON `ad_creatives` (`account_id`);--> statement-breakpoint
CREATE INDEX `idx_di_ad_level_date` ON `daily_insights` (`ad_id`,`level`,`date_start`);--> statement-breakpoint
CREATE INDEX `idx_ts_account` ON `today_spend` (`account_id`);
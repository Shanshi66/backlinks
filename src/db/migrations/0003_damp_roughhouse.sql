ALTER TABLE `backlinks` ADD `dofollow` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `backlinks` ADD `account` text DEFAULT 'optional' NOT NULL;
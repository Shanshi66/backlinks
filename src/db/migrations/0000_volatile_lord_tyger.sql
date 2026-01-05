CREATE TABLE `backlinks` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`title` text NOT NULL,
	`dr` integer,
	`category` text,
	`price` real,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `project_backlinks` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`backlink_id` text NOT NULL,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`submitted_at` text,
	`submitted_url` text,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`backlink_id`) REFERENCES `backlinks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`domain` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);

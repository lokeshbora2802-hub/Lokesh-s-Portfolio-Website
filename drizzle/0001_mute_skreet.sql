CREATE TABLE IF NOT EXISTS `portfolio_file_chunks` (
	`file_id` text NOT NULL,
	`idx` integer NOT NULL,
	`data_base64` text NOT NULL,
	PRIMARY KEY(`file_id`, `idx`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `portfolio_files` (
	`id` text PRIMARY KEY NOT NULL,
	`mime_type` text NOT NULL,
	`file_name` text NOT NULL,
	`size` integer NOT NULL,
	`chunk_count` integer NOT NULL,
	`updated_at` text NOT NULL
);

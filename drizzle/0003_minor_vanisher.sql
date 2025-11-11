CREATE TABLE `images` (
	`id` varchar(36) NOT NULL,
	`entity_type` enum('venue','court') NOT NULL,
	`entity_id` varchar(36) NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_path` varchar(512) NOT NULL,
	`mime_type` varchar(64) NOT NULL,
	`file_size` int NOT NULL,
	`display_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT current_timestamp,
	`updated_at` timestamp NOT NULL DEFAULT current_timestamp,
	CONSTRAINT `images_id` PRIMARY KEY(`id`)
);
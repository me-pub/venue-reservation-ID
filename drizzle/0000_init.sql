CREATE TABLE `courts` (
	`id` varchar(36) NOT NULL,
	`venue_id` varchar(36) NOT NULL,
	`sport_type_id` varchar(36) NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text,
	`hourly_rate` decimal(10,2),
	`operating_hours_start` time,
	`operating_hours_end` time,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT current_timestamp,
	`updated_at` timestamp NOT NULL DEFAULT current_timestamp,
	CONSTRAINT `courts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sport_types` (
	`id` varchar(36) NOT NULL,
	`name` varchar(64) NOT NULL,
	`description` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT current_timestamp,
	`updated_at` timestamp NOT NULL DEFAULT current_timestamp,
	CONSTRAINT `sport_types_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `venues` (
	`id` varchar(36) NOT NULL,
	`name` varchar(128) NOT NULL,
	`address` text NOT NULL,
	`description` text,
	`contact_phone` varchar(32),
	`contact_email` varchar(128),
	`default_operating_hours_start` time NOT NULL DEFAULT '06:00:00',
	`default_operating_hours_end` time NOT NULL DEFAULT '22:00:00',
	`default_hourly_rate` decimal(10,2) NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT current_timestamp,
	`updated_at` timestamp NOT NULL DEFAULT current_timestamp,
	CONSTRAINT `venues_id` PRIMARY KEY(`id`)
);

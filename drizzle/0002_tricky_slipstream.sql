CREATE TABLE `anumati_password_resets` (
	`id` char(36) NOT NULL,
	`user_id` char(36) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`used_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `anumati_password_resets_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_reset_token_unique` UNIQUE(`token_hash`)
);

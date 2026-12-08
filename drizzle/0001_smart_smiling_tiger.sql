CREATE TABLE `anumati_activity` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36),
	`title` varchar(220) NOT NULL,
	`detail` text NOT NULL,
	`type` varchar(40) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_activity_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_checks` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`revision_id` char(36) NOT NULL,
	`pack_version` varchar(30) NOT NULL,
	`ran_by` char(36) NOT NULL,
	`ran_at` timestamp NOT NULL DEFAULT (now()),
	`duration_ms` int NOT NULL DEFAULT 1,
	`summary_json` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_checks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_documents` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`name` varchar(220) NOT NULL,
	`type` varchar(80) NOT NULL,
	`status` varchar(30) NOT NULL DEFAULT 'missing',
	`required` int NOT NULL DEFAULT 1,
	`expires_at` timestamp,
	`file_key` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_findings` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`check_id` char(36) NOT NULL,
	`code` varchar(50) NOT NULL,
	`title` varchar(180) NOT NULL,
	`status` varchar(30) NOT NULL,
	`measured` varchar(80),
	`allowed` varchar(80),
	`unit` varchar(30),
	`difference` varchar(80),
	`clause` varchar(100),
	`explanation` text,
	`fix` text,
	`resolution` varchar(30) NOT NULL DEFAULT 'open',
	`note` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_findings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_memberships` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`user_id` char(36) NOT NULL,
	`role` varchar(30) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_memberships_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_membership_scope_unique` UNIQUE(`org_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_organizations` (
	`id` char(36) NOT NULL,
	`name` varchar(160) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`jurisdiction` varchar(120) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_organizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_organizations_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `anumati_projects` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`name` varchar(200) NOT NULL,
	`client_name` varchar(200) NOT NULL,
	`location` varchar(255) NOT NULL,
	`plot_area` int NOT NULL,
	`road_width` int NOT NULL DEFAULT 9000,
	`use` varchar(80) NOT NULL DEFAULT 'residential',
	`jurisdiction` varchar(120) NOT NULL,
	`status` varchar(30) NOT NULL DEFAULT 'draft',
	`lead` varchar(160) NOT NULL,
	`progress` int NOT NULL DEFAULT 0,
	`revision` int NOT NULL DEFAULT 1,
	`fail_count` int NOT NULL DEFAULT 0,
	`warning_count` int NOT NULL DEFAULT 0,
	`plan_json` text NOT NULL,
	`pack_version` varchar(30) NOT NULL DEFAULT '1.0',
	`deleted_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_reports` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`check_id` char(36) NOT NULL,
	`status` varchar(30) NOT NULL DEFAULT 'draft',
	`pdf_key` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_revisions` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`number` int NOT NULL,
	`note` varchar(255) NOT NULL,
	`sanctioned` int NOT NULL DEFAULT 0,
	`plan_json` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_revisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_rule_packs` (
	`id` char(36) NOT NULL,
	`jurisdiction` varchar(120) NOT NULL,
	`application_type` varchar(80) NOT NULL,
	`version` varchar(30) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'sample',
	`effective_from` timestamp NOT NULL,
	`disclaimer` text NOT NULL,
	`rules_json` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_rule_packs_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_rule_pack_scope_unique` UNIQUE(`jurisdiction`,`application_type`,`version`)
);
--> statement-breakpoint
CREATE TABLE `anumati_sessions` (
	`id` char(36) NOT NULL,
	`user_id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`ip` varchar(80),
	`user_agent` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_sessions_token_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `anumati_share_links` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`report_id` char(36) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`views` int NOT NULL DEFAULT 0,
	`revoked_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_share_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_share_token_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `anumati_submissions` (
	`id` char(36) NOT NULL,
	`org_id` char(36) NOT NULL,
	`project_id` char(36) NOT NULL,
	`revision_id` char(36) NOT NULL,
	`reference_no` varchar(80) NOT NULL,
	`submitted_at` timestamp NOT NULL DEFAULT (now()),
	`outcome` varchar(30) NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anumati_users` (
	`id` char(36) NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` varchar(160) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`platform_role` varchar(40) NOT NULL DEFAULT 'user',
	`failed_logins` int NOT NULL DEFAULT 0,
	`locked_until` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `anumati_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `anumati_users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `anumati_activity_org_idx` ON `anumati_activity` (`org_id`);--> statement-breakpoint
CREATE INDEX `anumati_activity_project_idx` ON `anumati_activity` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_checks_project_idx` ON `anumati_checks` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_checks_org_idx` ON `anumati_checks` (`org_id`);--> statement-breakpoint
CREATE INDEX `anumati_documents_project_idx` ON `anumati_documents` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_findings_check_idx` ON `anumati_findings` (`check_id`);--> statement-breakpoint
CREATE INDEX `anumati_findings_project_idx` ON `anumati_findings` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_memberships_user_idx` ON `anumati_memberships` (`user_id`);--> statement-breakpoint
CREATE INDEX `anumati_projects_org_idx` ON `anumati_projects` (`org_id`);--> statement-breakpoint
CREATE INDEX `anumati_projects_status_idx` ON `anumati_projects` (`status`);--> statement-breakpoint
CREATE INDEX `anumati_reports_project_idx` ON `anumati_reports` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_revisions_project_idx` ON `anumati_revisions` (`project_id`);--> statement-breakpoint
CREATE INDEX `anumati_sessions_user_idx` ON `anumati_sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `anumati_share_report_idx` ON `anumati_share_links` (`report_id`);--> statement-breakpoint
CREATE INDEX `anumati_submissions_project_idx` ON `anumati_submissions` (`project_id`);
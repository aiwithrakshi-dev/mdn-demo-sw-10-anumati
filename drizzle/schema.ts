import {
  char,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Starter OAuth user table. It is intentionally preserved for the template's
 * existing OAuth/tRPC surface; Anumati's password/session identity lives in
 * the additive anumati_* tables below.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const anumatiOrganizations = mysqlTable("anumati_organizations", {
  id: char("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  jurisdiction: varchar("jurisdiction", { length: 120 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const anumatiUsers = mysqlTable(
  "anumati_users",
  {
    id: char("id", { length: 36 }).primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    platformRole: varchar("platform_role", { length: 40 })
      .notNull()
      .default("user"),
    failedLogins: int("failed_logins").notNull().default(0),
    lockedUntil: timestamp("locked_until"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    emailIdx: uniqueIndex("anumati_users_email_unique").on(table.email),
  })
);

export const anumatiMemberships = mysqlTable(
  "anumati_memberships",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    userId: char("user_id", { length: 36 }).notNull(),
    role: varchar("role", { length: 30 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    scopeIdx: uniqueIndex("anumati_membership_scope_unique").on(
      table.orgId,
      table.userId
    ),
    userIdx: index("anumati_memberships_user_idx").on(table.userId),
  })
);

export const anumatiSessions = mysqlTable(
  "anumati_sessions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 }).notNull(),
    orgId: char("org_id", { length: 36 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    ip: varchar("ip", { length: 80 }),
    userAgent: varchar("user_agent", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    tokenIdx: uniqueIndex("anumati_sessions_token_unique").on(table.tokenHash),
    userIdx: index("anumati_sessions_user_idx").on(table.userId),
  })
);

export const anumatiRulePacks = mysqlTable(
  "anumati_rule_packs",
  {
    id: char("id", { length: 36 }).primaryKey(),
    jurisdiction: varchar("jurisdiction", { length: 120 }).notNull(),
    applicationType: varchar("application_type", { length: 80 }).notNull(),
    version: varchar("version", { length: 30 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("sample"),
    effectiveFrom: timestamp("effective_from").notNull(),
    disclaimer: text("disclaimer").notNull(),
    rulesJson: text("rules_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    packIdx: uniqueIndex("anumati_rule_pack_scope_unique").on(
      table.jurisdiction,
      table.applicationType,
      table.version
    ),
  })
);

export const anumatiProjects = mysqlTable(
  "anumati_projects",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    clientName: varchar("client_name", { length: 200 }).notNull(),
    location: varchar("location", { length: 255 }).notNull(),
    plotArea: int("plot_area").notNull(),
    roadWidth: int("road_width").notNull().default(9000),
    use: varchar("use", { length: 80 }).notNull().default("residential"),
    jurisdiction: varchar("jurisdiction", { length: 120 }).notNull(),
    status: varchar("status", { length: 30 }).notNull().default("draft"),
    lead: varchar("lead", { length: 160 }).notNull(),
    progress: int("progress").notNull().default(0),
    revision: int("revision").notNull().default(1),
    failCount: int("fail_count").notNull().default(0),
    warningCount: int("warning_count").notNull().default(0),
    planJson: text("plan_json").notNull(),
    packVersion: varchar("pack_version", { length: 30 })
      .notNull()
      .default("1.0"),
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    orgIdx: index("anumati_projects_org_idx").on(table.orgId),
    statusIdx: index("anumati_projects_status_idx").on(table.status),
  })
);

export const anumatiRevisions = mysqlTable(
  "anumati_revisions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    number: int("number").notNull(),
    note: varchar("note", { length: 255 }).notNull(),
    sanctioned: int("sanctioned").notNull().default(0),
    planJson: text("plan_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("anumati_revisions_project_idx").on(table.projectId),
  })
);

export const anumatiChecks = mysqlTable(
  "anumati_checks",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    revisionId: char("revision_id", { length: 36 }).notNull(),
    packVersion: varchar("pack_version", { length: 30 }).notNull(),
    ranBy: char("ran_by", { length: 36 }).notNull(),
    ranAt: timestamp("ran_at").defaultNow().notNull(),
    durationMs: int("duration_ms").notNull().default(1),
    summaryJson: text("summary_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("anumati_checks_project_idx").on(table.projectId),
    orgIdx: index("anumati_checks_org_idx").on(table.orgId),
  })
);

export const anumatiFindings = mysqlTable(
  "anumati_findings",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    checkId: char("check_id", { length: 36 }).notNull(),
    code: varchar("code", { length: 50 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    status: varchar("status", { length: 30 }).notNull(),
    measured: varchar("measured", { length: 80 }),
    allowed: varchar("allowed", { length: 80 }),
    unit: varchar("unit", { length: 30 }),
    difference: varchar("difference", { length: 80 }),
    clause: varchar("clause", { length: 100 }),
    explanation: text("explanation"),
    fix: text("fix"),
    resolution: varchar("resolution", { length: 30 }).notNull().default("open"),
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    checkIdx: index("anumati_findings_check_idx").on(table.checkId),
    projectIdx: index("anumati_findings_project_idx").on(table.projectId),
  })
);

export const anumatiDocuments = mysqlTable(
  "anumati_documents",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    name: varchar("name", { length: 220 }).notNull(),
    type: varchar("type", { length: 80 }).notNull(),
    status: varchar("status", { length: 30 }).notNull().default("missing"),
    required: int("required").notNull().default(1),
    expiresAt: timestamp("expires_at"),
    fileKey: varchar("file_key", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("anumati_documents_project_idx").on(table.projectId),
  })
);

export const anumatiReports = mysqlTable(
  "anumati_reports",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    checkId: char("check_id", { length: 36 }).notNull(),
    status: varchar("status", { length: 30 }).notNull().default("draft"),
    pdfKey: varchar("pdf_key", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("anumati_reports_project_idx").on(table.projectId),
  })
);

export const anumatiShareLinks = mysqlTable(
  "anumati_share_links",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    reportId: char("report_id", { length: 36 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    views: int("views").notNull().default(0),
    revokedAt: timestamp("revoked_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    tokenIdx: uniqueIndex("anumati_share_token_unique").on(table.tokenHash),
    reportIdx: index("anumati_share_report_idx").on(table.reportId),
  })
);

export const anumatiSubmissions = mysqlTable(
  "anumati_submissions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }).notNull(),
    revisionId: char("revision_id", { length: 36 }).notNull(),
    referenceNo: varchar("reference_no", { length: 80 }).notNull(),
    submittedAt: timestamp("submitted_at").defaultNow().notNull(),
    outcome: varchar("outcome", { length: 30 }).notNull().default("pending"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("anumati_submissions_project_idx").on(table.projectId),
  })
);

export const anumatiActivity = mysqlTable(
  "anumati_activity",
  {
    id: char("id", { length: 36 }).primaryKey(),
    orgId: char("org_id", { length: 36 }).notNull(),
    projectId: char("project_id", { length: 36 }),
    title: varchar("title", { length: 220 }).notNull(),
    detail: text("detail").notNull(),
    type: varchar("type", { length: 40 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    orgIdx: index("anumati_activity_org_idx").on(table.orgId),
    projectIdx: index("anumati_activity_project_idx").on(table.projectId),
  })
);

export type AnumatiOrganization = typeof anumatiOrganizations.$inferSelect;
export type AnumatiUser = typeof anumatiUsers.$inferSelect;
export type AnumatiProject = typeof anumatiProjects.$inferSelect;
export type AnumatiFinding = typeof anumatiFindings.$inferSelect;

export const anumatiPasswordResets = mysqlTable(
  "anumati_password_resets",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    usedAt: timestamp("used_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    tokenIdx: uniqueIndex("anumati_reset_token_unique").on(table.tokenHash),
  })
);

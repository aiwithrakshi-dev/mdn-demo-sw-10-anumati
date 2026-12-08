// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { displayFindingValues } from "./domain/units";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import express from "express";
import multer from "multer";
import PDFDocument from "pdfkit";
import bcrypt from "bcryptjs";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "./db";
import { storagePutPrivate, storageGetSignedUrl } from "./storage";
import { parseDxf } from "./domain/geometry";
import {
  anumatiActivity,
  anumatiChecks,
  anumatiDocuments,
  anumatiFindings,
  anumatiMemberships,
  anumatiOrganizations,
  anumatiProjects,
  anumatiReports,
  anumatiRevisions,
  anumatiRulePacks,
  anumatiSessions,
  anumatiShareLinks,
  anumatiSubmissions,
  anumatiUsers,
  anumatiPasswordResets,
} from "../drizzle/schema";
import {
  acceptFindingSchema,
  checkRunSchema,
  loginSchema,
  planSchema,
  planUpdateSchema,
  projectCreateSchema,
  reportCreateSchema,
  shareLinkSchema,
  signupSchema,
  submissionSchema,
  type DashboardData,
  type Plan,
  type Role,
} from "../shared/api";

type Db = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type AuthContext = {
  user: typeof anumatiUsers.$inferSelect;
  org: typeof anumatiOrganizations.$inferSelect;
  membership: typeof anumatiMemberships.$inferSelect;
};
type AuthedRequest = Request & { anumatiAuth?: AuthContext };

const SESSION_DAYS = 14;
const COOKIE = "an_session";
const demoPassword = "Demo@12345";
const statusOrder = [
  "needs_fixes",
  "ready",
  "checking",
  "submitted",
  "query",
  "approved",
  "draft",
] as const;
const roles = new Set<Role>([
  "platform_admin",
  "owner",
  "architect",
  "drafter",
  "reviewer",
]);
const writeRoles = ["owner", "architect", "drafter"] as Role[];
const reviewRoles = ["owner", "architect", "reviewer"] as Role[];
const submitRoles = ["owner", "architect"] as Role[];

const now = () => new Date();
const iso = (value: Date | string | null | undefined) =>
  value ? new Date(value).toISOString() : null;
const uuid = () => crypto.randomUUID();
const hash = (value: string) =>
  crypto.createHash("sha256").update(value).digest("hex");
const parseJson = <T>(value: string | null | undefined, fallback: T): T => {
  try {
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};
const json = (value: unknown) => JSON.stringify(value);
const clampInt = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(value)));
type InternalPlan = {
  plotArea: number;
  groundFootprint: number;
  totalArea: number;
  rearSetback: number;
  frontSetback: number;
  leftSetback: number;
  rightSetback: number;
  height: number;
  floors: number;
  parking: number;
  rwh: number;
};
const toInternalPlan = (plan: Plan): InternalPlan => ({
  plotArea: Math.round(plan.plotArea * 1_000_000),
  groundFootprint: Math.round(plan.groundFootprint * 1_000_000),
  totalArea: Math.round(plan.totalArea * 1_000_000),
  rearSetback: Math.round(plan.rearSetback * 1_000),
  frontSetback: Math.round(plan.frontSetback * 1_000),
  leftSetback: Math.round(plan.leftSetback * 1_000),
  rightSetback: Math.round(plan.rightSetback * 1_000),
  height: Math.round(plan.height * 1_000),
  floors: Math.round(plan.floors),
  parking: Math.round(plan.parking),
  rwh: Math.round(plan.rwh),
});
const toDisplayPlan = (plan: InternalPlan): Plan => ({
  plotArea: Number((plan.plotArea / 1_000_000).toFixed(3)),
  groundFootprint: Number((plan.groundFootprint / 1_000_000).toFixed(3)),
  totalArea: Number((plan.totalArea / 1_000_000).toFixed(3)),
  rearSetback: Number((plan.rearSetback / 1_000).toFixed(3)),
  frontSetback: Number((plan.frontSetback / 1_000).toFixed(3)),
  leftSetback: Number((plan.leftSetback / 1_000).toFixed(3)),
  rightSetback: Number((plan.rightSetback / 1_000).toFixed(3)),
  height: Number((plan.height / 1_000).toFixed(3)),
  floors: plan.floors,
  parking: plan.parking,
  rwh: plan.rwh,
});

function errorBody(
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  return { error: { code, message, ...(fields ? { fields } : {}) } };
}
function fail(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  return res.status(status).json(errorBody(code, message, fields));
}
function validationError(res: Response, error: unknown) {
  if (error && typeof error === "object" && "issues" in error) {
    const fields: Record<string, string> = {};
    for (const issue of (
      error as { issues: Array<{ path: (string | number)[]; message: string }> }
    ).issues)
      fields[String(issue.path[0] ?? "input")] = issue.message;
    return fail(
      res,
      400,
      "VALIDATION_ERROR",
      "Please correct the highlighted fields.",
      fields
    );
  }
  return fail(
    res,
    400,
    "VALIDATION_ERROR",
    "The request could not be validated."
  );
}
async function dbOr503(res: Response): Promise<Db | null> {
  const db = await getDb();
  if (!db) {
    fail(
      res,
      503,
      "DATABASE_UNAVAILABLE",
      "The managed database is not available."
    );
    return null;
  }
  return db;
}
function route(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
function cookieValue(req: Request, name: string) {
  const match = req.headers.cookie
    ?.split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}
function setSessionCookie(req: Request, res: Response, token: string) {
  const publicHttps =
    req.headers["x-forwarded-proto"]?.toString().split(",")[0].trim() ===
      "https" ||
    req.headers.origin?.startsWith("https://") ||
    req.secure ||
    /^https:\/\//i.test(process.env.APP_URL ?? "") ||
    /^https:\/\//i.test(process.env.PUBLIC_URL ?? "");
  const attributes = publicHttps ? "; SameSite=None; Secure" : "; SameSite=Lax";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${encodeURIComponent(token)}; Max-Age=${SESSION_DAYS * 86400}; Path=/; HttpOnly${attributes}`
  );
}
function clearSessionCookie(req: Request, res: Response) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=; Max-Age=0; Path=/; HttpOnly${req.headers["x-forwarded-proto"] === "https" || req.headers.origin?.startsWith("https://") ? "; SameSite=None; Secure" : "; SameSite=Lax"}`
  );
}

async function authForRequest(
  req: Request,
  db: Db
): Promise<AuthContext | null> {
  const token = cookieValue(req, COOKIE);
  if (!token) return null;
  const sessions = await db
    .select()
    .from(anumatiSessions)
    .where(eq(anumatiSessions.tokenHash, hash(token)))
    .limit(1);
  const session = sessions[0];
  if (!session || session.expiresAt.getTime() < Date.now()) return null;
  const users = await db
    .select()
    .from(anumatiUsers)
    .where(eq(anumatiUsers.id, session.userId))
    .limit(1);
  const user = users[0];
  const orgs = await db
    .select()
    .from(anumatiOrganizations)
    .where(eq(anumatiOrganizations.id, session.orgId))
    .limit(1);
  const org = orgs[0];
  const memberships = await db
    .select()
    .from(anumatiMemberships)
    .where(
      and(
        eq(anumatiMemberships.userId, session.userId),
        eq(anumatiMemberships.orgId, session.orgId),
        eq(anumatiMemberships.status, "active")
      )
    )
    .limit(1);
  const membership = memberships[0];
  if (!user || !org || !membership) return null;
  // Sliding renewal is deliberately bounded to another 14 days.
  if (session.expiresAt.getTime() - Date.now() < 7 * 86400000) {
    await db
      .update(anumatiSessions)
      .set({ expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000) })
      .where(eq(anumatiSessions.id, session.id));
  }
  return { user, org, membership };
}
function withAuth(
  handler: (
    req: AuthedRequest,
    res: Response,
    next: NextFunction,
    db: Db,
    auth: AuthContext
  ) => Promise<void> | void
): RequestHandler {
  return route(async (req, res, next) => {
    const db = await dbOr503(res);
    if (!db) return;
    const auth = await authForRequest(req, db);
    if (!auth) {
      fail(res, 401, "UNAUTHENTICATED", "Sign in to continue.");
      return;
    }
    (req as AuthedRequest).anumatiAuth = auth;
    await handler(req as AuthedRequest, res, next, db, auth);
  });
}
function withRoles(
  allowed: Role[],
  handler: (
    req: AuthedRequest,
    res: Response,
    next: NextFunction,
    db: Db,
    auth: AuthContext
  ) => Promise<void> | void
): RequestHandler {
  return withAuth(async (req, res, next, db, auth) => {
    const role = (
      auth.user.platformRole === "platform_admin"
        ? "platform_admin"
        : auth.membership.role
    ) as Role;
    if (!allowed.includes(role)) {
      fail(
        res,
        403,
        "FORBIDDEN",
        "You do not have permission for this action."
      );
      return;
    }
    await handler(req, res, next, db, auth);
  });
}
function publicUser(auth: AuthContext | null) {
  if (!auth)
    return {
      name: "Demo viewer",
      email: "demo@rangoli.demo",
      role: "reviewer" as Role,
    };
  const role = (
    auth.user.platformRole === "platform_admin"
      ? "platform_admin"
      : auth.membership.role
  ) as Role;
  return { name: auth.user.name, email: auth.user.email, role };
}

export function evaluatePlan(
  plan: InternalPlan,
  roadWidth: number,
  ruleLimits: { far?: number; coverage?: number; rearSetback?: number } = {}
) {
  const far = plan.plotArea ? plan.totalArea / plan.plotArea : 0;
  const coverage = plan.plotArea ? plan.groundFootprint / plan.plotArea : 0;
  const farAllowed = ruleLimits.far ?? (roadWidth >= 9000 ? 2 : 1.75);
  const coverageAllowed = ruleLimits.coverage ?? 0.6;
  const rearSetbackAllowed = ruleLimits.rearSetback ?? 1500;
  const heightAllowed = roadWidth >= 9000 ? 15000 : 10000;
  const frontAllowed = roadWidth >= 9000 ? 3000 : 4500;
  const checks: Array<{
    code: string;
    title: string;
    value: number;
    allowed: number;
    unit: string;
    clause: string;
    higherIsBetter: boolean;
    fix: string;
  }> = [
    {
      code: "FAR",
      title: "Floor area ratio",
      value: far,
      allowed: farAllowed,
      unit: "ratio",
      clause: "BDA 4.1",
      higherIsBetter: false,
      fix: `Reduce total floor area by ${Math.max(1, Math.round((far - farAllowed) * plan.plotArea))} mm² or retain a 50 mm planning margin.`,
    },
    {
      code: "COVERAGE",
      title: "Ground coverage",
      value: coverage,
      allowed: coverageAllowed,
      unit: "ratio",
      clause: "BDA 4.3",
      higherIsBetter: false,
      fix: `Reduce ground footprint by ${Math.max(1, Math.round((coverage - coverageAllowed) * plan.plotArea))} mm² or retain a 50 mm planning margin.`,
    },
    {
      code: "FRONT_SETBACK",
      title: "Front setback",
      value: plan.frontSetback,
      allowed: frontAllowed,
      unit: "mm",
      clause: "BDA 5.2",
      higherIsBetter: true,
      fix: `Move the front wall ${Math.max(1, frontAllowed - plan.frontSetback) + 50} mm inward to retain a review margin.`,
    },
    {
      code: "REAR_SETBACK",
      title: "Rear setback",
      value: plan.rearSetback,
      allowed: rearSetbackAllowed,
      unit: "mm",
      clause: "BDA 5.4",
      higherIsBetter: true,
      fix: `Move the rear wall ${Math.max(1, rearSetbackAllowed - plan.rearSetback) + 50} mm inward to retain a review margin.`,
    },
    {
      code: "HEIGHT",
      title: "Building height",
      value: plan.height,
      allowed: heightAllowed,
      unit: "mm",
      clause: "BDA 6.1",
      higherIsBetter: false,
      fix: `Reduce height by ${Math.max(1, plan.height - heightAllowed) + 50} mm or provide the applicable NOC.`,
    },
    {
      code: "PARKING",
      title: "Parking spaces",
      value: plan.parking,
      allowed: plan.floors >= 3 ? 2 : 1,
      unit: "spaces",
      clause: "BDA 7.2",
      higherIsBetter: true,
      fix: `Add ${Math.max(1, (plan.floors >= 3 ? 2 : 1) - plan.parking)} parking space(s) or document an approved shared bay.`,
    },
    {
      code: "RWH",
      title: "Rainwater harvesting",
      value: plan.rwh,
      allowed: 5000,
      unit: "litres",
      clause: "BDA 8.1",
      higherIsBetter: true,
      fix: `Provide a rainwater harvesting sump of at least ${Math.max(1, 5000 - plan.rwh) + 250} litres more capacity.`,
    },
  ];
  return checks.map(item => {
    const passes = item.higherIsBetter
      ? item.value >= item.allowed
      : item.value <= item.allowed;
    const margin = item.higherIsBetter
      ? item.value - item.allowed
      : item.allowed - item.value;
    const near =
      passes &&
      margin > 0 &&
      item.unit !== "spaces" &&
      margin <= Math.abs(item.allowed) * 0.05;
    const status = passes ? (near ? "warning" : "pass") : "fail";
    const diff = item.higherIsBetter
      ? item.value - item.allowed
      : item.allowed - item.value;
    const formatted =
      item.unit === "ratio"
        ? item.value.toFixed(2)
        : String(Math.round(item.value));
    const allowed =
      item.unit === "ratio"
        ? item.allowed.toFixed(2)
        : String(Math.round(item.allowed));
    return {
      ...item,
      status,
      measured: formatted,
      allowedText: allowed,
      fix: passes
        ? near
          ? `Within the ${allowed} ${item.unit} limit; verify the notified tolerance and retain a design margin.`
          : "No dimensional correction is needed for this sample rule."
        : item.fix,
      difference: `${diff >= 0 ? "+" : ""}${item.unit === "ratio" ? diff.toFixed(2) : Math.round(diff)}`,
      explanation: `${item.title} is ${formatted} ${item.unit}; clause ${item.clause} allows ${allowed} ${item.unit}.`,
    };
  });
}

function planFor(index: number, firm: string): InternalPlan {
  const isRangoli = firm === "rangoli";
  const isSpecialRear = isRangoli && index === 0;
  const isSpecialFar = isRangoli && index === 1;
  return {
    plotArea:
      isRangoli && index === 2 ? 37161200 : isRangoli ? 111483600 : 92903000,
    groundFootprint: isSpecialFar ? 39000000 : 42000000,
    totalArea: isSpecialFar ? 205000000 : 116000000,
    rearSetback: isSpecialRear ? 1150 : 1800,
    frontSetback: 4200,
    leftSetback: 1800,
    rightSetback: 1800,
    height: 10500,
    floors: isSpecialFar ? 4 : 2,
    parking: isSpecialFar ? 2 : 1,
    rwh: isRangoli && index === 2 ? 0 : 6000,
  };
}

async function findOrg(db: Db, slug: string) {
  const rows = await db
    .select()
    .from(anumatiOrganizations)
    .where(eq(anumatiOrganizations.slug, slug))
    .limit(1);
  return rows[0];
}
async function pinnedRuleLimits(
  db: Db,
  project: typeof anumatiProjects.$inferSelect
) {
  const rows = await db
    .select()
    .from(anumatiRulePacks)
    .where(
      and(
        eq(anumatiRulePacks.jurisdiction, project.jurisdiction),
        eq(anumatiRulePacks.version, project.packVersion)
      )
    )
    .limit(1);
  const rules = parseJson<{
    far?: number;
    coverage?: number;
    rearSetback?: number;
  }>(rows[0]?.rulesJson, {});
  return {
    far: rules.far,
    coverage: rules.coverage,
    rearSetback: rules.rearSetback,
  };
}
async function projectReadiness(
  db: Db,
  project: typeof anumatiProjects.$inferSelect
) {
  const [findings, documents] = await Promise.all([
    latestFindings(db, project.id, project.orgId),
    db
      .select()
      .from(anumatiDocuments)
      .where(
        and(
          eq(anumatiDocuments.projectId, project.id),
          eq(anumatiDocuments.orgId, project.orgId)
        )
      ),
  ]);
  const openFails = findings.filter(
    item => item.status === "fail" || item.status === "needs_info"
  );
  const unacceptedWarnings = findings.filter(
    item =>
      item.status === "warning" && item.resolution !== "accepted_with_note"
  );
  const missingDocuments = documents.filter(
    item =>
      item.required &&
      (item.status === "missing" ||
        (!item.fileKey && item.status !== "verified"))
  );
  const expiredDocuments = documents.filter(
    item =>
      item.required && item.expiresAt && item.expiresAt.getTime() < Date.now()
  );
  return {
    ready:
      openFails.length === 0 &&
      unacceptedWarnings.length === 0 &&
      missingDocuments.length === 0 &&
      expiredDocuments.length === 0,
    openFails,
    unacceptedWarnings,
    missingDocuments,
    expiredDocuments,
  };
}
async function latestFindings(db: Db, projectId: string, orgId: string) {
  const checks = await db
    .select()
    .from(anumatiChecks)
    .where(
      and(
        eq(anumatiChecks.projectId, projectId),
        eq(anumatiChecks.orgId, orgId)
      )
    )
    .orderBy(desc(anumatiChecks.ranAt))
    .limit(1);
  if (!checks[0]) return [];
  return db
    .select()
    .from(anumatiFindings)
    .where(eq(anumatiFindings.checkId, checks[0].id))
    .orderBy(desc(anumatiFindings.createdAt));
}
function dashboardProject(row: typeof anumatiProjects.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    clientName: row.clientName,
    location: row.location,
    status: row.status as DashboardData["projects"][number]["status"],
    plotArea: Number((row.plotArea / 1_000_000).toFixed(3)),
    updatedAt: iso(row.updatedAt)!,
    failCount: row.failCount,
    warningCount: row.warningCount,
    lead: row.lead,
    progress: row.progress,
    revision: row.revision,
  };
}
async function dashboard(
  db: Db,
  org: typeof anumatiOrganizations.$inferSelect,
  auth: AuthContext | null
): Promise<DashboardData> {
  const projects = await db
    .select()
    .from(anumatiProjects)
    .where(
      and(
        eq(anumatiProjects.orgId, org.id),
        sql`${anumatiProjects.deletedAt} IS NULL`
      )
    )
    .orderBy(desc(anumatiProjects.updatedAt));
  const allChecks = await db
    .select()
    .from(anumatiChecks)
    .where(eq(anumatiChecks.orgId, org.id))
    .orderBy(desc(anumatiChecks.ranAt));
  const checks = allChecks.slice(0, 12);
  const checkMap = new Map(allChecks.map(c => [c.id, c]));
  const revisions = await db
    .select()
    .from(anumatiRevisions)
    .where(eq(anumatiRevisions.orgId, org.id));
  const revisionMap = new Map(revisions.map(r => [r.id, r]));
  const submissions = await db
    .select()
    .from(anumatiSubmissions)
    .where(eq(anumatiSubmissions.orgId, org.id))
    .orderBy(anumatiSubmissions.submittedAt);
  const firstSubmissions = new Map<string, (typeof submissions)[number]>();
  for (const sub of submissions)
    if (!firstSubmissions.has(sub.projectId))
      firstSubmissions.set(sub.projectId, sub);
  const decidedSubmissions = [...firstSubmissions.values()].filter(
    s => s.outcome !== "pending"
  );
  const projectMap = new Map(projects.map(project => [project.id, project]));
  const activity = await db
    .select()
    .from(anumatiActivity)
    .where(eq(anumatiActivity.orgId, org.id))
    .orderBy(desc(anumatiActivity.createdAt))
    .limit(12);
  const reportRows = await db
    .select()
    .from(anumatiReports)
    .where(eq(anumatiReports.orgId, org.id))
    .orderBy(desc(anumatiReports.createdAt));
  const packs = await db
    .select()
    .from(anumatiRulePacks)
    .orderBy(desc(anumatiRulePacks.effectiveFrom));
  const needs: DashboardData["needs"] = [];
  for (const project of projects.slice(0, 50)) {
    if (project.failCount > 0)
      needs.push({
        id: `fail-${project.id}`,
        projectId: project.id,
        title: `${project.failCount} open finding${project.failCount === 1 ? "" : "s"}`,
        projectName: project.name,
        detail: "Review the flagged rule and update the plan.",
        type: "fail",
        due: null,
      });
    if (needs.length < 8 && project.warningCount > 0)
      needs.push({
        id: `warning-${project.id}`,
        projectId: project.id,
        title: "Warning needs acceptance",
        projectName: project.name,
        detail: "Add a note before this plan can be ready to submit.",
        type: "warning",
        due: null,
      });
  }
  const counts = new Map<string, number>(
    statusOrder.map(status => [status, 0])
  );
  for (const project of projects)
    counts.set(project.status, (counts.get(project.status) ?? 0) + 1);
  const firstTimeRight = decidedSubmissions.length
    ? Math.round(
        (100 *
          decidedSubmissions.filter(s => s.outcome === "approved").length) /
          decidedSubmissions.length
      )
    : 0;
  return {
    org: { id: org.id, name: org.name, jurisdiction: org.jurisdiction },
    user: publicUser(auth),
    projects: projects.map(dashboardProject),
    stats: {
      active: projects.filter(
        project => !["approved", "draft"].includes(project.status)
      ).length,
      ready: projects.filter(project => project.status === "ready").length,
      openFails: projects.reduce((sum, project) => sum + project.failCount, 0),
      firstTimeRight,
    },
    needs: needs.slice(0, 8),
    checks: checks.map(check => {
      const summary = parseJson<{
        pass: number;
        fail: number;
        warning: number;
      }>(check.summaryJson, { pass: 0, fail: 0, warning: 0 });
      const project = projectMap.get(check.projectId);
      return {
        id: check.id,
        projectId: check.projectId,
        projectName: project?.name ?? "Project",
        revision: revisionMap.get(check.revisionId)?.number ?? 1,
        pass: summary.pass,
        fail: summary.fail,
        warning: summary.warning,
        ranAt: iso(check.ranAt)!,
      };
    }),
    activity: activity.map(item => ({
      id: item.id,
      title: item.title,
      detail: item.detail,
      createdAt: iso(item.createdAt)!,
      type: item.type,
    })),
    reports: reportRows.map(report => ({
      id: report.id,
      projectId: report.projectId,
      projectName: projectMap.get(report.projectId)?.name ?? "Project",
      status: report.status,
      revision:
        revisionMap.get(checkMap.get(report.checkId)?.revisionId || "")
          ?.number ?? 1,
      createdAt: iso(report.createdAt)!,
      packVersion: checkMap.get(report.checkId)?.packVersion ?? "1.0",
    })),
    statusCounts: statusOrder.map(status => ({
      status,
      count: counts.get(status) ?? 0,
    })),
    rulePacks: packs.map(pack => ({
      id: pack.id,
      jurisdiction: pack.jurisdiction,
      version: pack.version,
      status: pack.status,
      effectiveFrom: iso(pack.effectiveFrom)!,
      disclaimer: pack.disclaimer,
    })),
  };
}

async function projectFor(db: Db, projectId: string, orgId: string) {
  const rows = await db
    .select()
    .from(anumatiProjects)
    .where(
      and(
        eq(anumatiProjects.id, projectId),
        eq(anumatiProjects.orgId, orgId),
        sql`${anumatiProjects.deletedAt} IS NULL`
      )
    )
    .limit(1);
  return rows[0];
}
async function projectDetail(
  db: Db,
  project: typeof anumatiProjects.$inferSelect
) {
  const [findings, documents, revisions, submissions, reports] =
    await Promise.all([
      latestFindings(db, project.id, project.orgId),
      db
        .select()
        .from(anumatiDocuments)
        .where(
          and(
            eq(anumatiDocuments.projectId, project.id),
            eq(anumatiDocuments.orgId, project.orgId)
          )
        )
        .orderBy(desc(anumatiDocuments.createdAt)),
      db
        .select()
        .from(anumatiRevisions)
        .where(eq(anumatiRevisions.projectId, project.id))
        .orderBy(desc(anumatiRevisions.number)),
      db
        .select()
        .from(anumatiSubmissions)
        .where(eq(anumatiSubmissions.projectId, project.id))
        .orderBy(desc(anumatiSubmissions.submittedAt)),
      db
        .select()
        .from(anumatiReports)
        .where(eq(anumatiReports.projectId, project.id))
        .orderBy(desc(anumatiReports.createdAt)),
    ]);
  return {
    ...dashboardProject(project),
    jurisdiction: project.jurisdiction,
    roadWidth: project.roadWidth / 1000,
    packVersion: project.packVersion,
    plan: toDisplayPlan(
      parseJson<InternalPlan>(project.planJson, planFor(0, "other"))
    ),
    findings: findings.map(item => ({
      id: item.id,
      title: item.title,
      status: item.status as
        | "pass"
        | "fail"
        | "warning"
        | "needs_info"
        | "not_applicable",
      clause: item.clause,
      resolution: item.resolution,
      note: item.note,
      ...displayFindingValues(item),
    })),
    documents: documents.map(item => ({
      id: item.id,
      name: item.name,
      type: item.type,
      status: item.status,
      required: Boolean(item.required),
      expiresAt: iso(item.expiresAt),
      hasFile: Boolean(item.fileKey),
    })),
    revisions: revisions.map(item => ({
      id: item.id,
      number: item.number,
      note: item.note,
      sanctioned: Boolean(item.sanctioned),
      createdAt: iso(item.createdAt)!,
    })),
    submissions: submissions.map(item => ({
      id: item.id,
      referenceNo: item.referenceNo,
      submittedAt: iso(item.submittedAt)!,
      outcome: item.outcome,
    })),
    reports: reports.map(item => ({
      id: item.id,
      status: item.status,
      createdAt: iso(item.createdAt)!,
    })),
  };
}

async function addActivity(
  db: Db,
  orgId: string,
  title: string,
  detail: string,
  type: string,
  projectId?: string
) {
  await db
    .insert(anumatiActivity)
    .values({ id: uuid(), orgId, projectId, title, detail, type });
}

async function createSession(
  db: Db,
  user: typeof anumatiUsers.$inferSelect,
  orgId: string,
  req: Request,
  res: Response
) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db.insert(anumatiSessions).values({
    id: uuid(),
    userId: user.id,
    orgId,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000),
    ip: req.ip,
    userAgent: req.headers["user-agent"]?.slice(0, 255),
  });
  setSessionCookie(req, res, token);
}
async function signIn(
  db: Db,
  email: string,
  password: string,
  req: Request,
  res: Response
) {
  const rows = await db
    .select()
    .from(anumatiUsers)
    .where(eq(anumatiUsers.email, email.toLowerCase()))
    .limit(1);
  const user = rows[0];
  if (!user)
    return { ok: false as const, message: "Email or password is incorrect." };
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now())
    return {
      ok: false as const,
      message: "This account is temporarily locked. Try again in 15 minutes.",
    };
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const attempts = user.failedLogins + 1;
    await db
      .update(anumatiUsers)
      .set({
        failedLogins: attempts >= 5 ? 0 : attempts,
        lockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60000) : null,
      })
      .where(eq(anumatiUsers.id, user.id));
    return {
      ok: false as const,
      message:
        attempts >= 5
          ? "Too many failed attempts. This account is locked for 15 minutes."
          : "Email or password is incorrect.",
    };
  }
  await db
    .update(anumatiUsers)
    .set({ failedLogins: 0, lockedUntil: null })
    .where(eq(anumatiUsers.id, user.id));
  const memberships = await db
    .select()
    .from(anumatiMemberships)
    .where(
      and(
        eq(anumatiMemberships.userId, user.id),
        eq(anumatiMemberships.status, "active")
      )
    )
    .limit(1);
  if (!memberships[0])
    return {
      ok: false as const,
      message: "This account has no active workspace.",
    };
  await createSession(db, user, memberships[0].orgId, req, res);
  return { ok: true as const, user, membership: memberships[0] };
}

function createPdf(
  project: typeof anumatiProjects.$inferSelect,
  findings: (typeof anumatiFindings.$inferSelect)[],
  packVersion = project.packVersion
) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];
    doc.on("data", chunk => chunks.push(Buffer.from(chunk)));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.fontSize(22).fillColor("#1A1A17").text("Anumati pre-submission report");
    doc
      .moveDown(0.5)
      .fontSize(10)
      .fillColor("#5C5A53")
      .text(
        "Illustrative pre-check. Verify against current notified bylaws; the authority's decision is final."
      );
    doc.moveDown().fontSize(15).fillColor("#1A1A17").text(project.name);
    doc.fontSize(11).text(`${project.clientName} · ${project.location}`);
    doc
      .moveDown()
      .text(`Rule pack: ${project.jurisdiction} Sample v${packVersion}`);
    doc.text(
      `Plot area: ${(project.plotArea / 1_000_000).toFixed(2)} m² · Revision: ${project.revision}`
    );
    doc.moveDown().fontSize(14).text("Findings");
    for (const rawFinding of findings) {
      const finding = { ...rawFinding, ...displayFindingValues(rawFinding) };
      doc
        .moveDown(0.4)
        .fontSize(11)
        .fillColor(
          finding.status === "fail"
            ? "#B4321F"
            : finding.status === "warning"
              ? "#9A6200"
              : "#2F7A3E"
        )
        .text(`${finding.status.toUpperCase()} · ${finding.title}`);
      doc
        .fillColor("#1A1A17")
        .fontSize(9)
        .text(
          `${finding.explanation ?? "No explanation available."}${finding.fix ? ` Fix: ${finding.fix}` : ""}`
        );
    }
    doc
      .moveDown()
      .fontSize(9)
      .fillColor("#5C5A53")
      .text(
        "Anumati checks a pinned sample rule pack and is not an approval or a submission to a government portal."
      );
    doc.end();
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    cb(
      null,
      [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/dxf",
        "image/vnd.dxf",
        "text/plain",
      ].includes(file.mimetype) ||
        /\.(pdf|dxf|png|jpe?g)$/i.test(file.originalname)
    ),
});

export async function ensureAnumatiSeed() {
  const db = await getDb();
  if (!db) return false;
  const existing = await db
    .select({ id: anumatiOrganizations.id })
    .from(anumatiOrganizations)
    .limit(1);
  if (existing.length) return false;
  const rangoli = {
    id: uuid(),
    name: "Rangoli Architects",
    slug: "rangoli-architects",
    jurisdiction: "Bengaluru",
  };
  const kalasa = {
    id: uuid(),
    name: "Kalasa Consultants",
    slug: "kalasa-consultants",
    jurisdiction: "Mysuru",
  };
  const nirmaan = {
    id: uuid(),
    name: "Nirmaan Builders",
    slug: "nirmaan-builders",
    jurisdiction: "Hassan",
  };
  await db.insert(anumatiOrganizations).values([rangoli, kalasa, nirmaan]);
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  const accountSpecs: Array<{
    email: string;
    name: string;
    role: string;
    org: typeof rangoli | typeof kalasa | typeof nirmaan;
    platformRole?: string;
  }> = [
    {
      email: "owner@rangoli.demo",
      name: "Ananya Rao",
      role: "owner",
      org: rangoli,
    },
    {
      email: "architect@rangoli.demo",
      name: "Arjun Menon",
      role: "architect",
      org: rangoli,
    },
    {
      email: "drafter@rangoli.demo",
      name: "Devika Shah",
      role: "drafter",
      org: rangoli,
    },
    {
      email: "reviewer@rangoli.demo",
      name: "Ravi Kumar",
      role: "reviewer",
      org: rangoli,
    },
    {
      email: "owner@kalasa.demo",
      name: "Kavya Hegde",
      role: "owner",
      org: kalasa,
    },
    {
      email: "owner@nirmaan.demo",
      name: "Nikhil Patil",
      role: "owner",
      org: nirmaan,
    },
    {
      email: "admin@anumati.demo",
      name: "Anumati Admin",
      role: "owner",
      org: rangoli,
      platformRole: "platform_admin",
    },
  ];
  const users = accountSpecs.map(spec => ({
    id: uuid(),
    email: spec.email,
    name: spec.name,
    passwordHash,
    platformRole: spec.platformRole ?? "user",
  }));
  await db.insert(anumatiUsers).values(users);
  await db.insert(anumatiMemberships).values(
    users.map((user, index) => ({
      id: uuid(),
      orgId: accountSpecs[index].org.id,
      userId: user.id,
      role: accountSpecs[index].role,
      status: "active",
    }))
  );
  const disclaimer =
    "Illustrative values for the demo. Verify against the current notified bylaws before relying on them.";
  const packs = [rangoli, kalasa, nirmaan].flatMap((org, index) => [
    {
      id: uuid(),
      jurisdiction: org.jurisdiction,
      applicationType: "residential new building",
      version: "1.0",
      status: "sample",
      effectiveFrom: new Date(Date.now() - 45 * 86400000),
      disclaimer,
      rulesJson: json({ far: 2, coverage: 0.6, rearSetback: 1500 }),
    },
    {
      id: uuid(),
      jurisdiction: org.jurisdiction,
      applicationType: "residential new building",
      version: "2.0",
      status: "sample",
      effectiveFrom: new Date(Date.now() - 15 * 86400000),
      disclaimer,
      rulesJson: json({
        far: 2,
        coverage: 0.6,
        rearSetback: index === 0 ? 1350 : 1500,
      }),
    },
  ]);
  await db.insert(anumatiRulePacks).values(packs);
  const firms: Array<{
    org: typeof rangoli;
    count: number;
    prefix: string;
    lead: string;
  }> = [
    { org: rangoli, count: 34, prefix: "Rangoli", lead: "Ananya Rao" },
    { org: kalasa, count: 18, prefix: "Kalasa", lead: "Kavya Hegde" },
    { org: nirmaan, count: 9, prefix: "Nirmaan", lead: "Nikhil Patil" },
  ];
  const projectRows: Array<typeof anumatiProjects.$inferInsert> = [];
  const revisionRows: Array<typeof anumatiRevisions.$inferInsert> = [];
  const checkRows: Array<typeof anumatiChecks.$inferInsert> = [];
  const findingRows: Array<typeof anumatiFindings.$inferInsert> = [];
  const documentRows: Array<typeof anumatiDocuments.$inferInsert> = [];
  const reportRows: Array<typeof anumatiReports.$inferInsert> = [];
  const shareRows: Array<typeof anumatiShareLinks.$inferInsert> = [];
  const submissionRows: Array<typeof anumatiSubmissions.$inferInsert> = [];
  const activityRows: Array<typeof anumatiActivity.$inferInsert> = [];
  const accountByOrg = new Map([
    [rangoli.id, users[0]],
    [kalasa.id, users[4]],
    [nirmaan.id, users[5]],
  ]);
  for (const firm of firms) {
    for (let index = 0; index < firm.count; index += 1) {
      const plan = planFor(index, firm.org === rangoli ? "rangoli" : "other");
      const packVersion = index === 0 ? "1.0" : index % 5 === 0 ? "2.0" : "1.0";
      const evaluated = evaluatePlan(plan, index % 3 === 0 ? 9000 : 6000, {
        rearSetback:
          packVersion === "2.0" && firm.org === rangoli ? 1350 : 1500,
      });
      const seededStatus =
        index === 0
          ? "needs_fixes"
          : index === 1
            ? "needs_fixes"
            : index === 2
              ? "query"
              : statusOrder[(index + firm.count) % statusOrder.length];
      const projectId = uuid();
      const revisionId = uuid();
      const checkId = uuid();
      const fails = evaluated.filter(item => item.status === "fail").length;
      const effectiveStatus =
        seededStatus === "ready" && fails > 0 ? "checking" : seededStatus;
      const warnings = evaluated.filter(
        item => item.status === "warning"
      ).length;
      const project = {
        id: projectId,
        orgId: firm.org.id,
        name:
          index === 0 && firm.org === rangoli
            ? "30 × 40 Residence · rear setback"
            : `${["Indiranagar", "Jayanagar", "Whitefield", "Malleshwaram"][index % 4]} ${index % 2 ? "Courtyard House" : "Residence"}`,
        clientName: `${["Meera", "Suresh", "Farah", "Vikram"][index % 4]} ${["Holdings", "Family Trust", "Developments", "Homes"][index % 4]}`,
        location: `${firm.org.jurisdiction} · Ward ${4 + (index % 8)}`,
        plotArea: plan.plotArea,
        roadWidth: index % 3 === 0 ? 9000 : 6000,
        use: "residential",
        jurisdiction: firm.org.jurisdiction,
        status: effectiveStatus,
        lead: firm.lead,
        progress:
          effectiveStatus === "ready" ? 100 : clampInt(30 + index * 3, 18, 96),
        revision: index === 0 ? 1 : 1,
        failCount: fails,
        warningCount: warnings,
        planJson: json(plan),
        packVersion,
      };
      projectRows.push(project);
      revisionRows.push({
        id: revisionId,
        orgId: firm.org.id,
        projectId,
        number: project.revision,
        note:
          project.revision > 1
            ? "Rear setback corrected"
            : "Initial plan review",
        sanctioned: 0,
        planJson: json(plan),
      });
      checkRows.push({
        id: checkId,
        orgId: firm.org.id,
        projectId,
        revisionId,
        packVersion: project.packVersion,
        ranBy: accountByOrg.get(firm.org.id)!.id,
        durationMs: 84 + (index % 30),
        summaryJson: json({
          pass: Math.max(0, evaluated.length - fails - warnings),
          fail: fails,
          warning: warnings,
        }),
      });
      for (const item of evaluated)
        findingRows.push({
          id: uuid(),
          orgId: firm.org.id,
          projectId,
          checkId,
          code: item.code,
          title: item.title,
          status: item.status,
          measured: item.measured,
          allowed: item.allowedText,
          unit: item.unit,
          difference: item.difference,
          clause: item.clause,
          explanation: item.explanation,
          fix: item.fix,
          resolution:
            item.status === "warning" && effectiveStatus === "ready"
              ? "accepted_with_note"
              : "open",
        });
      if (index % 2 === 0 || seededStatus === "needs_fixes")
        documentRows.push({
          id: uuid(),
          orgId: firm.org.id,
          projectId,
          name: "Title deed",
          type: "title deed",
          status: effectiveStatus === "ready" ? "verified" : "uploaded",
          required: 1,
          expiresAt: null,
        });
      if (index % 3 === 0)
        documentRows.push({
          id: uuid(),
          orgId: firm.org.id,
          projectId,
          name: "e-Khata certificate",
          type: "e-Khata",
          status: index === 2 && firm.org === rangoli ? "missing" : "uploaded",
          required: 1,
          expiresAt: new Date(Date.now() + 60 * 86400000),
        });
      if (index % 5 === 0) {
        const reportId = uuid();
        const reportStatus = index === 0 ? "approved" : "draft";
        reportRows.push({
          id: reportId,
          orgId: firm.org.id,
          projectId,
          checkId,
          status: reportStatus,
        });
        if (index === 0 && firm.org === rangoli)
          shareRows.push({
            id: uuid(),
            orgId: firm.org.id,
            reportId,
            tokenHash: hash("anumati-demo-share-2026"),
            expiresAt: new Date(Date.now() + 30 * 86400000),
            views: 0,
          });
        if (index % 10 === 0) {
          const submissionId = uuid();
          submissionRows.push({
            id: submissionId,
            orgId: firm.org.id,
            projectId,
            revisionId,
            referenceNo: `SIM-${String(2026 + index).slice(-2)}-${String(index + 101).padStart(4, "0")}`,
            outcome: index === 0 ? "approved" : "pending",
          });
        }
      }
      if (index < 4)
        activityRows.push({
          id: uuid(),
          orgId: firm.org.id,
          projectId,
          title: index === 0 ? "Check completed" : "Plan updated",
          detail:
            index === 0
              ? `${fails} fail, ${warnings} warning`
              : "Seeded sample activity for the workspace",
          type: index === 0 ? "check" : "project",
        });
    }
  }
  await db.insert(anumatiProjects).values(projectRows);
  await db.insert(anumatiRevisions).values(revisionRows);
  await db.insert(anumatiChecks).values(checkRows);
  await db.insert(anumatiFindings).values(findingRows);
  await db.insert(anumatiDocuments).values(documentRows);
  if (reportRows.length) await db.insert(anumatiReports).values(reportRows);
  if (shareRows.length) await db.insert(anumatiShareLinks).values(shareRows);
  if (submissionRows.length)
    await db.insert(anumatiSubmissions).values(submissionRows);
  if (activityRows.length)
    await db.insert(anumatiActivity).values(activityRows);
  return true;
}

/** Repair only known demo rows; never wipe or rewrite user-created workspace data. */
async function repairAnumatiDemoRows() {
  const db = await getDb();
  if (!db) return;
  const org = await findOrg(db, "rangoli-architects");
  if (!org) return;
  const project = (
    await db
      .select()
      .from(anumatiProjects)
      .where(
        and(
          eq(anumatiProjects.orgId, org.id),
          eq(anumatiProjects.name, "30 × 40 Residence · rear setback")
        )
      )
      .limit(1)
  )[0];
  if (!project) return;
  await db
    .update(anumatiProjects)
    .set({ status: "needs_fixes", revision: 1, failCount: 1, updatedAt: now() })
    .where(eq(anumatiProjects.id, project.id));
  const revisions = await db
    .select()
    .from(anumatiRevisions)
    .where(eq(anumatiRevisions.projectId, project.id))
    .orderBy(desc(anumatiRevisions.number));
  const firstRevision = revisions[revisions.length - 1];
  if (firstRevision) {
    await db
      .update(anumatiRevisions)
      .set({ number: 1, note: "Initial plan review · rear setback 1.15 m" })
      .where(eq(anumatiRevisions.id, firstRevision.id));
    if (!revisions.some(revision => revision.number === 2)) {
      const fixedPlan = {
        ...parseJson<InternalPlan>(
          firstRevision.planJson,
          planFor(0, "rangoli")
        ),
        rearSetback: 1500,
      };
      await db.insert(anumatiRevisions).values({
        id: uuid(),
        orgId: org.id,
        projectId: project.id,
        number: 2,
        note: "Rear setback corrected to 1.50 m",
        sanctioned: 0,
        planJson: json(fixedPlan),
      });
    }
    const check = (
      await db
        .select()
        .from(anumatiChecks)
        .where(eq(anumatiChecks.projectId, project.id))
        .orderBy(desc(anumatiChecks.ranAt))
        .limit(1)
    )[0];
    if (check)
      await db
        .update(anumatiChecks)
        .set({ revisionId: firstRevision.id })
        .where(eq(anumatiChecks.id, check.id));
  }
  const report = (
    await db
      .select()
      .from(anumatiReports)
      .where(
        and(
          eq(anumatiReports.orgId, org.id),
          eq(anumatiReports.projectId, project.id)
        )
      )
      .orderBy(desc(anumatiReports.createdAt))
      .limit(1)
  )[0];
  if (report && report.status !== "approved")
    await db
      .update(anumatiReports)
      .set({ status: "approved", updatedAt: now() })
      .where(eq(anumatiReports.id, report.id));
  if (report) {
    const link = (
      await db
        .select()
        .from(anumatiShareLinks)
        .where(eq(anumatiShareLinks.tokenHash, hash("anumati-demo-share-2026")))
        .limit(1)
    )[0];
    if (!link)
      await db.insert(anumatiShareLinks).values({
        id: uuid(),
        orgId: org.id,
        reportId: report.id,
        tokenHash: hash("anumati-demo-share-2026"),
        expiresAt: new Date(Date.now() + 30 * 86400000),
        views: 0,
      });
  }
}

export function registerAnumatiRoutes(app: express.Application) {
  // Seed only when the additive schema is already migrated. Migration remains an explicit deploy step.
  void ensureAnumatiSeed().catch(error =>
    console.error("[Anumati] seed failed", error)
  );
  const router = express.Router();
  const rateBuckets = new Map<string, { count: number; until: number }>();
  router.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    const limited =
      req.path.startsWith("/auth/") ||
      req.path.includes("/drawings") ||
      (req.path.includes("/documents") && req.method === "POST");
    if (limited && req.method === "POST") {
      const key = `${req.ip}:${req.path}`;
      const ts = Date.now();
      let bucket = rateBuckets.get(key);
      if (!bucket || bucket.until < ts) {
        bucket = { count: 0, until: ts + 15 * 60000 };
        rateBuckets.set(key, bucket);
      }
      if (++bucket.count > 100) {
        res.setHeader("Retry-After", "900");
        fail(
          res,
          429,
          "RATE_LIMITED",
          "Too many requests. Try again in 15 minutes."
        );
        return;
      }
      if (rateBuckets.size > 10000)
        for (const [k, v] of rateBuckets)
          if (v.until < ts) rateBuckets.delete(k);
    }
    next();
  });
  router.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
      req.path !== "/auth/login" &&
      req.path !== "/auth/signup" &&
      !req.headers["x-requested-with"]
    ) {
      fail(
        res,
        400,
        "WRITE_HEADER_REQUIRED",
        "Write requests must include X-Requested-With."
      );
      return;
    }
    next();
  });

  router.post(
    "/auth/login",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const result = await signIn(
        db,
        parsed.data.email,
        parsed.data.password,
        req,
        res
      );
      if (!result.ok) {
        fail(res, 401, "INVALID_CREDENTIALS", result.message);
        return;
      }
      res.json({
        user: {
          name: result.user.name,
          email: result.user.email,
          role:
            result.user.platformRole === "platform_admin"
              ? "platform_admin"
              : result.membership.role,
        },
        org: (
          await db
            .select()
            .from(anumatiOrganizations)
            .where(eq(anumatiOrganizations.id, result.membership.orgId))
            .limit(1)
        )[0],
      });
    })
  );
  router.post(
    "/auth/forgot-password",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const email =
        typeof req.body?.email === "string"
          ? req.body.email.trim().toLowerCase()
          : "";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        fail(res, 400, "INVALID_EMAIL", "Enter a valid email address.");
        return;
      }
      const user = (
        await db
          .select()
          .from(anumatiUsers)
          .where(eq(anumatiUsers.email, email))
          .limit(1)
      )[0];
      const response: { ok: boolean; demoResetUrl?: string } = { ok: true };
      if (user) {
        const token = crypto.randomBytes(32).toString("base64url");
        await db.insert(anumatiPasswordResets).values({
          id: uuid(),
          userId: user.id,
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + 30 * 60000),
        });
        // Seeded demo identities have public credentials. Never reveal delivery tokens
        // for real user accounts unless an operator explicitly enables demo delivery.
        if (user.email.endsWith(".demo") || process.env.DEMO_MODE === "true")
          response.demoResetUrl = `/reset-password?token=${token}`;
      }
      res.json(response);
    })
  );
  router.post(
    "/auth/reset-password",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const token = typeof req.body?.token === "string" ? req.body.token : "";
      const password =
        typeof req.body?.password === "string" ? req.body.password : "";
      if (
        password.length < 8 ||
        password.length > 200 ||
        !/[a-z]/i.test(password) ||
        !/[0-9]/.test(password)
      ) {
        fail(
          res,
          400,
          "WEAK_PASSWORD",
          "Use at least 8 characters, including a letter and a number."
        );
        return;
      }
      const reset = (
        await db
          .select()
          .from(anumatiPasswordResets)
          .where(eq(anumatiPasswordResets.tokenHash, hash(token)))
          .limit(1)
      )[0];
      if (!reset || reset.usedAt || reset.expiresAt.getTime() < Date.now()) {
        fail(
          res,
          422,
          "RESET_EXPIRED",
          "This reset link is invalid, expired or already used. Request another link."
        );
        return;
      }
      const passwordHash = await bcrypt.hash(password, 12);
      const changed = await db
        .update(anumatiPasswordResets)
        .set({ usedAt: now() })
        .where(
          and(
            eq(anumatiPasswordResets.id, reset.id),
            sql`${anumatiPasswordResets.usedAt} IS NULL`
          )
        );
      if ((changed as any)[0]?.affectedRows !== 1) {
        fail(res, 422, "RESET_USED", "This reset link has already been used.");
        return;
      }
      await db
        .update(anumatiUsers)
        .set({
          passwordHash,
          failedLogins: 0,
          lockedUntil: null,
          updatedAt: now(),
        })
        .where(eq(anumatiUsers.id, reset.userId));
      await db
        .delete(anumatiSessions)
        .where(eq(anumatiSessions.userId, reset.userId));
      clearSessionCookie(req, res);
      res.json({ ok: true });
    })
  );
  router.post(
    "/auth/logout",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const token = cookieValue(req, COOKIE);
      if (token)
        await db
          .delete(anumatiSessions)
          .where(eq(anumatiSessions.tokenHash, hash(token)));
      clearSessionCookie(req, res);
      res.json({ ok: true });
    })
  );
  router.get(
    "/auth/me",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const auth = await authForRequest(req, db);
      if (!auth) {
        res.json({ user: null, org: null });
        return;
      }
      res.json({
        user: publicUser(auth),
        org: { id: auth.org.id, name: auth.org.name },
      });
    })
  );
  router.post(
    "/auth/signup",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const existing = await db
        .select({ id: anumatiUsers.id })
        .from(anumatiUsers)
        .where(eq(anumatiUsers.email, parsed.data.email.toLowerCase()))
        .limit(1);
      if (existing[0]) {
        fail(
          res,
          409,
          "EMAIL_EXISTS",
          "An account with this email already exists."
        );
        return;
      }
      const org = {
        id: uuid(),
        name: parsed.data.organizationName,
        slug: `${parsed.data.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto.randomBytes(3).toString("hex")}`,
        jurisdiction: parsed.data.jurisdiction,
      };
      const user = {
        id: uuid(),
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        passwordHash: await bcrypt.hash(parsed.data.password, 12),
        platformRole: "user",
      };
      await db.insert(anumatiOrganizations).values(org);
      await db.insert(anumatiUsers).values(user);
      await db.insert(anumatiMemberships).values({
        id: uuid(),
        orgId: org.id,
        userId: user.id,
        role: "owner",
        status: "active",
      });
      await createSession(
        db,
        user as typeof anumatiUsers.$inferSelect,
        org.id,
        req,
        res
      );
      res.status(201).json({
        org: { id: org.id, name: org.name, jurisdiction: org.jurisdiction },
        user: { name: user.name, email: user.email, role: "owner" },
      });
    })
  );

  router.get(
    "/demo",
    route(async (_req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const org = await findOrg(db, "rangoli-architects");
      if (!org) {
        fail(
          res,
          503,
          "DEMO_NOT_SEEDED",
          "The demo workspace is not seeded yet."
        );
        return;
      }
      res.json(await dashboard(db, org, null));
    })
  );
  router.get(
    "/workspace",
    withAuth(async (_req, res, _next, db, auth) => {
      res.json(await dashboard(db, auth.org, auth));
    })
  );
  router.get(
    "/projects",
    withAuth(async (req, res, _next, db, auth) => {
      const limit = clampInt(Number(req.query.limit ?? 100), 1, 100);
      const rows = await db
        .select()
        .from(anumatiProjects)
        .where(
          and(
            eq(anumatiProjects.orgId, auth.org.id),
            sql`${anumatiProjects.deletedAt} IS NULL`
          )
        )
        .orderBy(desc(anumatiProjects.updatedAt))
        .limit(limit);
      res.json({ projects: rows.map(dashboardProject), nextCursor: null });
    })
  );
  router.get(
    "/demo/projects/:id",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const org = await findOrg(db, "rangoli-architects");
      if (!org) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const project = await projectFor(db, req.params.id, org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      res.json(await projectDetail(db, project));
    })
  );
  router.get(
    "/projects/:id",
    withAuth(async (req, res, _next, db, auth) => {
      const project = await projectFor(db, req.params.id, auth.org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      res.json(await projectDetail(db, project));
    })
  );
  router.post(
    "/projects",
    withRoles(writeRoles, async (req, res, _next, db, auth) => {
      const parsed = projectCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const id = uuid();
      const plotArea = Math.round(parsed.data.plotArea * 1_000_000);
      const roadWidth = Math.round(parsed.data.roadWidth * 1_000);
      const plan = toInternalPlan({
        plotArea: parsed.data.plotArea,
        groundFootprint: parsed.data.plotArea * 0.45,
        totalArea: parsed.data.plotArea * 0.9,
        rearSetback: 1.8,
        frontSetback: parsed.data.roadWidth >= 9 ? 3 : 4.5,
        leftSetback: 1.5,
        rightSetback: 1.5,
        height: 9,
        floors: 2,
        parking: 1,
        rwh: 5000,
      });
      await db.insert(anumatiProjects).values({
        id,
        orgId: auth.org.id,
        name: parsed.data.name,
        clientName: parsed.data.clientName,
        location: parsed.data.location,
        plotArea,
        roadWidth,
        use: parsed.data.use,
        jurisdiction: parsed.data.jurisdiction,
        status: "draft",
        lead: auth.user.name,
        progress: 10,
        revision: 1,
        failCount: 0,
        warningCount: 0,
        planJson: json(plan),
        packVersion: "1.0",
      });
      await db.insert(anumatiRevisions).values({
        id: uuid(),
        orgId: auth.org.id,
        projectId: id,
        number: 1,
        note: "Initial plan data",
        sanctioned: 0,
        planJson: json(plan),
      });
      await addActivity(
        db,
        auth.org.id,
        "Project created",
        `${parsed.data.name} was added to the workspace.`,
        "project",
        id
      );
      const project = await projectFor(db, id, auth.org.id);
      res.status(201).json(await projectDetail(db, project!));
    })
  );
  router.put(
    "/projects/:id/plan",
    withRoles(writeRoles, async (req, res, _next, db, auth) => {
      const parsed = planUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const project = await projectFor(db, req.params.id, auth.org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const plan = toInternalPlan(parsed.data.plan);
      await db
        .update(anumatiProjects)
        .set({
          planJson: json(plan),
          revision: project.revision + 1,
          status: "draft",
          updatedAt: now(),
        })
        .where(eq(anumatiProjects.id, project.id));
      await db.insert(anumatiRevisions).values({
        id: uuid(),
        orgId: auth.org.id,
        projectId: project.id,
        number: project.revision + 1,
        note: "Plan data updated",
        sanctioned: 0,
        planJson: json(plan),
      });
      await addActivity(
        db,
        auth.org.id,
        "Plan updated",
        "The plan data sheet was updated and is ready for a new check.",
        "plan",
        project.id
      );
      res.json(
        await projectDetail(
          db,
          (await projectFor(db, project.id, auth.org.id))!
        )
      );
    })
  );
  router.post(
    "/projects/:id/checks",
    withRoles(writeRoles, async (req, res, _next, db, auth) => {
      const body = checkRunSchema.safeParse(req.body ?? {});
      if (!body.success) {
        validationError(res, body.error);
        return;
      }
      const project = await projectFor(db, req.params.id, auth.org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const revision = body.data.revisionId
        ? (
            await db
              .select()
              .from(anumatiRevisions)
              .where(
                and(
                  eq(anumatiRevisions.id, body.data.revisionId),
                  eq(anumatiRevisions.projectId, project.id)
                )
              )
              .limit(1)
          )[0]
        : (
            await db
              .select()
              .from(anumatiRevisions)
              .where(eq(anumatiRevisions.projectId, project.id))
              .orderBy(desc(anumatiRevisions.number))
              .limit(1)
          )[0];
      if (!revision) {
        fail(
          res,
          422,
          "REVISION_REQUIRED",
          "Create a revision before running a check."
        );
        return;
      }
      const evaluated = evaluatePlan(
        parseJson<InternalPlan>(
          revision.planJson,
          parseJson<InternalPlan>(project.planJson, planFor(0, "other"))
        ),
        project.roadWidth,
        await pinnedRuleLimits(db, project)
      );
      const checkId = uuid();
      const summary = {
        pass: evaluated.filter(item => item.status === "pass").length,
        fail: evaluated.filter(item => item.status === "fail").length,
        warning: evaluated.filter(item => item.status === "warning").length,
      };
      await db.insert(anumatiChecks).values({
        id: checkId,
        orgId: auth.org.id,
        projectId: project.id,
        revisionId: revision.id,
        packVersion: project.packVersion,
        ranBy: auth.user.id,
        durationMs: 70 + evaluated.length * 8,
        summaryJson: json(summary),
      });
      await db.insert(anumatiFindings).values(
        evaluated.map(item => ({
          id: uuid(),
          orgId: auth.org.id,
          projectId: project.id,
          checkId,
          code: item.code,
          title: item.title,
          status: item.status,
          measured: item.measured,
          allowed: item.allowedText,
          unit: item.unit,
          difference: item.difference,
          clause: item.clause,
          explanation: item.explanation,
          fix: item.fix,
          resolution: "open",
        }))
      );
      const readiness = await projectReadiness(db, project);
      const nextStatus =
        summary.fail > 0 || !readiness.ready
          ? summary.fail > 0 ||
            readiness.openFails.length > 0 ||
            readiness.missingDocuments.length > 0 ||
            readiness.expiredDocuments.length > 0
            ? "needs_fixes"
            : "checking"
          : "ready";
      await db
        .update(anumatiProjects)
        .set({
          failCount: summary.fail,
          warningCount: summary.warning,
          status: nextStatus,
          updatedAt: now(),
        })
        .where(eq(anumatiProjects.id, project.id));
      await addActivity(
        db,
        auth.org.id,
        "Check completed",
        `${summary.fail} fail, ${summary.warning} warning, ${summary.pass} pass.`,
        "check",
        project.id
      );
      res.status(201).json({
        check: {
          id: checkId,
          ...summary,
          revision: revision.number,
          packVersion: project.packVersion,
          ranAt: new Date().toISOString(),
        },
        findings: (await latestFindings(db, project.id, auth.org.id)).map(
          item => ({ ...item, ...displayFindingValues(item) })
        ),
      });
    })
  );
  router.post(
    "/findings/:id/accept",
    withRoles(reviewRoles, async (req, res, _next, db, auth) => {
      const parsed = acceptFindingSchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const rows = await db
        .select()
        .from(anumatiFindings)
        .where(
          and(
            eq(anumatiFindings.id, req.params.id),
            eq(anumatiFindings.orgId, auth.org.id)
          )
        )
        .limit(1);
      const finding = rows[0];
      if (!finding) {
        fail(res, 404, "NOT_FOUND", "Finding not found.");
        return;
      }
      if (finding.status !== "warning") {
        fail(
          res,
          422,
          "NOT_ACCEPTABLE",
          "Only warnings can be accepted with a note."
        );
        return;
      }
      await db
        .update(anumatiFindings)
        .set({
          resolution: "accepted_with_note",
          note: parsed.data.note,
          updatedAt: now(),
        })
        .where(eq(anumatiFindings.id, finding.id));
      res.json({
        ok: true,
        finding: {
          id: finding.id,
          resolution: "accepted_with_note",
          note: parsed.data.note,
        },
      });
    })
  );

  router.post(
    "/projects/:id/submissions",
    withRoles(submitRoles, async (req, res, _next, db, auth) => {
      const parsed = submissionSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const project = await projectFor(db, req.params.id, auth.org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const revision = parsed.data.revisionId
        ? (
            await db
              .select()
              .from(anumatiRevisions)
              .where(
                and(
                  eq(anumatiRevisions.id, parsed.data.revisionId),
                  eq(anumatiRevisions.projectId, project.id),
                  eq(anumatiRevisions.orgId, auth.org.id)
                )
              )
              .limit(1)
          )[0]
        : (
            await db
              .select()
              .from(anumatiRevisions)
              .where(
                and(
                  eq(anumatiRevisions.projectId, project.id),
                  eq(anumatiRevisions.orgId, auth.org.id)
                )
              )
              .orderBy(desc(anumatiRevisions.number))
              .limit(1)
          )[0];
      if (!revision) {
        fail(res, 422, "REVISION_REQUIRED", "A revision is required.");
        return;
      }
      const readiness = await projectReadiness(db, project);
      if (!readiness.ready) {
        fail(
          res,
          422,
          "NOT_READY_TO_SUBMIT",
          "Resolve open findings, accept warnings with notes, and provide all required unexpired documents before submitting."
        );
        return;
      }
      const submission = {
        id: uuid(),
        orgId: auth.org.id,
        projectId: project.id,
        revisionId: revision.id,
        referenceNo: `SIM-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        outcome: parsed.data.outcome,
      };
      await db.insert(anumatiSubmissions).values(submission);
      await db
        .update(anumatiProjects)
        .set({
          status: parsed.data.outcome === "query" ? "query" : "submitted",
          updatedAt: now(),
        })
        .where(eq(anumatiProjects.id, project.id));
      await addActivity(
        db,
        auth.org.id,
        "Simulated submission recorded",
        `${submission.referenceNo} · no government portal was contacted.`,
        "submission",
        project.id
      );
      res.status(201).json({
        submission: { ...submission, submittedAt: new Date().toISOString() },
      });
    })
  );
  router.post(
    "/projects/:id/reports",
    withRoles(reviewRoles, async (req, res, _next, db, auth) => {
      const parsed = reportCreateSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const project = await projectFor(db, req.params.id, auth.org.id);
      if (!project) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const check = parsed.data.checkId
        ? (
            await db
              .select()
              .from(anumatiChecks)
              .where(
                and(
                  eq(anumatiChecks.id, parsed.data.checkId),
                  eq(anumatiChecks.projectId, project.id)
                )
              )
              .limit(1)
          )[0]
        : (
            await db
              .select()
              .from(anumatiChecks)
              .where(eq(anumatiChecks.projectId, project.id))
              .orderBy(desc(anumatiChecks.ranAt))
              .limit(1)
          )[0];
      if (!check) {
        fail(
          res,
          422,
          "CHECK_REQUIRED",
          "Run a check before generating a report."
        );
        return;
      }
      const report = {
        id: uuid(),
        orgId: auth.org.id,
        projectId: project.id,
        checkId: check.id,
        status: "draft",
      };
      const findings = await db
        .select()
        .from(anumatiFindings)
        .where(eq(anumatiFindings.checkId, check.id));
      const pdf = await createPdf(project, findings);
      let pdfKey: string | undefined;
      try {
        pdfKey = (
          await storagePutPrivate(
            `anumati/reports/${report.id}.pdf`,
            pdf,
            "application/pdf"
          )
        ).key;
      } catch {
        /* local/test environments can stream the persisted report on demand */
      }
      await db.insert(anumatiReports).values({ ...report, pdfKey });
      await addActivity(
        db,
        auth.org.id,
        "Report generated",
        "The pre-submission report is ready for review.",
        "report",
        project.id
      );
      res.status(201).json({
        report: { ...report, createdAt: new Date().toISOString() },
        downloadUrl: `/api/v1/reports/${report.id}/pdf`,
      });
    })
  );
  router.get(
    "/reports/:id/pdf",
    withAuth(async (req, res, _next, db, auth) => {
      const reports = await db
        .select()
        .from(anumatiReports)
        .where(
          and(
            eq(anumatiReports.id, req.params.id),
            eq(anumatiReports.orgId, auth.org.id)
          )
        )
        .limit(1);
      const report = reports[0];
      if (!report) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      if (report.pdfKey) {
        try {
          res.redirect(await storageGetSignedUrl(report.pdfKey, 300));
          return;
        } catch {
          /* regenerate below */
        }
      }
      const projects = await db
        .select()
        .from(anumatiProjects)
        .where(eq(anumatiProjects.id, report.projectId))
        .limit(1);
      if (!projects[0]) {
        fail(res, 404, "NOT_FOUND", "Project not found.");
        return;
      }
      const check = (
        await db
          .select()
          .from(anumatiChecks)
          .where(eq(anumatiChecks.id, report.checkId))
          .limit(1)
      )[0];
      const findings = await db
        .select()
        .from(anumatiFindings)
        .where(eq(anumatiFindings.checkId, report.checkId));
      const pdf = await createPdf(
        projects[0],
        findings,
        check?.packVersion ?? projects[0].packVersion
      );
      res
        .type("application/pdf")
        .setHeader(
          "Content-Disposition",
          `inline; filename="anumati-${projects[0].id}.pdf"`
        )
        .send(pdf);
    })
  );
  router.post(
    "/reports/:id/approve",
    withRoles(reviewRoles, async (req, res, _next, db, auth) => {
      const report = (
        await db
          .select()
          .from(anumatiReports)
          .where(
            and(
              eq(anumatiReports.id, req.params.id),
              eq(anumatiReports.orgId, auth.org.id)
            )
          )
          .limit(1)
      )[0];
      if (!report) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      await db
        .update(anumatiReports)
        .set({ status: "approved", updatedAt: now() })
        .where(eq(anumatiReports.id, report.id));
      await addActivity(
        db,
        auth.org.id,
        "Report approved",
        "The pre-submission report is approved for private sharing.",
        "report",
        report.projectId
      );
      res.json({ report: { id: report.id, status: "approved" } });
    })
  );
  router.post(
    "/reports/:id/share",
    withRoles(reviewRoles, async (req, res, _next, db, auth) => {
      const parsed = shareLinkSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        validationError(res, parsed.error);
        return;
      }
      const report = (
        await db
          .select()
          .from(anumatiReports)
          .where(
            and(
              eq(anumatiReports.id, req.params.id),
              eq(anumatiReports.orgId, auth.org.id)
            )
          )
          .limit(1)
      )[0];
      if (!report) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      if (report.status !== "approved") {
        fail(
          res,
          422,
          "REPORT_NOT_APPROVED",
          "Approve the report before creating a private share link."
        );
        return;
      }
      const token = crypto.randomBytes(32).toString("base64url");
      await db.insert(anumatiShareLinks).values({
        id: uuid(),
        orgId: auth.org.id,
        reportId: report.id,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + parsed.data.expiresInDays * 86400000),
      });
      res.status(201).json({
        url: `/api/v1/share/${token}`,
        expiresAt: new Date(
          Date.now() + parsed.data.expiresInDays * 86400000
        ).toISOString(),
      });
    })
  );
  router.post(
    "/reports/:id/revoke",
    withRoles(reviewRoles, async (req, res, _next, db, auth) => {
      const report = (
        await db
          .select()
          .from(anumatiReports)
          .where(
            and(
              eq(anumatiReports.id, req.params.id),
              eq(anumatiReports.orgId, auth.org.id)
            )
          )
          .limit(1)
      )[0];
      if (!report) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      await db
        .update(anumatiShareLinks)
        .set({ revokedAt: now(), updatedAt: now() })
        .where(
          and(
            eq(anumatiShareLinks.reportId, report.id),
            eq(anumatiShareLinks.orgId, auth.org.id)
          )
        );
      await addActivity(
        db,
        auth.org.id,
        "Report links revoked",
        "Existing private links for this report no longer open.",
        "report",
        report.projectId
      );
      res.json({ ok: true });
    })
  );
  router.get(
    "/share/:token",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const link = (
        await db
          .select()
          .from(anumatiShareLinks)
          .where(eq(anumatiShareLinks.tokenHash, hash(req.params.token)))
          .limit(1)
      )[0];
      if (!link || link.revokedAt || link.expiresAt.getTime() < Date.now()) {
        fail(
          res,
          404,
          "NOT_FOUND",
          "This share link is expired or unavailable."
        );
        return;
      }
      const report = (
        await db
          .select()
          .from(anumatiReports)
          .where(
            and(
              eq(anumatiReports.id, link.reportId),
              eq(anumatiReports.status, "approved")
            )
          )
          .limit(1)
      )[0];
      const project =
        report &&
        (
          await db
            .select()
            .from(anumatiProjects)
            .where(eq(anumatiProjects.id, report.projectId))
            .limit(1)
        )[0];
      const org =
        project &&
        (
          await db
            .select()
            .from(anumatiOrganizations)
            .where(eq(anumatiOrganizations.id, project.orgId))
            .limit(1)
        )[0];
      if (!report || !project || !org) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      await db
        .update(anumatiShareLinks)
        .set({ views: link.views + 1, updatedAt: now() })
        .where(eq(anumatiShareLinks.id, link.id));
      const check = (
        await db
          .select()
          .from(anumatiChecks)
          .where(eq(anumatiChecks.id, report.checkId))
          .limit(1)
      )[0];
      const findings = await db
        .select()
        .from(anumatiFindings)
        .where(eq(anumatiFindings.checkId, report.checkId))
        .orderBy(desc(anumatiFindings.createdAt));
      const documents = await db
        .select()
        .from(anumatiDocuments)
        .where(
          and(
            eq(anumatiDocuments.projectId, project.id),
            eq(anumatiDocuments.orgId, project.orgId)
          )
        )
        .orderBy(desc(anumatiDocuments.createdAt));
      res.json({
        report: {
          id: report.id,
          status: report.status,
          createdAt: iso(report.createdAt),
          packVersion: check?.packVersion ?? project.packVersion,
        },
        org: { name: org.name },
        project: {
          name: project.name,
          location: project.location,
          revision: project.revision,
          packVersion: check?.packVersion ?? project.packVersion,
        },
        findings: findings.map(item => ({
          title: item.title,
          status: item.status,
          clause: item.clause,
          resolution: item.resolution,
          note: item.note,
          ...displayFindingValues(item),
        })),
        documents: documents.map(item => ({
          name: item.name,
          type: item.type,
          status: item.status,
          required: Boolean(item.required),
          expiresAt: iso(item.expiresAt),
        })),
        disclaimer:
          "Illustrative pre-check. Verify against current notified bylaws; the authority's decision is final.",
        pdfUrl: `/api/v1/share/${req.params.token}/pdf`,
      });
    })
  );
  router.get(
    "/share/:token/pdf",
    route(async (req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const link = (
        await db
          .select()
          .from(anumatiShareLinks)
          .where(eq(anumatiShareLinks.tokenHash, hash(req.params.token)))
          .limit(1)
      )[0];
      if (!link || link.revokedAt || link.expiresAt.getTime() < Date.now()) {
        fail(
          res,
          404,
          "NOT_FOUND",
          "This share link is expired or unavailable."
        );
        return;
      }
      const report = (
        await db
          .select()
          .from(anumatiReports)
          .where(
            and(
              eq(anumatiReports.id, link.reportId),
              eq(anumatiReports.status, "approved")
            )
          )
          .limit(1)
      )[0];
      const project =
        report &&
        (
          await db
            .select()
            .from(anumatiProjects)
            .where(eq(anumatiProjects.id, report.projectId))
            .limit(1)
        )[0];
      if (!report || !project) {
        fail(res, 404, "NOT_FOUND", "Report not found.");
        return;
      }
      const check = (
        await db
          .select()
          .from(anumatiChecks)
          .where(eq(anumatiChecks.id, report.checkId))
          .limit(1)
      )[0];
      const pdf = await createPdf(
        project,
        await db
          .select()
          .from(anumatiFindings)
          .where(eq(anumatiFindings.checkId, report.checkId)),
        check?.packVersion ?? project.packVersion
      );
      res
        .type("application/pdf")
        .setHeader(
          "Content-Disposition",
          `inline; filename="anumati-shared-report.pdf"`
        )
        .send(pdf);
    })
  );
  router.post(
    "/projects/:id/drawings",
    withRoles(writeRoles, async (req, res, _next, db, auth) => {
      await new Promise<void>((resolve, reject) => {
        upload.single("file")(req, res, async error => {
          try {
            if (error) {
              fail(res, 400, "UPLOAD_INVALID", error.message);
              resolve();
              return;
            }
            const project = await projectFor(db, req.params.id, auth.org.id);
            if (!project) {
              fail(res, 404, "NOT_FOUND", "Project not found.");
              resolve();
              return;
            }
            const file = (req as Request & { file?: Express.Multer.File }).file;
            if (!file || !/\.dxf$/i.test(file.originalname)) {
              fail(res, 400, "DXF_REQUIRED", "Attach a DXF drawing file.");
              resolve();
              return;
            }
            const parsed = parseDxf(file.buffer.toString("utf8"));
            if (!parsed.geometry.length) {
              fail(
                res,
                422,
                "DXF_NO_GEOMETRY",
                parsed.warnings.join(" ") ||
                  "No closed plan geometry was found."
              );
              resolve();
              return;
            }
            let fileKey: string | undefined;
            try {
              fileKey = (
                await storagePutPrivate(
                  `anumati/drawings/${project.id}/${file.originalname}`,
                  file.buffer,
                  file.mimetype || "application/dxf"
                )
              ).key;
            } catch {
              fail(
                res,
                503,
                "STORAGE_UNAVAILABLE",
                "The private file could not be saved. Retry the upload; no successful upload has been recorded."
              );
              resolve();
              return;
            }
            const current = parseJson<InternalPlan>(
              project.planJson,
              planFor(0, "other")
            );
            const merged: InternalPlan = {
              ...current,
              ...(parsed.plan as Partial<InternalPlan>),
            };
            const revisionId = uuid();
            await db.insert(anumatiDocuments).values({
              id: uuid(),
              orgId: auth.org.id,
              projectId: project.id,
              name: file.originalname,
              type: "DXF drawing",
              status: "parsed",
              required: 0,
              fileKey,
            });
            await db
              .update(anumatiProjects)
              .set({
                plotArea: merged.plotArea,
                planJson: json(merged),
                revision: project.revision + 1,
                status: "draft",
                updatedAt: now(),
              })
              .where(eq(anumatiProjects.id, project.id));
            await db.insert(anumatiRevisions).values({
              id: revisionId,
              orgId: auth.org.id,
              projectId: project.id,
              number: project.revision + 1,
              note: "DXF geometry imported",
              sanctioned: 0,
              planJson: json(merged),
            });
            await addActivity(
              db,
              auth.org.id,
              "DXF drawing imported",
              `${file.originalname} parsed with ${parsed.geometry.length} closed polygon(s).`,
              "drawing",
              project.id
            );
            res.status(201).json({
              drawing: {
                name: file.originalname,
                type: "DXF",
                layers: parsed.layers,
                geometry: parsed.geometry,
                warnings: parsed.warnings,
                revisionId,
              },
              project: await projectDetail(
                db,
                (await projectFor(db, project.id, auth.org.id))!
              ),
            });
            resolve();
          } catch (caught) {
            reject(caught);
          }
        });
      });
    })
  );
  router.get(
    "/documents/:id/file",
    withAuth(async (req, res, _next, db, auth) => {
      const document = (
        await db
          .select()
          .from(anumatiDocuments)
          .where(
            and(
              eq(anumatiDocuments.id, req.params.id),
              eq(anumatiDocuments.orgId, auth.org.id)
            )
          )
          .limit(1)
      )[0];
      if (!document?.fileKey) {
        fail(res, 404, "NOT_FOUND", "This document has no stored file.");
        return;
      }
      res.setHeader("Cache-Control", "no-store");
      res.redirect(await storageGetSignedUrl(document.fileKey, 300));
    })
  );
  router.post(
    "/projects/:id/documents",
    withRoles(writeRoles, async (req, res, _next, db, auth) => {
      await new Promise<void>((resolve, reject) => {
        upload.single("file")(req, res, async error => {
          try {
            if (error) {
              fail(res, 400, "UPLOAD_INVALID", error.message);
              resolve();
              return;
            }
            const project = await projectFor(db, req.params.id, auth.org.id);
            if (!project) {
              fail(res, 404, "NOT_FOUND", "Project not found.");
              resolve();
              return;
            }
            const file = (req as Request & { file?: Express.Multer.File }).file;
            if (!file) {
              fail(
                res,
                400,
                "FILE_REQUIRED",
                "Attach a PDF, JPG, or PNG file."
              );
              resolve();
              return;
            }
            const signature = file.buffer.subarray(0, 12);
            const isPdf = signature.subarray(0, 5).toString() === "%PDF-";
            const isPng = signature
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
            const isJpeg =
              signature[0] === 255 &&
              signature[1] === 216 &&
              signature[2] === 255;
            if (!(isPdf || isPng || isJpeg) || file.size > 20 * 1024 * 1024) {
              fail(
                res,
                400,
                "FILE_TYPE_INVALID",
                "Use a genuine PDF, JPG or PNG up to 20 MB."
              );
              resolve();
              return;
            }
            const documentId =
              typeof req.body?.documentId === "string"
                ? req.body.documentId
                : undefined;
            const existing = documentId
              ? (
                  await db
                    .select()
                    .from(anumatiDocuments)
                    .where(
                      and(
                        eq(anumatiDocuments.id, documentId),
                        eq(anumatiDocuments.projectId, project.id),
                        eq(anumatiDocuments.orgId, auth.org.id)
                      )
                    )
                    .limit(1)
                )[0]
              : undefined;
            if (documentId && !existing) {
              fail(res, 404, "NOT_FOUND", "Checklist item not found.");
              resolve();
              return;
            }
            let fileKey: string | undefined;
            try {
              fileKey = (
                await storagePutPrivate(
                  `anumati/documents/${project.id}/${file.originalname}`,
                  file.buffer,
                  file.mimetype
                )
              ).key;
            } catch {
              fail(
                res,
                503,
                "STORAGE_UNAVAILABLE",
                "The private file could not be saved. Retry the upload; no successful upload has been recorded."
              );
              resolve();
              return;
            }
            const document = {
              id: existing?.id ?? uuid(),
              orgId: auth.org.id,
              projectId: project.id,
              name: file.originalname,
              type:
                file.mimetype === "application/pdf" ? "PDF drawing" : "drawing",
              status: "uploaded",
              required: 0,
              fileKey,
            };
            if (existing) {
              await db
                .update(anumatiDocuments)
                .set({ fileKey, status: "uploaded", updatedAt: now() })
                .where(eq(anumatiDocuments.id, existing.id));
            } else await db.insert(anumatiDocuments).values(document);
            await addActivity(
              db,
              auth.org.id,
              "Document uploaded",
              file.originalname,
              "document",
              project.id
            );
            res
              .status(201)
              .json({ document: { ...document, fileKey: undefined } });
            resolve();
          } catch (caught) {
            reject(caught);
          }
        });
      });
    })
  );
  router.get(
    "/rule-packs",
    route(async (_req, res) => {
      const db = await dbOr503(res);
      if (!db) return;
      const packs = await db
        .select()
        .from(anumatiRulePacks)
        .orderBy(desc(anumatiRulePacks.effectiveFrom));
      res.json({
        rulePacks: packs.map(pack => ({
          id: pack.id,
          jurisdiction: pack.jurisdiction,
          applicationType: pack.applicationType,
          version: pack.version,
          status: pack.status,
          effectiveFrom: iso(pack.effectiveFrom),
          disclaimer: pack.disclaimer,
          rules: parseJson(pack.rulesJson, {}),
        })),
      });
    })
  );

  app.use("/api/v1", router);
  app.use(
    (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (res.headersSent) return;
      console.error("[Anumati] request failed", error);
      fail(res, 500, "INTERNAL_ERROR", "An unexpected server error occurred.");
    }
  );
}

export const demoPasswordForSeed = demoPassword;

if (process.argv[1]?.endsWith("server/anumati.ts")) {
  ensureAnumatiSeed()
    .then(() => repairAnumatiDemoRows())
    .then(() => console.log("Anumati seed/repair complete"))
    .catch(error => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      const db = await getDb();
      await (db as any)?.$client?.end();
    });
}

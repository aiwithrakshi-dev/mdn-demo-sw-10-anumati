// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { z } from "zod";

export const roleSchema = z.enum([
  "platform_admin",
  "owner",
  "architect",
  "drafter",
  "reviewer",
]);
export const projectStatusSchema = z.enum([
  "needs_fixes",
  "ready",
  "checking",
  "submitted",
  "query",
  "approved",
  "draft",
]);
export const findingStatusSchema = z.enum([
  "pass",
  "fail",
  "warning",
  "needs_info",
  "not_applicable",
]);

export const loginSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1).max(200),
});
export const signupSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  password: z
    .string()
    .min(8)
    .max(200)
    .regex(/[A-Za-z]/)
    .regex(/[0-9]/),
  organizationName: z.string().trim().min(2).max(160),
  jurisdiction: z.string().trim().min(2).max(120).default("Bengaluru"),
});
export const projectCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  clientName: z.string().trim().min(2).max(200),
  location: z.string().trim().min(2).max(255),
  /** Public API units: square metres and metres. Server storage stays mm/mm². */
  plotArea: z.coerce.number().positive().max(2000),
  roadWidth: z.coerce.number().positive().max(100000),
  use: z.string().trim().min(2).max(80),
  jurisdiction: z.string().trim().min(2).max(120),
});

export const planSchema = z.object({
  /** Public API units: areas in m², lengths in m, capacity in litres. */
  plotArea: z.coerce.number().positive().max(2000),
  groundFootprint: z.coerce.number().nonnegative().max(2000),
  totalArea: z.coerce.number().nonnegative().max(200000),
  rearSetback: z.coerce.number().nonnegative(),
  frontSetback: z.coerce.number().nonnegative(),
  leftSetback: z.coerce.number().nonnegative(),
  rightSetback: z.coerce.number().nonnegative(),
  height: z.coerce.number().nonnegative(),
  floors: z.coerce.number().int().positive().max(100),
  parking: z.coerce.number().int().nonnegative(),
  rwh: z.coerce.number().int().nonnegative(),
});

export const planUpdateSchema = z.object({ plan: planSchema });
export const checkRunSchema = z.object({
  revisionId: z.string().uuid().optional(),
});
export const acceptFindingSchema = z.object({
  note: z.string().trim().min(3).max(1000),
});
export const submissionSchema = z.object({
  revisionId: z.string().uuid().optional(),
  outcome: z
    .enum(["pending", "approved", "query", "rejected"])
    .default("pending"),
});
export const reportCreateSchema = z.object({
  checkId: z.string().uuid().optional(),
});
export const shareLinkSchema = z.object({
  expiresInDays: z.coerce.number().int().min(1).max(30).default(7),
});

export type Role = z.infer<typeof roleSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type Plan = z.infer<typeof planSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;

export interface DashboardProject {
  id: string;
  name: string;
  clientName: string;
  location: string;
  status: ProjectStatus;
  plotArea: number;
  updatedAt: string;
  failCount: number;
  warningCount: number;
  lead: string;
  progress: number;
  revision: number;
}
export interface DashboardData {
  org: { id: string; name: string; jurisdiction?: string };
  user: { name: string; email: string; role: Role };
  projects: DashboardProject[];
  stats: {
    active: number;
    ready: number;
    openFails: number;
    firstTimeRight: number;
  };
  needs: Array<{
    id: string;
    projectId: string;
    title: string;
    projectName: string;
    detail: string;
    type: string;
    due: string | null;
  }>;
  checks: Array<{
    id: string;
    projectId: string;
    projectName: string;
    revision: number;
    pass: number;
    fail: number;
    warning: number;
    ranAt: string;
  }>;
  reports: Array<{
    id: string;
    projectId: string;
    projectName: string;
    status: string;
    revision: number;
    createdAt: string;
    packVersion: string;
  }>;
  activity: Array<{
    id: string;
    title: string;
    detail: string;
    createdAt: string;
    type: string;
  }>;
  statusCounts: Array<{ status: ProjectStatus; count: number }>;
  rulePacks: Array<{
    id: string;
    jurisdiction: string;
    version: string;
    status: string;
    effectiveFrom: string;
    disclaimer: string;
  }>;
}

export interface ProjectDetail extends DashboardProject {
  plan: Plan;
  findings: Array<{
    id: string;
    title: string;
    status: z.infer<typeof findingStatusSchema>;
    measured: string | null;
    allowed: string | null;
    unit: string | null;
    difference: string | null;
    clause: string | null;
    explanation: string | null;
    fix: string | null;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    required: boolean;
    expiresAt: string | null;
  }>;
  revisions: Array<{
    id: string;
    number: number;
    note: string;
    sanctioned: boolean;
    createdAt: string;
  }>;
  submissions: Array<{
    id: string;
    referenceNo: string;
    submittedAt: string;
    outcome: string;
  }>;
  reports: Array<{
    id: string;
    status: string;
    createdAt: string;
    shareUrl?: string;
  }>;
}

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});

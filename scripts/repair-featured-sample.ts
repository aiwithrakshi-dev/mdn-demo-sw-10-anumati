// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { eq, and, desc } from "drizzle-orm";
import { getDb } from "../server/db";
import { evaluatePlan } from "../server/anumati";
import {
  anumatiOrganizations,
  anumatiProjects,
  anumatiChecks,
  anumatiReports,
  anumatiRevisions,
  anumatiFindings,
} from "../drizzle/schema";
const db = await getDb();
if (!db) throw new Error("Managed database unavailable");
try {
  const org = (
    await db
      .select()
      .from(anumatiOrganizations)
      .where(eq(anumatiOrganizations.slug, "rangoli-architects"))
      .limit(1)
  )[0];
  const p = (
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
  if (!p || p.revision !== 1)
    throw new Error("Featured sample has changed; refusing to overwrite");
  const plan = JSON.parse(p.planJson);
  if (plan.rearSetback !== 1150)
    throw new Error("Featured sample has edited inputs; refusing to overwrite");
  const revisions = await db
    .select()
    .from(anumatiRevisions)
    .where(eq(anumatiRevisions.projectId, p.id));
  const first = revisions.find(r => r.number === 1)!;
  const report = (
    await db
      .select()
      .from(anumatiReports)
      .where(eq(anumatiReports.projectId, p.id))
      .orderBy(desc(anumatiReports.createdAt))
      .limit(1)
  )[0];
  const check = (
    await db
      .select()
      .from(anumatiChecks)
      .where(eq(anumatiChecks.id, report.checkId))
      .limit(1)
  )[0];
  const evaluated = evaluatePlan(plan, p.roadWidth, { rearSetback: 1500 });
  for (const f of evaluated)
    await db
      .update(anumatiFindings)
      .set({
        title: f.title,
        status: f.status,
        measured: f.measured,
        allowed: f.allowedText,
        unit: f.unit,
        difference: f.difference,
        clause: f.clause,
        explanation: f.explanation,
        fix: f.fix,
        resolution: "open",
        note: null,
      })
      .where(
        and(
          eq(anumatiFindings.checkId, check.id),
          eq(anumatiFindings.code, f.code)
        )
      );
  const fail = evaluated.filter(f => f.status === "fail").length,
    warning = evaluated.filter(f => f.status === "warning").length;
  await db
    .update(anumatiChecks)
    .set({
      packVersion: "1.0",
      revisionId: first.id,
      summaryJson: JSON.stringify({
        pass: evaluated.length - fail - warning,
        fail,
        warning,
      }),
    })
    .where(eq(anumatiChecks.id, check.id));
  await db
    .update(anumatiProjects)
    .set({
      packVersion: "1.0",
      failCount: fail,
      warningCount: warning,
      progress: 70,
      status: "needs_fixes",
    })
    .where(eq(anumatiProjects.id, p.id));
  console.log(
    "Corrected legacy featured seed only:",
    p.id,
    "rear fail gap 350mm, pack1.0"
  );
} finally {
  await (db as any).$client.end();
}

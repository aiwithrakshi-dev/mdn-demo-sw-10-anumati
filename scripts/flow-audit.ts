// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import PDFDocument from "pdfkit";
import { request, expect, type APIRequestContext } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const results: any[] = [];
const headers = { "X-Requested-With": "XMLHttpRequest" };
async function test(name: string, fn: () => Promise<unknown>) {
  try {
    const detail = await fn();
    results.push({ name, pass: true, detail });
    console.log(`PASS ${name}`);
  } catch (e) {
    results.push({ name, pass: false, error: String(e) });
    console.log(`FAIL ${name}: ${e}`);
  }
}
async function json(
  ctx: APIRequestContext,
  path: string,
  method = "GET",
  data?: unknown,
  status = 200
) {
  const r = await ctx.fetch(`/api/v1${path}`, { method, data });
  if (r.status() !== status)
    throw new Error(
      `${method} ${path}: expected ${status}, got ${r.status()}: ${(await r.text()).slice(0, 350)}`
    );
  return r.json();
}
const ctx = await request.newContext({
  baseURL: base,
  extraHTTPHeaders: headers,
});
const id = Date.now().toString(36),
  email = `audit-${id}@example.demo`;
let project: any,
  check: any,
  report: any,
  token = "";
await test("New firm signup creates authenticated owner", async () => {
  const r = await json(
    ctx,
    "/auth/signup",
    "POST",
    {
      name: "Integration Auditor",
      email,
      password: "Audit@12345",
      organizationName: `Audit Practice ${id}`,
      jurisdiction: "Bengaluru",
    },
    201
  );
  expect(r.user.role).toBe("owner");
  const ws = await json(ctx, "/workspace");
  expect(ws.projects).toHaveLength(0);
  return { email, org: ws.org.id };
});
await test("Project create persists display-unit values", async () => {
  project = await json(
    ctx,
    "/projects",
    "POST",
    {
      name: "DXF persistence audit",
      clientName: "Integration Audit",
      location: "Bengaluru",
      plotArea: 111.484,
      roadWidth: 9,
      use: "residential",
      jurisdiction: "Bengaluru",
    },
    201
  );
  const p = await json(ctx, `/projects/${project.id}`);
  expect(p.plan.plotArea).toBeCloseTo(111.484, 3);
  return { projectId: project.id };
});
await test("Invalid numeric plan is rejected", async () => {
  const r = await ctx.put(`/api/v1/projects/${project.id}/plan`, {
    data: { plan: { ...project.plan, plotArea: -1 } },
  });
  expect(r.status()).toBe(400);
});
await test("Real DXF multipart import computes geometry", async () => {
  const dxf = await fs.readFile("client/public/samples/courtyard-house.dxf");
  const r = await ctx.post(`/api/v1/projects/${project.id}/drawings`, {
    multipart: {
      file: {
        name: "courtyard-house.dxf",
        mimeType: "application/dxf",
        buffer: dxf,
      },
    },
  });
  expect(r.status(), await r.text()).toBe(201);
  project = await json(ctx, `/projects/${project.id}`);
  expect(project.plan.rearSetback).toBe(1.15);
  expect(project.plan.plotArea).toBeCloseTo(111.484, 3);
  return { plan: project.plan };
});
await test("Deterministic check is repeatable and rear setback fails", async () => {
  const start = Date.now();
  check = await json(ctx, `/projects/${project.id}/checks`, "POST", {}, 201);
  const duration = Date.now() - start;
  const repeat = await json(
    ctx,
    `/projects/${project.id}/checks`,
    "POST",
    {},
    201
  );
  const normalize = (xs: any[]) =>
    xs
      .map(({ title, status, measured, allowed, difference, clause, fix }) => ({
        title,
        status,
        measured,
        allowed,
        difference,
        clause,
        fix,
      }))
      .sort((a, b) => a.title.localeCompare(b.title));
  expect(normalize(check.findings)).toEqual(normalize(repeat.findings));
  expect(
    check.findings.find((f: any) => f.title.toLowerCase().includes("rear"))
      ?.status
  ).toBe("fail");
  return { durationMs: duration, findings: check.findings.length };
});
await test("Plan correction survives reload and rear setback passes", async () => {
  await json(ctx, `/projects/${project.id}/plan`, "PUT", {
    plan: { ...project.plan, rearSetback: 1.5 },
  });
  project = await json(ctx, `/projects/${project.id}`);
  expect(project.plan.rearSetback).toBe(1.5);
  check = await json(ctx, `/projects/${project.id}/checks`, "POST", {}, 201);
  expect(
    check.findings.find((f: any) => f.title.toLowerCase().includes("rear"))
      ?.status
  ).toBe("pass");
  return { revision: project.revision };
});
await test("Report persists and requires explicit approval before sharing", async () => {
  const r = await json(ctx, `/projects/${project.id}/reports`, "POST", {}, 201);
  report = r.report;
  expect(
    (
      await ctx.post(`/api/v1/reports/${report.id}/share`, { data: {} })
    ).status()
  ).toBe(422);
  await json(ctx, `/reports/${report.id}/approve`, "POST", {});
  const shared = await json(
    ctx,
    `/reports/${report.id}/share`,
    "POST",
    { expiresInDays: 7 },
    201
  );
  token = shared.url.split("/").pop();
  return { reportId: report.id, sharePath: `/r/${token}` };
});
await test("Private report link exposes only report-scoped findings", async () => {
  const anon = await request.newContext({ baseURL: base });
  const r = await json(anon, `/share/${token}`);
  expect(r.report.id).toBe(report.id);
  expect(r.findings.length).toBeGreaterThan(0);
  expect(r.project.revisions).toBeUndefined();
  expect(r.project.submissions).toBeUndefined();
  expect(r.project.reports).toBeUndefined();
  expect(JSON.stringify(r)).not.toContain("fileKey");
  const pdf = await anon.get(r.pdfUrl);
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await anon.dispose();
});
await test("Report PDF opens through authenticated route", async () => {
  const r = await ctx.get(`/api/v1/reports/${report.id}/pdf`);
  expect(r.status()).toBe(200);
  expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
await test("Other organisation cannot read or mutate audit project", async () => {
  const other = await request.newContext({
    baseURL: base,
    extraHTTPHeaders: headers,
  });
  await json(other, "/auth/login", "POST", {
    email: "owner@kalasa.demo",
    password: "Demo@12345",
  });
  expect((await other.get(`/api/v1/projects/${project.id}`)).status()).toBe(
    404
  );
  expect(
    (
      await other.put(`/api/v1/projects/${project.id}/plan`, {
        data: { plan: project.plan },
      })
    ).status()
  ).toBe(404);
  await other.dispose();
});
await test("Fresh session reads persisted project and report", async () => {
  await json(ctx, "/auth/logout", "POST", {});
  expect((await ctx.get("/api/v1/workspace")).status()).toBe(401);
  await json(ctx, "/auth/login", "POST", { email, password: "Audit@12345" });
  const p = await json(ctx, `/projects/${project.id}`);
  expect(p.plan.rearSetback).toBe(1.5);
  expect(p.reports.some((r: any) => r.id === report.id)).toBe(true);
  const ws = await json(ctx, "/workspace");
  expect(ws.reports.some((r: any) => r.id === report.id)).toBe(true);
});

await test("Genuine PDF upload persists privately and bytes can be reopened", async () => {
  const pdf = await new Promise<Buffer>(resolve => {
    const d = new PDFDocument(),
      chunks: Buffer[] = [];
    d.on("data", c => chunks.push(c));
    d.on("end", () => resolve(Buffer.concat(chunks)));
    d.text("Anumati private document persistence audit");
    d.end();
  });
  const r = await ctx.post(`/api/v1/projects/${project.id}/documents`, {
    multipart: {
      file: {
        name: "audit-checklist.pdf",
        mimeType: "application/pdf",
        buffer: pdf,
      },
    },
  });
  expect(r.status(), await r.text()).toBe(201);
  const doc = (await r.json()).document;
  const download = await ctx.get(`/api/v1/documents/${doc.id}/file`);
  expect(download.status()).toBe(200);
  expect((await download.body()).equals(pdf)).toBe(true);
  const anon = await request.newContext({ baseURL: base });
  expect((await anon.get(`/api/v1/documents/${doc.id}/file`)).status()).toBe(
    401
  );
  await anon.dispose();
  return { documentId: doc.id };
});
await test("Disguised PDF upload is rejected before storage", async () => {
  const r = await ctx.post(`/api/v1/projects/${project.id}/documents`, {
    multipart: {
      file: {
        name: "not-a-pdf.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("not a pdf"),
      },
    },
  });
  expect(r.status()).toBe(400);
});
await test("Report link revocation stops anonymous JSON and PDF", async () => {
  await json(ctx, `/reports/${report.id}/revoke`, "POST", {});
  const c = await request.newContext({ baseURL: base });
  expect((await c.get(`/api/v1/share/${token}`)).status()).toBe(404);
  expect((await c.get(`/api/v1/share/${token}/pdf`)).status()).toBe(404);
  await c.dispose();
});
await test("Password reset is single-use and revokes existing sessions", async () => {
  const r = await json(ctx, "/auth/forgot-password", "POST", { email });
  expect(r.demoResetUrl).toContain("/reset-password?token=");
  const token = new URL(r.demoResetUrl, "http://local").searchParams.get(
    "token"
  );
  await json(ctx, "/auth/reset-password", "POST", {
    token,
    password: "Changed@12345",
  });
  expect((await ctx.get("/api/v1/workspace")).status()).toBe(401);
  expect(
    (
      await ctx.post("/api/v1/auth/reset-password", {
        data: { token, password: "Changed@12345" },
      })
    ).status()
  ).toBe(422);
  await json(ctx, "/auth/login", "POST", { email, password: "Changed@12345" });
  return { singleUse: true };
});
await fs.writeFile(
  "docs/flow-audit-results.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      auditAccount: email,
      projectId: project?.id,
      reportId: report?.id,
      sharePath: token ? `/r/${token}` : null,
      shareRevoked: true,
      results,
    },
    null,
    2
  )
);
await ctx.dispose();
console.log(
  `${results.filter(r => r.pass).length}/${results.length} flow checks passed`
);
process.exitCode = results.some(r => !r.pass) ? 1 : 0;

// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { request, expect } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const evidence = JSON.parse(
  await fs.readFile("docs/flow-audit-results.json", "utf8")
);
const ctx = await request.newContext({
  baseURL: base,
  extraHTTPHeaders: { "X-Requested-With": "XMLHttpRequest" },
});
const results: any[] = [];
async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    results.push({ name, pass: true });
    console.log("PASS", name);
  } catch (error) {
    results.push({ name, pass: false, error: String(error) });
    console.error("FAIL", name, error);
  }
}
await test("Fresh login after managed server restart", async () => {
  const r = await ctx.post("/api/v1/auth/login", {
    data: { email: evidence.auditAccount, password: "Changed@12345" },
  });
  expect(r.status()).toBe(200);
});
await test("Project correction, revisions and report persist after restart", async () => {
  const r = await ctx.get(`/api/v1/projects/${evidence.projectId}`);
  expect(r.status()).toBe(200);
  const p = await r.json();
  expect(p.plan.rearSetback).toBe(1.5);
  expect(p.revisions.length).toBeGreaterThan(1);
  expect(p.reports.some((r: any) => r.id === evidence.reportId)).toBe(true);
});
await test("Private report PDF remains readable after restart", async () => {
  const r = await ctx.get(`/api/v1/reports/${evidence.reportId}/pdf`);
  expect(r.status()).toBe(200);
  expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
await test("Uploaded private checklist PDF remains readable after restart", async () => {
  const id = evidence.results.find((r: any) => r.detail?.documentId)?.detail
    .documentId;
  expect(id).toBeTruthy();
  const r = await ctx.get(`/api/v1/documents/${id}/file`);
  expect(r.status()).toBe(200);
  expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
await test("Revoked report link remains revoked after restart", async () => {
  const anon = await request.newContext({ baseURL: base });
  const token = evidence.sharePath.split("/").pop();
  expect((await anon.get(`/api/v1/share/${token}`)).status()).toBe(404);
  await anon.dispose();
});
await fs.writeFile(
  "docs/restart-persistence-results.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      note: "Run after managed runtime generation 3 restarted; audit data created during generation 2.",
      projectId: evidence.projectId,
      results,
    },
    null,
    2
  )
);
await ctx.dispose();
process.exitCode = results.some(r => !r.pass) ? 1 : 0;

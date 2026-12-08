// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, request, expect } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const results: any[] = [];
async function record(name: string, fn: () => Promise<any>) {
  try {
    const detail = await fn();
    results.push({ name, pass: true, detail });
    console.log(`PASS ${name}`);
  } catch (e) {
    results.push({ name, pass: false, error: String(e) });
    console.log(`FAIL ${name}: ${String(e)}`);
  }
}
const demo = await fetch(`${base}/api/v1/demo`).then(r => r.json());
const demoProject = demo.projects[0];
const roles = [
  "owner@rangoli.demo",
  "architect@rangoli.demo",
  "drafter@rangoli.demo",
  "reviewer@rangoli.demo",
  "owner@kalasa.demo",
  "owner@nirmaan.demo",
  "admin@anumati.demo",
];
for (const email of roles)
  await record(`Demo login ${email}`, async () => {
    const ctx = await request.newContext({
      baseURL: base,
      extraHTTPHeaders: { "X-Requested-With": "XMLHttpRequest" },
    });
    const login = await ctx.post("/api/v1/auth/login", {
      data: { email, password: "Demo@12345" },
    });
    expect(login.status()).toBe(200);
    const ws = await ctx.get("/api/v1/workspace");
    expect(ws.status()).toBe(200);
    const data = await ws.json();
    expect(data.user.email).toBe(email);
    if (email.includes("kalasa") || email.includes("nirmaan")) {
      const other = await ctx.get(`/api/v1/projects/${demoProject.id}`);
      expect(other.status()).toBe(404);
    }
    if (email.startsWith("reviewer") || email.startsWith("admin")) {
      const write = await ctx.post("/api/v1/projects", {
        data: {
          name: "Forbidden audit project",
          clientName: "Audit",
          location: "Bengaluru",
          plotArea: 120,
          roadWidth: 9,
          use: "residential",
          jurisdiction: "Bengaluru",
        },
      });
      expect(write.status()).toBe(403);
    }
    await ctx.dispose();
    return { workspace: data.org.name, projects: data.projects.length };
  });
await record("Invalid password rejected", async () => {
  const c = await request.newContext({
    baseURL: base,
    extraHTTPHeaders: { "X-Requested-With": "XMLHttpRequest" },
  });
  const r = await c.post("/api/v1/auth/login", {
    data: { email: "not-a-user@example.demo", password: "Wrong@12345" },
  });
  expect(r.status()).toBe(401);
  await c.dispose();
});
await record("Public writes require authentication", async () => {
  const c = await request.newContext({
    baseURL: base,
    extraHTTPHeaders: { "X-Requested-With": "XMLHttpRequest" },
  });
  const r = await c.post("/api/v1/projects", {
    data: { name: "Unowned project" },
  });
  expect(r.status()).toBe(401);
  await c.dispose();
});
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
await record("Dashboard project navigation and command menu", async () => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${base}/app`, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Search workspace", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search projects, pages or actions" })
    .fill(demoProject.name);
  await page.getByRole("dialog").getByRole("link").first().click();
  await expect(page).toHaveURL(new RegExp(demoProject.id));
  await expect(page.locator(".workspace-tabs")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: demoProject.name, exact: true })
  ).toBeVisible();
  for (const tab of [
    "Drawings",
    "Plan data",
    "Checks",
    "Envelope",
    "Documents",
    "Revisions",
    "Submission",
    "Deviation",
    "Activity",
    "Overview",
  ]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await expect(page.locator(".workspace-content")).toBeVisible();
    await expect(page.locator(".workspace-tab-active")).toHaveText(tab);
  }
  expect(errors).toEqual([]);
  await context.close();
});
await record("Phone navigation and theme toggle", async () => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(`${base}/app`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/projects/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  ).toBe(true);
  await context.close();
});
await record(
  "Public share routes the real token and opens its PDF on a phone",
  async () => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const sharedRequests: string[] = [];
    page.on("request", r => {
      if (r.url().includes("/api/v1/share/")) sharedRequests.push(r.url());
    });
    await page.goto(`${base}/r/anumati-demo-share-2026`, {
      waitUntil: "networkidle",
    });
    const link = page.getByRole("link", { name: "Download report (PDF)" });
    await expect(link).toBeVisible();
    expect(
      sharedRequests.some(url => url.endsWith("/share/anumati-demo-share-2026"))
    ).toBe(true);
    expect(sharedRequests.some(url => url.includes("undefined"))).toBe(false);
    const response = await context.request.get(
      new URL((await link.getAttribute("href"))!, base).href
    );
    expect(response.status()).toBe(200);
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    await context.close();
  }
);
await browser.close();
await fs.writeFile(
  "docs/click-audit-results.json",
  JSON.stringify(results, null, 2)
);
console.log(
  `${results.filter(r => r.pass).length}/${results.length} feature checks passed`
);
process.exitCode = results.some(r => !r.pass) ? 1 : 0;

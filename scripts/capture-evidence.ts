// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
await fs.mkdir("docs/evidence", { recursive: true });
const demo = await fetch(`${base}/api/v1/demo`).then(r => r.json());
const p =
  demo.projects.find((p: any) => p.name.startsWith("30")) || demo.projects[0];
const report =
  demo.reports?.find((r: any) => r.projectId === p.id) || demo.reports?.[0];
const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
  ],
});
const results: any[] = [];
const captures = [
  ["landing-hero", "/"],
  ["dashboard", "/app"],
  ["drawing-viewer", `/app/projects/${p.id}?tab=drawings`],
  ["findings", `/app/projects/${p.id}?tab=checks`],
  ["checklist", `/app/projects/${p.id}?tab=documents`],
  ["envelope-fallback", `/app/projects/${p.id}?tab=envelope`],
  ["report", `/app/reports/${report?.id}`],
  ["design-system", "/app/design-system"],
];
for (const theme of ["light", "dark"]) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await context.addInitScript(
    theme => localStorage.setItem("anumati-theme", theme),
    theme
  );
  for (const [name, path] of captures) {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (path.includes(`/app/projects/${p.id}`))
      await expect(
        page.getByRole("heading", { name: p.name, exact: true })
      ).toBeVisible();
    if (name === "findings") {
      await page
        .locator(".workspace-finding-card")
        .filter({
          has: page.getByRole("heading", { name: "Rear setback", exact: true }),
        })
        .getByRole("button", { name: "Focus schematic" })
        .click();
    }
    await page.screenshot({
      path: `docs/evidence/${name}-${theme}.png`,
      fullPage: true,
    });
    results.push({ name, theme, path, errors });
    console.log(`Captured ${name} ${theme}`);
    await page.close();
  }
  await context.close();
}
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const phone = await mobile.newPage();
await phone.goto(`${base}/r/anumati-demo-share-2026`, {
  waitUntil: "networkidle",
});
await expect(
  phone.getByRole("link", { name: "Download report (PDF)" })
).toBeVisible();
await phone.screenshot({
  path: "docs/evidence/shared-report-phone.png",
  fullPage: true,
});
await mobile.close();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", e => errors.push(e.message));
await page.goto(`${base}/app/projects/${p.id}?tab=envelope`, {
  waitUntil: "networkidle",
});
await expect(page.locator(".envelope-scene canvas")).toBeVisible({
  timeout: 30000,
});
await page.getByRole("button", { name: "Show front envelope view" }).click();
await page.screenshot({
  path: "docs/evidence/envelope-3d.png",
  fullPage: true,
});
await page.getByRole("button", { name: "Show top envelope view" }).click();
await page.getByRole("button", { name: "Show side envelope view" }).click();
await page.getByRole("button", { name: "Show reset envelope view" }).click();
results.push({
  name: "3D WebGL and camera controls",
  errors,
  canvas: await page.locator(".envelope-scene canvas").count(),
});
console.log(`3D camera controls tested, page errors=${errors.length}`);
await context.close();
await browser.close();
await fs.writeFile(
  "docs/evidence-results.json",
  JSON.stringify(results, null, 2)
);
if (results.some(r => r.errors.length)) process.exitCode = 1;

// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.AUDIT_URL || "http://localhost:3000";
const results: { name: string; pass: boolean; error?: string }[] = [];
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
await fs.mkdir("docs/evidence/routing", { recursive: true });
async function record(name: string, run: () => Promise<void>) {
  try {
    await run();
    results.push({ name, pass: true });
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push({ name, pass: false, error: String(error) });
    console.log(`FAIL ${name}: ${String(error)}`);
  }
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors: string[] = [];
  const workspaceRequests: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (/\/api\/v1\/(demo|workspace)(\?|$)/.test(request.url()))
      workspaceRequests.push(request.url());
  });
  await record(
    `${width}: root renders landing and internal video without workspace fetch`,
    async () => {
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      await expect(page.locator(".landing-hero")).toBeVisible();
      await expect(page.locator(".app-layout")).toHaveCount(0);
      await expect(
        page.locator(".workflow-video video source")
      ).toHaveAttribute("src", "/videos/anumati-workflow-30s.mp4");
      expect(
        await page
          .locator(".landing-hero")
          .evaluate(el =>
            el.nextElementSibling?.classList.contains("workflow-video")
          )
      ).toBe(true);
      expect(workspaceRequests).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        )
      ).toBe(true);
      await page.screenshot({
        path: `docs/evidence/routing/landing-${width}.png`,
      });
    }
  );
  await record(
    `${width}: legacy about redirects to canonical landing`,
    async () => {
      await page.goto(`${base}/about`, { waitUntil: "networkidle" });
      await expect(page).toHaveURL(`${base}/`);
      await expect(page.locator(".landing-hero")).toBeVisible();
    }
  );
  await record(
    `${width}: demo enters dashboard and home returns to landing`,
    async () => {
      await page
        .locator(".landing-hero")
        .getByRole("link", { name: "Try the demo" })
        .click();
      await expect(page).toHaveURL(`${base}/app`);
      await expect(page.locator(".app-layout")).toBeVisible();
      await expect(page.locator(".main-nav a[href='/app']")).toHaveClass(
        /active/
      );
      if (width > 540) await page.locator(".sidebar-brand .brand").click();
      else await page.goBack({ waitUntil: "networkidle" });
      await expect(page).toHaveURL(`${base}/`);
      await expect(page.locator(".landing-hero")).toBeVisible();
    }
  );
  await record(`${width}: sample-plan link opens projects`, async () => {
    await page.getByRole("link", { name: "Check a sample plan" }).click();
    await expect(page).toHaveURL(`${base}/app/projects`);
    await expect(page.locator(".app-layout")).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page).toHaveURL(`${base}/app/projects`);
    await expect(page.locator(".app-layout")).toBeVisible();
  });
  await record(
    `${width}: direct dashboard route survives refresh`,
    async () => {
      await page.goto(`${base}/app`, { waitUntil: "networkidle" });
      await expect(page.locator(".app-layout")).toBeVisible();
      await page.reload({ waitUntil: "networkidle" });
      await expect(page.locator(".main-nav a[href='/app']")).toHaveClass(
        /active/
      );
      await expect(page.locator(".landing-hero")).toHaveCount(0);
    }
  );
  await record(
    `${width}: sign-in enters app but authenticated root remains landing`,
    async () => {
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      await page
        .locator(".landing header")
        .getByRole("link", { name: "Sign in" })
        .click();
      await expect(page).toHaveURL(`${base}/login`);
      await page.getByLabel("Email address").fill("owner@rangoli.demo");
      await page.getByLabel("Password", { exact: true }).fill("Demo@12345");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await expect(page).toHaveURL(`${base}/app`);
      await expect(page.locator(".app-layout")).toBeVisible();
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      await expect(page.locator(".landing-hero")).toBeVisible();
      await expect(page).toHaveURL(`${base}/`);
    }
  );
  await record(`${width}: no runtime page errors`, async () => {
    expect(errors).toEqual([]);
  });
  await context.close();
}
await browser.close();
await fs.writeFile(
  "docs/routing-audit.json",
  JSON.stringify({ runAt: new Date().toISOString(), results }, null, 2) + "\n"
);
console.log(
  `${results.filter(result => result.pass).length}/${results.length} routing checks passed`
);
process.exitCode = results.some(result => !result.pass) ? 1 : 0;

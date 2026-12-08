// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
await fs.mkdir("docs/recordings", { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: "docs/recordings", size: { width: 1280, height: 800 } },
  reducedMotion: "reduce",
});
const id = Date.now().toString(36);
const signup = await context.request.post(`${base}/api/v1/auth/signup`, {
  headers: { "X-Requested-With": "XMLHttpRequest" },
  data: {
    name: "Workflow Reviewer",
    email: `record-${id}@example.demo`,
    password: "Recording@12345",
    organizationName: `Recording Practice ${id}`,
    jurisdiction: "Bengaluru",
  },
});
expect(signup.status()).toBe(201);
const created = await context.request.post(`${base}/api/v1/projects`, {
  headers: { "X-Requested-With": "XMLHttpRequest" },
  data: {
    name: "Courtyard residence · DXF review",
    clientName: "Sample client",
    location: "Bengaluru",
    plotArea: 111.484,
    roadWidth: 9,
    use: "residential",
    jurisdiction: "Bengaluru",
  },
});
expect(created.status()).toBe(201);
const project = await created.json();
const page = await context.newPage();
page.setDefaultTimeout(15000);
const errors: string[] = [];
page.on("pageerror", e => errors.push(e.message));
await page.goto(`${base}/app/projects/${project.id}?tab=drawings`, {
  waitUntil: "networkidle",
});
await page.getByText("Read the geometry before the rule").waitFor();
await page.waitForTimeout(1000);
await Promise.all([
  page.waitForResponse(
    r =>
      r.url().endsWith("/drawings") &&
      r.request().method() === "POST" &&
      r.status() === 201
  ),
  page
    .locator("input[type=file]")
    .setInputFiles("client/public/samples/courtyard-house.dxf"),
]);
await page.getByText(/courtyard-house.dxf uploaded and parsed/).waitFor();
await page.waitForTimeout(700);
await page.getByRole("button", { name: "Checks", exact: true }).click();
await Promise.all([
  page.waitForResponse(
    r =>
      r.url().endsWith("/checks") &&
      r.request().method() === "POST" &&
      r.status() === 201
  ),
  page.getByRole("button", { name: "Re-run check", exact: true }).click(),
]);
let rear = page.locator(".workspace-finding-card").filter({
  has: page.getByRole("heading", { name: "Rear setback", exact: true }),
});
await expect(rear.getByText("Fail", { exact: true })).toBeVisible();
await rear.scrollIntoViewIfNeeded();
await rear.getByRole("button", { name: "Focus schematic" }).click();
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Plan data", exact: true }).click();
await page.getByLabel(/Rear setback/).fill("1.5");
await Promise.all([
  page.waitForResponse(
    r =>
      r.url().endsWith("/plan") &&
      r.request().method() === "PUT" &&
      r.status() === 200
  ),
  page.getByRole("button", { name: "Save plan data" }).click(),
]);
await page.waitForTimeout(500);
await page.getByRole("button", { name: "Checks", exact: true }).click();
await Promise.all([
  page.waitForResponse(
    r =>
      r.url().endsWith("/checks") &&
      r.request().method() === "POST" &&
      r.status() === 201
  ),
  page.getByRole("button", { name: "Re-run check", exact: true }).click(),
]);
rear = page.locator(".workspace-finding-card").filter({
  has: page.getByRole("heading", { name: "Rear setback", exact: true }),
});
await expect(rear.getByText("Pass", { exact: true })).toBeVisible();
await rear.scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
const video = page.video()!;
await context.close();
await video.saveAs("docs/recordings/dxf-upload-to-fix.webm");
console.log("DXF upload -> fail -> plan correction -> pass recorded");
const landing = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: "docs/recordings", size: { width: 1280, height: 800 } },
});
const story = await landing.newPage();
await story.goto(`${base}/`, { waitUntil: "networkidle" });
await story.waitForTimeout(1000);
await story.evaluate(() => window.scrollTo({ top: 700, behavior: "smooth" }));
await story.waitForTimeout(1400);
await story.evaluate(() =>
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })
);
await story.waitForTimeout(1200);
await story.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await story.waitForTimeout(1000);
const storyVideo = story.video()!;
await landing.close();
await storyVideo.saveAs("docs/recordings/marketing-walkthrough.webm");
await browser.close();
await fs.writeFile(
  "docs/recordings/manifest.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      projectId: project.id,
      pageErrors: errors,
      recordings: [
        {
          file: "dxf-upload-to-fix.webm",
          scope:
            "Actual DXF upload, check failure, numeric correction and passing rear setback",
        },
        {
          file: "marketing-walkthrough.webm",
          scope:
            "Implemented landing page only; the requested full scroll story is not implemented",
        },
      ],
    },
    null,
    2
  )
);
expect(errors).toEqual([]);

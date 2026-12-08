// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
  ],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", e => errors.push(e.message));
await page.goto(
  "http://localhost:3000/app/projects/51a7cc50-5bc1-4bd7-afce-0169eae93919?tab=envelope",
  { waitUntil: "networkidle" }
);
await expect(page.locator(".envelope-scene canvas")).toBeVisible({
  timeout: 30000,
});
for (const view of ["front", "top", "side", "reset"]) {
  await page
    .getByRole("button", { name: `Show ${view} envelope view` })
    .click();
  await page.waitForTimeout(900);
  await page
    .locator(".envelope-scene__stage")
    .screenshot({ path: `docs/evidence/envelope-3d-${view}.png` });
}
await page.evaluate(() => {
  (document.activeElement as HTMLElement)?.blur();
  window.scrollTo(0, 0);
});
await page.screenshot({
  path: "docs/evidence/envelope-3d.png",
  fullPage: true,
});
await fs.writeFile(
  "docs/envelope-visual-results.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      scope:
        "SwiftShader WebGL, bounded camera fit, front/top/side/reset captures; not real-device performance.",
      errors,
      canvas: await page.locator(".envelope-scene canvas").count(),
    },
    null,
    2
  )
);
await context.close();
await browser.close();
expect(errors).toEqual([]);

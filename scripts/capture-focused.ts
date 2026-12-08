// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
for (const theme of ["light", "dark"]) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await context.addInitScript(
    t => localStorage.setItem("anumati-theme", t),
    theme
  );
  const page = await context.newPage();
  await page.goto(
    "http://localhost:3000/app/projects/51a7cc50-5bc1-4bd7-afce-0169eae93919?tab=checks",
    { waitUntil: "networkidle" }
  );
  await page
    .locator(".workspace-finding-card")
    .filter({
      has: page.getByRole("heading", { name: "Rear setback", exact: true }),
    })
    .getByRole("button", { name: "Focus schematic" })
    .click();
  await page.evaluate(() => {
    (document.activeElement as HTMLElement)?.blur();
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(200);
  await page.screenshot({
    path: `docs/evidence/findings-${theme}.png`,
    fullPage: true,
  });
  await page.screenshot({
    path: `docs/evidence/drawing-viewer-focused-${theme}.png`,
    fullPage: true,
  });
  await context.close();
}
await browser.close();

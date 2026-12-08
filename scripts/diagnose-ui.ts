// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const base = "http://localhost:3000";
const results: any[] = [];
for (const [route, width] of [
  ["/", 768],
  ["/app/projects/51a7cc50-5bc1-4bd7-afce-0169eae93919?tab=drawings", 1440],
  ["/app/projects/51a7cc50-5bc1-4bd7-afce-0169eae93919?tab=revisions", 360],
]) {
  const context = await browser.newContext({
    viewport: { width: Number(width), height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(base + route, { waitUntil: "networkidle" });
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  results.push({
    route,
    width,
    violations: axe.violations.map(v => ({
      id: v.id,
      nodes: v.nodes.map(n => ({
        html: n.html,
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  });
  await context.close();
}
await browser.close();
await fs.writeFile(
  "docs/ui-diagnostics.json",
  JSON.stringify(results, null, 2)
);
console.log(JSON.stringify(results, null, 2));

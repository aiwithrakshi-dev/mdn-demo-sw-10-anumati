// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const quick = process.argv.includes("--quick");
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const sizes = quick
  ? [
      [1440, 900],
      [390, 844],
    ]
  : [
      [360, 740],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ];
const demo = await fetch(`${base}/api/v1/demo`).then(r => r.json());
const projectId =
  demo.projects?.find((p: any) => p.status === "needs_fixes")?.id ||
  demo.projects?.[0]?.id;
const routes = [
  "/",
  "/app/projects",
  "/app/checks",
  "/app/reports",
  "/app/rule-packs",
  "/app/settings",
  "/app/design-system",
  "/login",
  "/app",
  `/app/projects/${projectId}`,
  `/app/projects/${projectId}?tab=checks`,
  `/app/projects/${projectId}?tab=documents`,
  `/app/projects/${projectId}?tab=envelope`,
  ...[
    "drawings",
    "plan",
    "revisions",
    "submission",
    "queries",
    "deviation",
    "activity",
  ].map(tab => `/app/projects/${projectId}?tab=${tab}`),
  "/app/activity",
  "/signup",
  "/forgot-password",
  "/reset-password?token=invalid",
  "/r/anumati-demo-share-2026",
  ...(demo.reports?.length ? [`/app/reports/${demo.reports[0].id}`] : []),
];
await fs.mkdir("docs/screenshots", { recursive: true });
const results: any[] = [];
const queue = ["light", "dark"].flatMap(theme =>
  sizes.map(([width, height]) => ({ theme, width, height }))
);
async function worker() {
  while (queue.length) {
    const { theme, width, height } = queue.shift()!;
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await context.addInitScript(
      value => localStorage.setItem("anumati-theme", value),
      theme
    );
    const page = await context.newPage();
    let errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    for (const [index, route] of routes.entries()) {
      errors = [];
      if (index === 0)
        await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      else {
        await page.evaluate(route => {
          history.pushState({}, "", route);
          dispatchEvent(new PopStateEvent("popstate"));
        }, route);
        await page.waitForTimeout(150);
        await page.waitForLoadState("networkidle");
      }
      if (route.includes(`/app/projects/${projectId}`))
        await page
          .getByRole("heading", {
            name: demo.projects.find((p: any) => p.id === projectId).name,
            exact: true,
          })
          .waitFor({ state: "visible", timeout: 15000 });
      await page
        .locator(".skeleton")
        .first()
        .waitFor({ state: "hidden", timeout: 15000 })
        .catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      );
      const horizontal = await page.evaluate(() =>
        Array.from(document.querySelectorAll("main *"))
          .filter(el => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.right > innerWidth + 2 &&
              getComputedStyle(el).position !== "absolute" &&
              !el.closest(
                ".table-wrap,.project-board,.workspace-tabs,.settings-nav"
              )
            );
          })
          .slice(0, 8)
          .map(el => ({
            tag: el.tagName,
            cls: el.className,
            text: el.textContent?.slice(0, 60),
          }))
      );
      const axe = true
        ? await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        : null;
      const name = `${route.replaceAll(/[^a-zA-Z0-9]/g, "_") || "dashboard"}-${width}-${theme}`;
      await page.screenshot({
        path: `docs/screenshots/${name}.png`,
        fullPage: true,
      });
      results.push({
        route,
        width,
        height,
        theme,
        overflow,
        horizontal,
        errors,
        axe:
          axe?.violations.map(v => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
            help: v.help,
          })) || [],
      });
      console.log(
        `${theme} ${width} ${route}: overflow=${overflow}, errors=${errors.length}, axe=${axe?.violations.length || 0}`
      );
      await fs.writeFile(
        "docs/ui-audit-results.json",
        JSON.stringify(results, null, 2)
      );
    }
    await context.close();
  }
}
await Promise.all(Array.from({ length: 3 }, () => worker()));
await browser.close();
await fs.writeFile(
  "docs/ui-audit-results.json",
  JSON.stringify(results, null, 2)
);
const failed = results.filter(
  r =>
    r.overflow ||
    r.horizontal.length ||
    r.errors.length ||
    r.axe.some((v: any) => ["serious", "critical"].includes(v.impact))
);
console.log(
  `RESULT: ${results.length} captures, ${failed.length} route/viewport/theme results need attention.`
);
process.exitCode = failed.length ? 1 : 0;

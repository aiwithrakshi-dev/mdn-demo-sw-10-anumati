// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.AUDIT_URL || "http://localhost:3000";
const shareToken = process.env.AUDIT_SHARE_TOKEN || "anumati-demo-share-2026";
const results: { name: string; pass: boolean; error?: string }[] = [];
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});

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
] as const) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const credit = page.getByRole("contentinfo", {
    name: "Website attribution",
  });
  const assertCredit = async () => {
    await expect(credit).toBeVisible();
    await expect(credit).toContainText("Designed and developed by");
    await expect(
      credit.getByRole("link", { name: "MyDesignNexus" })
    ).toHaveAttribute("href", "https://www.mydesignnexus.in/");
    const contact = credit.getByRole("link", {
      name: "Contact us on WhatsApp: +91 8861 241984",
    });
    await expect(contact).toHaveAttribute("href", "https://wa.me/918861241984");
    await expect(contact).toContainText("+91 8861 241984");
    await expect(contact).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      await contact.evaluate(el => el.getBoundingClientRect().height)
    ).toBeGreaterThanOrEqual(48);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
    expect(
      await credit.evaluate(element => getComputedStyle(element).position)
    ).toBe("static");
    expect(
      await credit.evaluate(element => {
        const link = element.querySelector("a");
        return Boolean(link && link.getAttribute("target") === "_blank");
      })
    ).toBe(true);
  };

  await record(`${width}: landing credit`, async () => {
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".landing-hero")).toBeVisible();
    await assertCredit();
  });
  await record(`${width}: login credit`, async () => {
    await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".auth-page")).toBeVisible();
    await assertCredit();
  });
  await record(
    `${width}: app credit and phone-clearance contract`,
    async () => {
      await page.goto(`${base}/app`, { waitUntil: "domcontentloaded" });
      await expect(page.locator(".app-layout")).toBeVisible();
      await assertCredit();
      if (width <= 540) {
        expect(
          await credit.evaluate(
            element =>
              Number.parseFloat(getComputedStyle(element).paddingBottom) >= 80
          )
        ).toBe(true);
      }
    }
  );
  await record(`${width}: shared-report credit`, async () => {
    await page.goto(`${base}/r/${shareToken}`, {
      waitUntil: "domcontentloaded",
    });
    await assertCredit();
  });
  await record(`${width}: 404 credit`, async () => {
    await page.goto(`${base}/404`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await assertCredit();
  });

  await context.close();
}

await browser.close();
await fs.mkdir("docs/evidence/attribution", { recursive: true });
await fs.writeFile(
  "docs/evidence/attribution/audit.json",
  JSON.stringify({ runAt: new Date().toISOString(), results }, null, 2) + "\n"
);
console.log(
  `${results.filter(result => result.pass).length}/${results.length} attribution checks passed`
);
process.exitCode = results.some(result => !result.pass) ? 1 : 0;

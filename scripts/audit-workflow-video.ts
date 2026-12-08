// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const results: any[] = [];
await fs.mkdir("docs/evidence/workflow-video", { recursive: true });
for (const theme of ["light", "dark"]) {
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await context.addInitScript(
      t => localStorage.setItem("anumati-theme", t),
      theme
    );
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await expect(page.locator(".workflow-video")).toBeVisible();
    expect(
      await page
        .locator(".landing-hero")
        .evaluate(el =>
          el.nextElementSibling?.classList.contains("workflow-video")
        )
    ).toBe(true);
    await page.locator(".workflow-video").scrollIntoViewIfNeeded();
    const video = page.locator(".workflow-video video");
    await expect
      .poll(() => video.evaluate(v => (v as HTMLVideoElement).readyState))
      .toBeGreaterThanOrEqual(1);
    const info = await video.evaluate(v => {
      const m = v as HTMLVideoElement;
      return {
        duration: m.duration,
        paused: m.paused,
        muted: m.muted,
        loop: m.loop,
        controls: m.controls,
        inline: m.playsInline,
        src: m.currentSrc,
      };
    });
    expect(info.duration).toBeCloseTo(30, 1);
    expect(info.paused).toBe(true);
    expect(info.muted && info.loop && info.controls && info.inline).toBe(true);
    expect(info.src).toContain("/videos/anumati-workflow-30s.mp4");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      )
    ).toBe(true);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    await page.screenshot({
      path: `docs/evidence/workflow-video/${width}-${theme}.png`,
      fullPage: true,
    });
    if (width === 1440 || width === 390) {
      await page.locator(".workflow-video").screenshot({
        path: `docs/evidence/workflow-video/section-${width}-${theme}.png`,
      });
    }
    results.push({
      name: "responsive/reduced-motion",
      width,
      height,
      theme,
      info,
      errors,
      axe: axe.violations.map(v => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
      })),
    });
    expect(errors).toEqual([]);
    expect(axe.violations).toEqual([]);
    console.log(`Responsive ${width} ${theme}: pass`);
    await context.close();
  }
}
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const video = page.locator(".workflow-video video");
  await video.scrollIntoViewIfNeeded();
  await expect
    .poll(() => video.evaluate(v => !(v as HTMLVideoElement).paused))
    .toBe(true);
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause walkthrough video" }).click();
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).paused))
    .toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await video.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(await video.evaluate(v => (v as HTMLVideoElement).paused)).toBe(true);
  for (const hidden of [true, false]) {
    await page.evaluate(value => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    await page.waitForTimeout(150);
  }
  expect(await video.evaluate(v => (v as HTMLVideoElement).paused)).toBe(true);
  const finding = page.getByRole("button", {
    name: "Watch: Understand the finding",
  });
  await finding.focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime))
    .toBeGreaterThanOrEqual(18);
  expect(
    await video.evaluate(v => (v as HTMLVideoElement).currentTime)
  ).toBeLessThan(20);
  await page
    .getByRole("button", { name: "Watch: Fix it. Check again." })
    .click();
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime))
    .toBeGreaterThanOrEqual(20);
  await expect
    .poll(() => video.evaluate(v => !(v as HTMLVideoElement).paused))
    .toBe(true);
  await expect
    .poll(() =>
      video.evaluate(
        v => (v as HTMLVideoElement).textTracks[0]?.cues?.length ?? 0
      )
    )
    .toBe(6);
  await video.evaluate(v => {
    (v as HTMLVideoElement).currentTime = 29.8;
  });
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime))
    .toBeLessThan(2);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => video.evaluate(v => (v as HTMLVideoElement).paused))
    .toBe(true);
  results.push({
    name: "autoplay/manual pause persistence/keyboard and pointer chapter seek/captions/loop/offscreen pause",
    width,
    height,
    pass: true,
  });
  await context.close();
}
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.locator(".workflow-video video").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: "Play walkthrough video" }).click();
await expect
  .poll(() =>
    page
      .locator(".workflow-video video")
      .evaluate(v => !(v as HTMLVideoElement).paused)
  )
  .toBe(true);
await page.getByText("Read the walkthrough", { exact: true }).click();
await expect(page.locator(".workflow-video details")).toHaveAttribute(
  "open",
  ""
);
results.push({ name: "reduced-motion manual play and transcript", pass: true });
await context.close();
const fallback = await browser.newContext({
  viewport: { width: 390, height: 844 },
});
await fallback.route("**/videos/anumati-workflow-30s.mp4", route =>
  route.abort()
);
const fallbackPage = await fallback.newPage();
await fallbackPage.goto(`${base}/`, { waitUntil: "networkidle" });
await expect(
  fallbackPage
    .getByRole("status")
    .filter({ hasText: "The walkthrough could not load" })
).toBeVisible();
await expect(
  fallbackPage.getByRole("link", { name: "Open recorded walkthrough" })
).toHaveAttribute("href", "/videos/anumati-workflow-30s.mp4");
await expect(
  fallbackPage.getByRole("button", { name: "Watch: Upload your drawing" })
).toBeDisabled();
results.push({
  name: "media-error fallback with direct link and disabled seek controls",
  pass: true,
});
await fallback.close();
for (const width of [1440, 390]) {
  const soundContext = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  const soundPage = await soundContext.newPage();
  await soundPage.goto(`${base}/`, { waitUntil: "networkidle" });
  const media = soundPage.locator(".workflow-video video");
  await media.scrollIntoViewIfNeeded();
  expect(await media.evaluate(v => (v as HTMLVideoElement).muted)).toBe(true);
  await soundPage
    .getByRole("button", { name: "Turn walkthrough sound on" })
    .click();
  expect(await media.evaluate(v => (v as HTMLVideoElement).muted)).toBe(false);
  await expect(
    soundPage.getByRole("button", { name: "Mute walkthrough audio" })
  ).toHaveAttribute("aria-pressed", "true");
  await media.evaluate(v => {
    (v as HTMLVideoElement).muted = true;
  });
  await expect(
    soundPage.getByRole("button", { name: "Turn walkthrough sound on" })
  ).toHaveAttribute("aria-pressed", "false");
  const tour = soundPage.getByRole("link", {
    name: "Watch the full narrated feature tour",
  });
  await expect(tour).toHaveAttribute(
    "href",
    "/videos/anumati-feature-tour.mp4"
  );
  const response = await soundContext.request.get(
    `${base}/videos/anumati-feature-tour.mp4`,
    { headers: { Range: "bytes=0-1023" } }
  );
  expect(response.status()).toBe(206);
  results.push({
    name: "narration opt-in/native mute synchronization/internal full-tour seek",
    width,
    pass: true,
  });
  await soundContext.close();
}
await browser.close();
await fs.writeFile(
  "docs/workflow-video-audit.json",
  JSON.stringify({ runAt: new Date().toISOString(), results }, null, 2)
);
console.log(`${results.length} targeted walkthrough checks passed`);

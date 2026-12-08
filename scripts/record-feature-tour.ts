// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/
import { chromium, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
const base = process.env.AUDIT_URL || "http://localhost:3000";
const work = "/home/ubuntu/anumati/docs/media-work";
const data = await fetch(`${base}/api/v1/demo`).then(r => r.json());
const project = data.projects.find((p: any) => p.name.startsWith("30")) || data.projects[0];
const id = project.id;
const report = data.reports[0];
const tab = (name: string) => `/app/projects/${id}?tab=${name}`;
const chapters = [
  {id: "dashboard", shots: [{route: "/", seconds: 5}, {route: "/app", seconds: 0}]},
  {id: "projects", shots: [{route: "/app/projects", seconds: 4}, {route: tab("overview"), seconds: 0}]},
  {id: "drawings", shots: [{route: tab("drawings"), seconds: 8}, {route: tab("plan"), seconds: 0}]},
  {id: "checks", shots: [{route: tab("checks"), seconds: 0}]},
  {id: "envelope", shots: [{route: tab("envelope"), seconds: 0}]},
  {id: "documents", shots: [{route: tab("documents"), seconds: 0}]},
  {id: "reports", shots: [{route: `/app/reports/${report.id}`, seconds: 8}, {route: "/r/anumati-demo-share-2026", seconds: 0}]},
  {id: "rules", shots: [{route: "/app/rule-packs", seconds: 6}, {route: tab("submission"), seconds: 0}]},
  {id: "settings", shots: [{route: "/app/activity", seconds: 4}, {route: "/app/settings", seconds: 5}, {route: "/login", seconds: 0}]},
  {id: "limits", shots: [{route: tab("revisions"), seconds: 4}, {route: tab("queries"), seconds: 4}, {route: tab("deviation"), seconds: 4}, {route: "/", seconds: 0}]},
];
await fs.mkdir(`${work}/tour-raw`, {recursive: true});
const browser = await chromium.launch({headless: true, args: ["--no-sandbox"]});
const manifest: any = {runAt: new Date().toISOString(), projectId: id, reportId: report.id, chapters: []};
let timeline = 0;
for (const chapter of chapters) {
  const wav = `${work}/tour-${chapter.id}.wav`;
  const spokenDuration = Number(execFileSync("ffprobe", ["-v","error","-show_entries","format=duration","-of","csv=p=0",wav], {encoding: "utf8"}).trim());
  const length = Math.ceil((spokenDuration + 0.8) * 25) / 25;
  const shots: any[] = [];
  let used = 0;
  for (let index = 0; index < chapter.shots.length; index++) {
    const shot = chapter.shots[index];
    const seconds = shot.seconds || length - used;
    const context = await browser.newContext({viewport: {width: 1280, height: 800}, reducedMotion: "reduce", recordVideo: {dir: `${work}/tour-raw`, size: {width:1280,height:800}}});
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base + shot.route, {waitUntil: "networkidle"});
    if (shot.route.includes("?tab=")) await expect(page.locator(".workspace-content")).toBeVisible();
    else if (shot.route === "/") await expect(page.locator(".landing-hero")).toBeVisible();
    else if (shot.route === "/login") await expect(page.locator(".auth-page")).toBeVisible();
    else if (shot.route.startsWith("/r/")) await expect(page.getByRole("link", {name:"Download report (PDF)"})).toBeVisible();
    else await expect(page.locator(".app-layout")).toBeVisible();
    await page.waitForTimeout(250);
    await page.screenshot({path: `${work}/tour-${chapter.id}-${index}.jpg`});
    await page.waitForTimeout(seconds * 1000);
    const video = page.video()!;
    await context.close();
    const path = `${work}/tour-raw/${chapter.id}-${index}.webm`;
    await video.saveAs(path);
    expect(errors).toEqual([]);
    shots.push({route: shot.route, source: path, seconds, chapterStart: used});
    used += seconds;
    console.log(`Recorded ${chapter.id}: ${shot.route} (${seconds.toFixed(2)}s)`, true);
  }
  manifest.chapters.push({id: chapter.id, start: timeline, duration: length, audio: wav, audioDuration: spokenDuration, shots});
  timeline += length;
  await fs.writeFile(`${work}/feature-tour-capture.json`, JSON.stringify(manifest,null,2)+"\n");
}
await browser.close();
manifest.duration = timeline;
await fs.writeFile(`${work}/feature-tour-capture.json`, JSON.stringify(manifest,null,2)+"\n");
console.log(`Feature tour recording complete: ${timeline.toFixed(2)} seconds`);

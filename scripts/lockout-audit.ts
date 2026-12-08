// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { request, expect } from "@playwright/test";
import fs from "node:fs/promises";
const ctx = await request.newContext({
  baseURL: process.env.AUDIT_URL || "http://localhost:3000",
  extraHTTPHeaders: { "X-Requested-With": "XMLHttpRequest" },
});
const email = `lockout-${Date.now()}@example.demo`;
const signup = await ctx.post("/api/v1/auth/signup", {
  data: {
    name: "Lockout Auditor",
    email,
    password: "Audit@12345",
    organizationName: "Security audit practice",
    jurisdiction: "Bengaluru",
  },
});
expect(signup.status()).toBe(201);
await ctx.post("/api/v1/auth/logout", { data: {} });
const statuses: number[] = [];
const messages: string[] = [];
for (let i = 0; i < 6; i++) {
  const r = await ctx.post("/api/v1/auth/login", {
    data: { email, password: "Incorrect@12345" },
  });
  statuses.push(r.status());
  messages.push((await r.json()).error?.message ?? "");
}
expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
expect(statuses[5]).toBe(401);
expect(messages[5]).toContain("locked");
const validWhileLocked = await ctx.post("/api/v1/auth/login", {
  data: { email, password: "Audit@12345" },
});
expect(validWhileLocked.status()).toBe(401);
expect((await validWhileLocked.json()).error.message).toContain("locked");
await fs.writeFile(
  "docs/lockout-results.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      account: email,
      statuses,
      messages,
      validPasswordWhileLocked: validWhileLocked.status(),
      pass: true,
      scope:
        "Six incorrect attempts on a new sacrificial account; sixth returns401 with a locked-account message, and a correct password is also rejected while locked. Fifteen-minute duration is source-inspected, not elapsed-time tested.",
    },
    null,
    2
  )
);
console.log(
  "PASS Five incorrect passwords rejected; sixth blocked by account lockout"
);
await ctx.dispose();

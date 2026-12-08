# Anumati

**MDN-DEMO-SW-10** · demo project by [MyDesignNexus](https://github.com/aiwithrakshi-dev)

| | |
|---|---|
| Demo number | MDN-DEMO-SW-10 |
| Live demo | https://anumati-hhanfpdx.manus.space/ |
| Source archive | https://drive.google.com/file/d/1ig0c4LQGmskoFd87Enoo7sQpEEIW3527/view |
| Platform | manus.im |
| Developer | Rakshith |
| Licence | [MIT](LICENSE) |

---

# Anumati — permit and plan-check copilot

Anumati is a seeded functional demonstration of a permit pre-check workspace for architects and builders. It is **not full production acceptance**, is not an approval system, and has no published/live URL in this snapshot. Checks run against the pinned illustrative Sample pack shown in the UI; verify current notified bylaws, and remember that the authority's decision is final.

## Current status snapshot — 2026-12-03

Verified in the current evidence set:

- `pnpm check` **PASS**.
- `pnpm test` **PASS: 24/24**.
- Production build **PASS**; current bundle measurements are **156.16 KB gzip initial JS** and **250.64 KB gzip lazy events/3D**, so the 220 KB lazy-chunk target is unmet.
- The API flow audit is **PASS: 15/15** within its named signup/project/DXF/check/report/share/isolation/session/file/revoke/reset scope.
- The corrected click audit is **PASS: 12/12** within its limited authentication/basic-navigation scope. It covers all seven seeded logins, invalid-password rejection, dashboard/navigation, phone navigation/theme, and a public share using a real token that opens its PDF.
- A separate sacrificial-account lockout test is **PASS**: five wrong passwords return 401, the sixth returns 401 with the locked-account message, and a correct password is rejected while locked. The 15-minute duration is source-inspected, not elapsed-time tested.
- Managed-runtime restart persistence is **PASS: 5/5** for the named project plan, revisions, report PDF, uploaded private PDF, and revocation cases.
- The populated-route UI audit is **PASS in its narrow automated scope**: 364 captures across 26 routes, seven exact viewports, and two themes; zero document overflow, horizontal spill, captured page errors, or selected axe violations. This is not the full Section 13 audit.
- The actual browser DXF recording passes for the exercised upload/check/correction path (31.8 seconds). The `/about` recording covers the implemented page only (approximately 8–9 seconds), not the requested full marketing scroll story.
- WebGL smoke evidence found one canvas with no page errors across front/top/side/reset captures under SwiftShader. The final targeted recapture after the fit/orientation/face-height/depth-offset/reset fixes also passes visual inspection. This is not real-device performance evidence or a full 3D conformance pass.

The 364-case UI matrix used reduced-motion 2D fallback. Later changes were limited to the 3D scene and were covered by the separate targeted recapture; the full matrix was not rerun for those 3D-only changes.

The earlier 72-case browser baseline is historical and invalidated after fixes for workspace `initialData` semantics, URL-driven project tabs, public-share route matching, invented 2D width/depth, and location/pack display. The current `/r/:token` path and phone/PDF click flow use a real token.

The production gate is **NOT PASS**. The full Section 13 UI audit and Section 14 feature audit remain incomplete: all states, worst cases, clipping/overlap/spacing/token review, manual keyboard/screen-reader/accessibility review, reduced motion, visual regression, expert 9/10 scoring, exhaustive role/endpoint coverage, and other requirements are not proven. Publication is held by the user gate; there is no live URL.

## What is implemented and evidenced

The current demo provides:

- email/password sign-in with seven seeded demo accounts, bcrypt password hashes, cookie sessions, role checks, organisation-scoped project reads/writes, and the exercised lockout behavior;
- signup that creates an authenticated owner and organisation;
- a seeded dashboard, projects list, project creation, project workspace, plan-data editing, deterministic checks, findings, warning acceptance, document upload, report generation/approval, private share links, PDF output, simulated submission records, and a read-only rule-pack list;
- a real ASCII DXF parser for the exercised closed-geometry import path, with aggregate plan values persisted from the parsed drawing;
- a synthetic rectangular SVG/3D presentation derived from aggregate plan values. This is not a full persisted DXF-polygon Envelope implementation;
- private file handling for genuine PDF/JPG/PNG uploads with type sniffing, checklist linkage, signed downloads, and a `503` storage failure rather than a fake success when private storage is unavailable;
- real hashed 30-minute single-use password-reset tokens that revoke existing sessions. Demo reset links are exposed only for `.demo` accounts or when `DEMO_MODE` is enabled; real email delivery is not implemented;
- backend share-link revocation and the Report Detail revoke button; the corrected public share route is exercised by the 12/12 click audit;
- managed database persistence through Drizzle/MySQL and private file storage when provisioned.

The public entry `/` is the marketing landing page, with the 30-second recorded workflow embedded immediately after its hero. The dashboard is at `/app`; `/about` redirects to `/`. Demo/workspace calls to action open `/app`, sample-plan actions open `/app/projects`, and successful sign-in opens `/app`. The video's MP4, poster and English captions are saved in `client/public/videos/`. Playback includes muted inline autoplay/looping, native controls, chapter seeking, a transcript and reduced-motion opt-out. See [recorded workflow details](docs/WORKFLOW_VIDEO.md). This routing update does not imply a new publication.

The deterministic evaluator currently covers **seven rule categories/boundary-tested paths**, not the approximately 40-rule production pack described by the requirements. It does not use `eval`. One repeatable check observed in the latest flow audit took **3,492 ms**, so the requested under-2-second check budget is **unmet for that case**. PDF text tracing/calibration is not implemented. SSE was removed rather than faked: there is no claim of upload/check/notification streaming.

## Setup

### Prerequisites

- Node.js 22 recommended (Vite requires at least Node.js 20.19 or 22.12).
- pnpm 10 (the repository declares `pnpm@10.18.0`).
- A Manus web-app environment with its managed database and built-in/private storage provisioned.

The application uses Manus's managed database through Drizzle/MySQL. **No external DSN, Supabase project, Firebase project, MongoDB/Neon/PlanetScale account, payment service, or API key is required.** Do not paste secret values into this README, the repository, or the browser. Runtime secrets and platform configuration are supplied by the hosting environment.

### Install, migrate, and run

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

The development server honors `PORT` and defaults to `3000`. For a production-style local run:

```bash
pnpm build
pnpm start
```

Migrations are checked in/generated through Drizzle. Startup no longer performs a destructive legacy repair. The idempotent seed skips a nonempty database, and the guarded manual sample fix has already been run for this snapshot; a full transactional seed marker is not present. Do not use an external database connection string.

## Existing scripts and evidence

Only scripts that exist in `package.json` are documented here:

| Command | Purpose | Current evidence |
|---|---|---|
| `pnpm dev` | Development server | Available; not a deployment claim |
| `pnpm build` | Vite client and bundled server build | **PASS** in the current snapshot |
| `pnpm start` | Serve the built application | Available |
| `pnpm db:migrate` | Apply checked-in Drizzle migrations | Available |
| `pnpm db:push` | Generate and apply schema changes | Available; development/schema work only |
| `pnpm check` | TypeScript check | **PASS** in the current snapshot |
| `pnpm test` | Vitest suite | **PASS: 24/24** in the current snapshot |
| `pnpm audit:click` | `scripts/click-audit.ts` | **PASS: 12/12**, limited auth/basic-navigation scope; includes real-token public share/PDF coverage |
| `pnpm audit:ui` | `scripts/ui-audit.ts` | **PASS: 364/364 narrow populated-route matrix**; not the full Section 13 audit |
| flow audit harness | `scripts/flow-audit.ts` / latest JSON result | **PASS: 15/15 API flows**; not comprehensive production acceptance |

An API health `200` only proves that the health route responds. It does **not** prove database readiness, storage readiness, migrations, or production deployment readiness.

## Demo accounts

All seven seeded accounts use the demo password `Demo@12345`:

| Email | Role | Organisation |
|---|---|---|
| `owner@rangoli.demo` | Owner | Rangoli Architects |
| `architect@rangoli.demo` | Architect | Rangoli Architects |
| `drafter@rangoli.demo` | Drafter | Rangoli Architects |
| `reviewer@rangoli.demo` | Reviewer | Rangoli Architects |
| `owner@kalasa.demo` | Owner | Kalasa Consultants |
| `owner@nirmaan.demo` | Owner | Nirmaan Builders |
| `admin@anumati.demo` | Platform admin demo account | Platform scope |

These are intentionally demo credentials. Never reuse them for a real workspace. The root public demo is read-only; sign in before attempting protected writes.

## Architecture and safety boundary

The repository is a single-origin React/Express application:

- `client/` — React/TypeScript/Vite UI, app shell, dashboard, project workspace, report/share views, theme/unit controls, and design-system page.
- `server/` — Express REST API under `/api/v1`, Zod request validation, bcrypt authentication, role middleware, deterministic plan evaluation, PDF generation, Drizzle persistence, and storage adapters.
- `shared/` — shared API types and validation contracts.
- `drizzle/` — MySQL Drizzle schema and migrations.
- `scripts/` — existing click, flow, and UI audit harnesses.

The server scopes authenticated project data by organisation. The exercised schema includes organisations, users, memberships, sessions, rule packs, projects, revisions, checks, findings, documents, reports, share links, submissions, and activity. The full master-prompt model is not present: queries, persisted deviations, admin/team governance, jobs, outbox, notifications, comments, immutable rule snapshots, and the complete rule-authoring tables/workflows remain outstanding.

The product is a pre-check, not a government submission. Submission records are simulated and explicitly state that no government portal was contacted. Real authority portals, e-Khata, email, WhatsApp, and real-email delivery are not connected. There is no payment, billing, subscription, or checkout flow.

## Known limitations and outstanding work

The following are still open and must not be described as complete:

- PDF rendering/text tracing, calibrated scale, vector snapping, orthogonal lock, vertex editing, undo/redo, persisted traced geometry, and PDF/DXF parity;
- query CRUD/lifecycle, persisted deviation calculations, revisions comparison/diff, checklist lifecycle/expiry jobs, jobs and job-run visibility;
- platform admin console, team management, invites, organisation/user/system administration, rule editor, safe authorable 40-rule expression language, 22-item checklist editor, rule tests, immutable snapshots, publishing/diff/affected-project previews;
- guided onboarding and full signup onboarding, legal/privacy/terms pages, and the full marketing landing page/GSAP scroll story. The root currently serves the public demo dashboard while `/about` serves the marketing/about surface; this is a known route/content deviation;
- full 3D WebGL behavior/performance/fallback testing. The measured lazy core 3D/events chunk is **250.64 KB gzip**, above the **220 KB** target. Initial JS is **154.26 KB gzip**. The observed 3,492 ms check also misses the requested under-2-second budget. Lighthouse has not been run;
- manual accessibility, responsive/long-content/multilingual/reduced-motion/320 px/200% zoom checks, expert scoring, visual regression, worst-case states, real-device 3D performance/fallback coverage, and the full feature/UI audits;
- publication/deployment, a live URL, and production sign-off.

Do not infer comprehensive feature coverage from seeded dashboard data, the API health response, the 15/15 API flow result, the 12/12 limited click result, or the narrow populated-route UI matrix. Do not claim invented 9/10 screen scores, all-state coverage, strict-lint/design passes, a full 40-rule engine, or production readiness.

See [`docs/SCREEN_INVENTORY.md`](docs/SCREEN_INVENTORY.md), [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md), [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md), and [`docs/BACKEND_STATUS.md`](docs/BACKEND_STATUS.md) for the evidence-based status snapshot.

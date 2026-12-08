# Implementation outcomes and acceptance

**Status: functional demo checkpoint, not production-ready.** Publication is held because the user's Sections 13, 14 and 18 gates are not satisfied. A checked engineering sub-outcome below does not mean its larger acceptance clause is complete.

## Requested update — WhatsApp contact

- [x] Add “Contact us” for WhatsApp number +91 8861 241984 as an accessible link to https://wa.me/918861241984 in the shared footer across all app routes; preserve existing attribution, watermarks and aligned narration. Do not automatically send any message.

## Requested update — global attribution and video sound accessibility

- [x] Add the reusable normal-flow “Designed and developed by MyDesignNexus” credit, linked to `https://www.mydesignnexus.in/`, on landing, login, app, shared-report, and 404 routes; keep it visible, accessible, token-styled, and clear of the mobile bottom navigation.
- [x] Add design/development attribution headers to project-owned TS/TSX/CSS/Python source in `client/src`, `server`, `shared`, and `scripts`, preserving shebangs and excluding generated/vendor/dependency/migration/license/raw-user-document files. Add `ATTRIBUTION.md` documenting the exact URL and provenance-preserving intent.
- [x] Add an accessible opt-in sound toggle to the existing muted-autoplay walkthrough; retain timing, and update its narration/muted-start copy and transcript note.
- [x] Add and run the focused desktop/phone attribution audit for root, login, app, share, and 404 after the parent agent restarts the runtime; source checks, tests, and build remain required now.

- [x] Permanently watermark all ten existing recordings and add the narrated 144.76-second real-browser feature tour, with actual-screen audio/visual verification and honest limitations. Evidence: `docs/BRANDING_AND_VIDEO.md`, media manifests and two independent AV reviews.

## Requested update — 30-second walkthrough

- [x] Add a real 30-second recorded how-it-works video immediately after the marketing hero, autoplay muted/inline with looping and playback controls, store its media inside the codebase, and retain accessible captions/transcript and reduced-motion behavior. Evidence: `docs/WORKFLOW_VIDEO.md`, exact 30.000-second internal MP4, and 18 passing targeted cases in `docs/workflow-video-audit.json`; preview/checkpoint only, not a release-gate pass.
- [x] Correct routing so `/` opens the public landing page and its recorded workflow, `/app` opens the dashboard, `/about` redirects to `/`, and demo/workspace links use `/app` without changing login or shared-report behavior. Evidence: 14/14 desktop/phone routing cases in `docs/routing-audit.json`, plus TypeScript, production build and 24 unit tests; no publication claimed.

## Delivered engineering sub-outcomes

- [x] Managed React/Express/MySQL project with additive Drizzle migrations and private storage integration.
- [x] Three seeded demo firms with 34/18/9 projects and seven real email/password accounts; tenant-scoped core APIs.
- [x] API-backed dashboard, project list/filter/create, workspace and plan editing.
- [x] ASCII DXF sample upload and parser with tested integer-mm geometry; seven deterministic checks and measured/allowed/clause/fix findings.
- [x] Genuine PDF/JPG/PNG private checklist upload/download, draft report generation, explicit approval for sharing, expiring/revocable share links and simulated submission readiness.
- [x] Hashed sessions and single-use password resets; demo-only reset-link exposure, not real email delivery.
- [x] TypeScript check, production build and 24 unit tests pass; 15 API flows, 11 limited click checks and 5 post-restart persistence cases pass. These are not exhaustive Section 14 evidence.
- [x] Real browser DXF upload → failure → numeric fix → rear-setback pass recording; abbreviated marketing-page walkthrough, not the requested scroll story.

## Open compound outcomes

- [ ] Exact drafting-table token/component/motion conformance, complete states, all requested local-script fonts, `lint:design` and full visual regression.
- [ ] Complete onboarding/invites/team and every exact server-side role permission with exhaustive endpoint/role tests.
- [ ] PDF calibration/tracing, layer-mapping editor, persisted DXF vertices and actual drawing overlay, worker isolation and 30 MB parsing budget.
- [ ] Full 40-rule expression-language packs, 22-document checklist governance, immutable publishing/version diff and project update previews.
- [ ] Complete revisions/diffs, queries CRUD, persistent deviation workflow and immutable report snapshots.
- [ ] Full public marketing scroll story at the requested root route, legal pages and complete simulated messaging/e-Khata adapters.
- [ ] Scheduled jobs with idempotency/run logs, production security/reliability controls and transactional seed completion.
- [ ] Full Section 13 audit: every inventory item/state, seven exact viewports/both themes, worst cases, all 13 automated check categories, expert ≥9 in every dimension, manual accessibility and fix-loop evidence.
- [ ] Full Section 14 audit: every control/role/endpoint, all desktop/phone flows including PDF trace, jobs, and persistence after every mutation/restart.
- [ ] All performance/Lighthouse budgets. Observed API check 3492 ms exceeds 2 seconds; lazy 3D/events 250.64 KB gzip exceeds 220 KB.
- [ ] Deployment and fresh-browser verification only after the user's complete audit gate is satisfied, or after explicit permission to publish a clearly labelled incomplete demo.

## Exact acceptance criteria

The following is a verbatim copy of the supplied brief, retained so that concrete criteria are not lost when outcome statuses change. Unticked original checklists remain unticked. Implementation evidence and exceptions are documented separately, not substituted for these requirements.

# MASTER PROMPT: Build "Anumati", a production-ready permit and plan-check copilot for architects and builders

You are the full engineering, product, design, motion and QA team for this project. Read this whole prompt before writing code. Then plan, build, test, **audit the UI screen by screen, audit every feature against the backend and database**, fix, and repeat until every item in the Final Acceptance Checklist (Section 18) passes. This is production code, not a prototype: no placeholder screens, dead buttons, "coming soon" labels, lorem ipsum, TODO comments, hard-coded demo arrays in the UI or mock functions left in the shipped app.

**Product:** Anumati (ಅನುಮತಿ / अनुमति, "permission"). Keep the name in one constant (`APP_NAME`).

**Pitch:** permits stall because applications arrive incomplete or break a bylaw, and authorities increasingly check plans automatically, so a plan must be right the first time. An architect uploads drawings and documents; Anumati measures the plan, checks it against the jurisdiction's rules (setbacks, FAR, coverage, height, parking, rainwater harvesting, NOCs), lists every failure with the clause, measured and allowed values and the exact fix, and confirms the document checklist.

---

## 0. How to work

1. Read Sections 1 to 19 fully. Do Section 2 (skills) and Section 6 (design system) before any feature code.
2. Write `docs/PLAN.md` mapping each phase in Section 16 to tasks; tick them off as you go.
3. Build in the Section 16 order. After each phase, run the app, click through it, run the design conformance check (Section 6.9) and the quick UI audit (Section 13), fix what is broken, then continue.
4. When feature-complete, run the full UI audit (Section 13) and the feature execution audit (Section 14) until both are clean, then deliver Section 19.
5. When something is ambiguous, choose what a careful senior engineer at a well-run construction-tech SaaS would choose, log it in one line in `docs/DECISIONS.md`, and keep going. Only stop to ask if something is truly impossible.

---

## 1. Non-negotiable constraints

These win over anything else in this prompt.

1. **Frontend:** React 18+ with TypeScript and Vite, Tailwind CSS driven only by the design tokens in Section 6, shadcn/ui (Radix) primitives restyled to the tokens, React Router, TanStack Query and TanStack Table (virtualised), React Hook Form with Zod, Recharts, lucide-react icons, `pdfjs-dist` for drawings, **GSAP 3 with `@gsap/react`** (ScrollTrigger, Flip, SplitText, DrawSVG) for motion, **React Three Fiber with drei** for 3D, and Lenis on the landing page only. GSAP and all its plugins are free for commercial use; install the standard `gsap` package.
2. **Backend:** Node.js 20+, Express with TypeScript, REST JSON API under `/api/v1`, Zod validation on every input, pino logging, node-cron jobs, `dxf-parser` for CAD drawings, `pdfjs-dist` for PDF text, `pdfkit` for reports, and all geometry in millimetres as integers internally.
3. **Database: use the database that Manus provisions and manages for this web app (Manus's built-in database).** Do not use Supabase. Do not use Firebase, MongoDB Atlas, PlanetScale, Neon or any other external database service. Never ask the user to create a database account, paste a connection string or connect anything. Use Drizzle ORM with the dialect matching the SQL engine Manus provides, with real migrations and a real seed script. Store drawings and documents in Manus's built-in file storage.
4. **Works with dummy data from the first minute:** realistic seeded firms, projects, drawings, documents, checks and findings (Section 8), so every screen is meaningful on first login and every button does something real.
5. **Working login:** email-and-password authentication built into this app (Section 10) with seeded demo accounts. Clients view reports through private share links without an account.
6. **No payments:** no Stripe, Razorpay, payment gateway, checkout, billing, subscriptions or fee payments to authorities. Show check counts only, labelled "Demo plan, no billing".
7. **No API keys required:** geometry comes from DXF files, from tracing on PDF drawings with a calibrated scale, or from the plan data sheet; rules run in a deterministic engine. Authority portals, e-Khata lookup, email and WhatsApp are simulated (Section 9.8). If Manus's built-in LLM integration is available it may reword explanations, but never change a number, a rule outcome or a clause reference (Section 9.6), and everything works without it.
8. **A pre-check, never an approval:** every report and screen says that Anumati checks against the rule pack version shown, that sample packs must be verified against the current notified bylaws, and that the authority's decision is final. Nothing is submitted to a real government portal.
9. **Production quality:** strict TypeScript, no console errors, responsive from 360 px to 1920 px (drawing editing is desktop-first but every page works on phones), keyboard accessible, WCAG 2.2 AA, light and dark themes, loading, empty and error states everywhere, 60 fps motion, "good" Core Web Vitals, and a clean pass of the Section 13 UI audit.
10. **Multi-tenant and one repository:** every firm is an organisation, every row carries `org_id`, every query is scoped on the server, and a share link exposes only that report. Rule packs are global and read-only to firms. One repo with `client/`, `server/` and `shared/` (Zod schemas and types) in npm workspaces; Express serves the built client and API from one origin.

---

## 2. Install and use the design skills (first)

Use the open-source skill library **https://github.com/aiwithrakshi-dev/claude-design-skills**. Each skill is a folder with a `SKILL.md`, at `plugins/<plugin>/skills/<skill>/SKILL.md`.

### 2.1 Install into the Manus Skills library

1. On the Skills page, click **+ Add → Import from GitHub** and paste each skill folder URL: `https://github.com/aiwithrakshi-dev/claude-design-skills/tree/main/plugins/<plugin>/skills/<skill>`
2. If a folder URL is not accepted, clone the repository, zip each skill folder on its own (with `SKILL.md` at the top of the zip), and add it with **+ Add → Upload a Skill**.
3. Review each `SKILL.md` and any scripts before use; never run a script you have not read.
4. Also clone the repo into your sandbox and read each listed `SKILL.md` in full before the phase that uses it.

### 2.2 Skills to install, by phase (paths relative to `plugins/`)

**Design foundations:** `website-dev-ux-product/skills/ux-design-from-scratch`, `ux-color`, `ux-typography`, `ux-layout-spacing-grids`, `ux-iconography` (all in `website-dev-ux-product/skills/`), `website-dev-design-taste/skills/design-taste-frontend`, `website-dev-mengto-collection/skills/no-ai-design-slop` (a quality gate on every screen), `website-dev-mengto-collection/skills/beautiful-shadows`.

**Motion and 3D:** from `website-dev-gsap/skills/`: `gsap-core`, `gsap-react`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-performance`; from `website-dev-mengto-collection/skills/`: `animation-systems`, `cinematic-gsap-lenis-motion-system`, `gsap-scrolltrigger-storytelling`, `masked-reveal`, `3d-feature-objects`, `build-threejs-scroll-worlds`, `optimize-web-animations`; from `website-dev-emil-motion/skills/`: `emil-design-eng`, `animation-performance`, `choreograph`, `remove-animations`.

**Screens and components** (in `website-dev-ux-product/skills/`): `ux-login-signup`, `ux-onboarding`, `ux-dashboard`, `ux-tables`, `ux-cards`, `ux-inputs-and-forms`, `ux-selection-controls`, `ux-buttons`, `ux-navigation`, `ux-menus`, `ux-search`, `ux-modals-and-dialogs`, `ux-tooltips`, `ux-empty-states`, `ux-loaders-and-progress`, `ux-error-recovery`, `ux-notifications-and-toasts`, `ux-activity-feed`, `ux-settings`, `ux-microcopy`, `ux-contact-support`, `ux-landing-page`; plus `website-dev-mengto-collection/skills/product-proof-saas`.

**Audit and verification (used in Sections 13 and 14):** `ux-heuristics-audit`, `ux-accessibility-audit`, `ux-aesthetics-audit`, `ux-mobile-responsiveness-audit`, `ux-microcopy-audit`, `ux-information-architecture-audit`, `ux-dark-patterns-audit`, `ux-design-review` (in `website-dev-ux-product/skills/`); `website-dev-interface-guidelines/skills/web-interface-guidelines`; `improve-ui`, `baseline-ui`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance` (in `website-dev-ui-polish/skills/`); `website-dev-emil-motion/skills/break-ui`; and from `website-dev-mengto-collection/skills/`: `audit-ai-design-slop`, `stitched-full-page-capture` (reliable full-page screenshots), `workflow-score-to-target` (score every screen out of 10 and raise it), `audit-verify-explain-grade-5` (prove every claim with evidence) and `iterate-until-verified` (the final loop).

Skip `ux-checkout-payment`. Record in `docs/SKILLS_USED.md` each skill, how it was installed, and which screens or systems it shaped.

---

## 3. The product

**Problem:** a plan that misses a setback by 30 cm, exceeds FAR on a narrow road or lacks an e-Khata goes back to the applicant, often after weeks; small firms check by hand against long, changing bylaw PDFs.

**Modules:** dashboard; projects; drawings (DXF import, PDF calibration and tracing); plan data sheet; checks and findings with clauses and fixes; 3D envelope view; document checklist; revisions with diffs; reports and share links; submission tracker; deviation check; rule packs and rule editor; team; settings; design system page; admin console.

### 3.1 Key definitions (use these exact meanings everywhere)

- **Rule pack:** a versioned set of rules, lookup tables and checklists for one jurisdiction and application type, with an effective date and a status: Sample (illustrative values for the demo), Draft or Notified. A project is pinned to one pack version.
- **Finding:** the result of one rule on one revision: Pass, Fail, Warning (allowed with a condition, or within 5 % of a limit), Needs info (an input is missing) or Not applicable. A Fail or Warning always shows the measured value, the allowed value, the difference, the clause and a fix.
- **Ready to submit:** no open Fail or Needs info, every Warning accepted with a note, and every required document present and unexpired.
- **FAR:** total counted floor area divided by plot area, using the pack's exclusions (for example parking or stair headroom). **Coverage:** ground-floor footprint divided by plot area. **Setback:** the shortest distance from the building outline to the plot boundary on that side.
- **Deviation:** the difference between as-built and sanctioned values, as a percentage, compared with the pack's tolerance.
- **First-time-right rate:** submissions approved without a query, over submissions decided.

### 3.2 Roles and permissions (enforce on the server for every endpoint)

| Permission | Platform admin | Owner | Architect | Drafter | Reviewer |
|---|---|---|---|---|---|
| Admin console, rule packs and rule editor | Yes | View | View | View | View |
| Create and edit projects, upload drawings and documents | No | Yes | Yes | Yes | No |
| Run checks, trace and edit plan data | No | Yes | Yes | Yes | No |
| Accept warnings, mark ready to submit | No | Yes | Yes | No | Yes |
| Approve reports, create share links | No | Yes | Yes | No | Yes |
| Record submissions and authority queries | No | Yes | Yes | No | No |
| Team, settings, reset demo data, delete workspace | No | Yes | No | No | No |

Hide controls a role cannot use, or disable them with a tooltip saying why.

---

## 4. Routes

**Public:** `/` landing (Section 12.1), `/login`, `/signup`, `/forgot-password`, `/reset-password/:token`, `/invite/:token`, `/r/:token` (shared report for clients), `/rule-packs` (public list of packs with status, version and effective date), `/privacy`, `/terms`, 404.

**App:** `/app` dashboard, `/app/onboarding`, `/app/projects` and `/app/projects/new`, `/app/projects/:id` with tabs (Overview, Drawings, Plan data, Checks, Envelope, Documents, Revisions, Submission, Deviation, Activity), `/app/projects/:id/drawings/:drawingId` (viewer and tracer), `/app/checks/:id` (findings), `/app/reports/:id`, `/app/rule-packs` and `/app/rule-packs/:id` (read-only for firms), `/app/activity`, `/app/design-system`, and settings (firm, defaults, units, templates, integrations, team, data, account).

**Platform admin:** `/admin`, `/admin/rule-packs` (editor, tests, publish), `/admin/organizations`, `/admin/users`, `/admin/system` (health, job runs, simulated outbox).

**App shell:** collapsible sidebar (bottom bar on phones): Dashboard, Projects, Checks, Reports, Rule packs, Settings. Top bar: firm switcher, command menu (Ctrl or Cmd + K), notifications, unit toggle (metres or feet), user menu. Demo workspaces show a dismissible "Demo workspace. Reset it any time in Settings → Data." banner.

---

## 5. Core flows that must work end to end

1. **Demo sign-in:** "Try a demo account" chips fill the form and land on a full dashboard.
2. **Sign-up and onboarding:** firm details, default jurisdiction and units, team invite, then a guided first check on a sample project.
3. **New project:** site details (survey or khata number, zone, road width, plot dimensions), use, application type and jurisdiction; Anumati pins the pack version and builds the checklist.
4. **Drawings:** upload a DXF (layers mapped by name) or a PDF (calibrate the scale, then trace the plot, footprint and floors); Anumati computes areas and setbacks and fills the plan data sheet (Section 9.1).
5. **Check:** findings appear grouped by severity; selecting one zooms to the flagged edge with a dimension line and gives the fix ("Move the rear wall 0.35 m inward").
6. **Fix and re-check:** upload a new revision; the diff shows resolved, new and unchanged findings.
7. **Documents:** upload each required document, set its type and expiry; missing or expired items block "Ready to submit".
8. **Report and share:** generate the pre-submission report (summary, findings, annotated sheets, checklist, pack version, disclaimer), approve it and share a private link.
9. **Submission:** record the simulated submission and reference, log authority queries with due dates, and mark the outcome.
10. **Deviation check:** compare as-built values with the sanctioned revision against the pack's tolerance.
11. **Rule pack update:** a new published version shows "New rules available" on affected projects with a preview.
12. **Invite, password reset and reset demo data** work end to end in demo mode (Section 10, item 4).

---

## 6. Design system (follow it exactly)

This section is the source of truth for every pixel and every motion. Write it into `DESIGN.md` at the repo root before any feature code, implement it as tokens (Section 6.9), and build every screen only from these tokens and components. If a skill suggests a change, log the reason in `docs/DECISIONS.md` and update `DESIGN.md` first; never diverge silently.

### 6.1 Theme: "Drafting table"

A senior checker's desk: warm drafting paper, graphite linework, cobalt for action and the allowed envelope, and a checker's red pen for failures. Measurements, clauses and drawings get the space. No gradients on surfaces, glass, neon, purple, emoji icons or stock photos.

### 6.2 Colour tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#F6F4EE` | `#101113` | App background, drawing canvas |
| `--surface` | `#FFFFFF` | `#18191C` | Cards, panels, tables |
| `--surface-2` | `#EEEBE3` | `#202226` | Hover, headers, inputs at rest |
| `--line` | `#DEDAD0` | `#2E3035` | Hairlines, drawing grid |
| `--ink` | `#1A1A17` | `#ECEBE7` | Text, drawing linework |
| `--ink-2` | `#5C5A53` | `#A9A7A0` | Secondary text, labels, Not applicable |
| `--primary` | `#2442A8` | `#8FA6F5` | Primary buttons, links, focus ring, allowed envelope, traces |
| `--primary-wash` | `#E6EBF8` | `#1B2440` | Envelope fill, selected rows |
| `--on-primary` | `#FFFFFF` | `#0B1433` | Text on primary |
| `--pass` | `#2F7A3E` | `#6CCB82` | Pass, ready to submit, approved |
| `--warn` | `#9A6200` | `#E9B35A` | Warning, expiring documents |
| `--fail` | `#B4321F` | `#F2826E` | Fail, flagged geometry, destructive actions |
| `--needs` | `#4F5B73` | `#A3AEC6` | Needs info |

Rules: text meets WCAG 2.2 AA and meaningful graphics 3:1 (ratios recorded in `DESIGN.md`); every status shows its word and icon, never colour alone; `--fail` marks findings and geometry, never people; chart series order `--primary`, `--pass`, `--warn`, `--ink-2`.

### 6.3 Typography

**Archivo** (400 to 700) for UI and headings, **IBM Plex Mono** (400, 500) for clause numbers, survey numbers, coordinates and layer names, and **Noto Sans Kannada and Devanagari** for local names and documents. Only these weights, `font-display: swap`, Archivo 400 and 600 preloaded.

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| `display` | 56 / 60 (clamp 40 to 56) | 700 | Landing hero only |
| `h1` | 28 / 34 | 700 | Page titles |
| `h2` | 21 / 28 | 600 | Section titles |
| `h3` | 17 / 24 | 600 | Card titles |
| `body` | 15 / 24 | 400 | Default text |
| `clause` | 15 / 24 | 400 | Bylaw text in ClauseCards (72ch max) |
| `body-sm` | 13 / 20 | 400 | Tables, meta |
| `label` | 12 / 16 | 500 | Labels, pills (sentence case) |
| `measure` | 13 / 16 | 600, tabular | Dimension labels on drawings |
| `figure-xl` | 40 / 44 | 600, tabular | Hero figures |
| `mono` | 13 / 20 | 400 | Clauses, IDs, coordinates |

Units follow the toggle: "3.00 m" or "9′ 10″", "142.6 m²" with "(1,535 sq ft)" beside it, FAR as "1.75", percentages as "62.4 %". Tabular figures, right-aligned in tables. Sentence case everywhere.

### 6.4 Space, layout, shape and depth

- 4 px base; spacing tokens 4, 8, 12, 16, 20, 24, 32, 40, 56, 80. Page padding 24 (desktop) and 16 (phones); 24 between page header and content; 32 between sections; 16 inside cards; 8 between an icon and its label.
- Layout: 12-column grid, 24 px gutters (16 on phones), content max width 1280 px; the drawing viewer is full-bleed with a 360 px findings panel; clause text 72ch.
- Control heights: 32 (small), 40 (default), 48 (large); touch targets at least 44 × 44 on phones.
- Radius tokens: 4 (inputs, pills), 8 (buttons, cards), 12 (dialogs, sheets) for a precise, drafted feel. Shadows from `beautiful-shadows`: `shadow-1` (popovers), `shadow-2` (dialogs), `shadow-lift` (dragged items).
- **Dimension-line motif:** a thin line with end ticks and a centred value is the product's signature: on drawings, in FindingGauges, as the divider under page titles, and on the landing page. Nowhere else gets decorative shapes.

### 6.5 Components and states

Build once in `client/src/components/ui/` and reuse everywhere: Button (four variants, three sizes), form controls, Tabs, Dialog, Sheet, Popover, Tooltip, Toast, CommandMenu, Skeleton, EmptyState, ErrorState, StatusPill, KPI, ChartCard, DataTable (virtualised), PageHeader, and product components: **DrawingViewer** (canvas with an SVG overlay, pan, zoom, fit, minimap), **ScaleCalibrator**, **Tracer**, **LayerMapper**, **DimensionLine**, **PlanDataSheet** (values with source badges), **FindingRow**, **FindingGauge** (allowed band with the measured marker), **ClauseCard** (clause, source, page, pack version), **FixHint**, **SeverityPill**, **ChecklistItem**, **RevisionDiff**, **EnvelopeView**, **ReportPreview**, **RulePackBadge** (Sample, Draft, Notified), **RuleEditor**, **SubmissionTimeline**. Every interactive component has hover, active, focus-visible (2 px `--primary` ring, 2 px offset), disabled and loading states; every drawing tool has keyboard shortcuts listed in a help popover.

### 6.6 Motion system (GSAP)

Motion guides the eye to the exact place on the drawing that needs fixing. Tokens in `client/src/motion/tokens.ts`:

| Token | Value | Use |
|---|---|---|
| `dur.xs` | 0.12 s | Hover, press, toggles |
| `dur.sm` | 0.2 s | Pills, tooltips |
| `dur.md` | 0.32 s | Dialogs, sheets, row moves |
| `dur.lg` | 0.5 s | Signature moments, viewer zoom to a finding |
| `dur.hero` | 0.9 to 1.2 s | Landing page only |
| `ease.enter` / `ease.exit` / `ease.emphasis` | `power2.out` / `power2.in` / `expo.out` | Arriving, leaving, signature |
| `stagger` | 0.04 s, max 10 items | Lists |
| `distance` | 6 to 12 px | Entrance offsets |

**Primitives** in `client/src/motion/` (`useGSAP`, scoped, cleaned up): `<Reveal>`, `<Stagger>`, `usePageTransition`, `useFlipList`, `<DrawLine>`, `useCountTo`, `useViewerFocus` (tweens the viewer's pan and zoom).

**Signature moments:**
1. **Check run:** a cobalt scan line sweeps the drawing once (0.6 s); findings drop in by severity with stagger.
2. **Focus a finding:** the viewer glides to the flagged edge, the DimensionLine draws (DrawSVG) and the gauge marker moves to the measured value.
3. **Re-check diff:** resolved findings are struck through and collapse into "Resolved (n)" with Flip; new ones slide in.
4. **Ready to submit:** checklist ticks fill in order and the status pill changes with Flip.

**Rules:** animate only `transform`, `opacity` and SVG strokes; nothing in the app runs over 0.6 s; no loops in the app; motion never delays input, panning or drawing; `gsap.matchMedia()` makes everything instant and turns off scrubbing, Lenis and 3D animation under `prefers-reduced-motion: reduce`; kill ScrollTriggers on route change.

### 6.7 3D system (React Three Fiber)

On the landing page, the sign-in and sign-up side panel and the onboarding finish screen, plus one working tool: the project's **Envelope** tab. Nowhere else.

- **Landing scene, "From plot to permit":** a plot outline draws, the allowed envelope rises as a cobalt wireframe, and the building grows floor by floor; one floor pushes past the rear setback and turns red, then steps back inside. ScrollTrigger scrubs it; sign-in shows it slowly turning (pointer tilt up to 6°); onboarding finish plays the last step once.
- **Envelope tab:** built from real plan data: the plot, the allowed envelope from setbacks and the height limit, and the floors from traced footprints, with violating faces in `--fail`; orbit controls, Top, Front, Side and Reset, and a 2D plan-and-section fallback.
- **Build and performance:** procedural geometry, matte materials, one soft key light, a drei contact shadow, token colours; lazy-loaded (under 220 KB gzip); `<Canvas dpr={[1, 1.5]} frameloop="demand">`; paused off screen; no post-processing; 60 fps on a mid-range laptop and phone.
- **Fallbacks:** without WebGL, with reduced motion, Save-Data, or 4 GB of device memory or less, show a WebP poster on marketing screens and the 2D fallback in the Envelope tab. LCP never waits for 3D.

### 6.8 Icons and imagery

lucide-react at 1.5 px stroke, 16 or 20 px. Drawing thumbnails in fixed 4:3 boxes with `object-fit: contain`; firm logos in fixed square boxes; empty states use small line drawings with a dimension line.

### 6.9 Enforcement and the living style guide

1. **Single source:** `client/src/styles/tokens.css` holds every variable for both themes; `tailwind.config.ts` **replaces** (not extends) the colour, font size, radius, shadow and spacing scales with these tokens. Drawing overlays and 3D read the same tokens.
2. **Lint:** `npm run lint:design` fails on hex, `rgb()` or `hsl()` literals and pixel font sizes outside `tokens.css`, `DESIGN.md` and the 3D colour import, on Tailwind arbitrary values, and on any `gsap` call not using `motion/tokens.ts`; `eslint-plugin-tailwindcss` with no-custom-classname.
3. **Living style guide** at `/app/design-system`: colours with contrast ratios, type, spacing, grid, radius, shadows, every component in every state in both themes, motion with replay, the drawing tools on a sample sheet, and the 3D scene.
4. **Visual regression:** Playwright screenshots of the style guide and twelve key screens in both themes, locked as the baseline after the Section 13 audit.
5. **Design conformance check** after every phase (tokens only; `ui/` components only; colour rules; motion through primitives with reduced-motion support; 3D only where allowed), logged in `docs/DESIGN_CONFORMANCE.md`.

---

## 7. Data model (Manus database through Drizzle ORM)

Write every table in `server/src/db/schema/`, generate migrations with drizzle-kit, and apply them on boot. Every tenant table has `id` (UUID or ULID), `org_id` (indexed, foreign key), `created_at`, `updated_at`; soft delete (`deleted_at`) on projects, drawings and documents. Lengths are integer millimetres and areas integer square millimetres internally; convert only for display.

**Identity and tenancy:** `users` (email unique, name, password_hash, platform_role, locale, theme, unit_pref, failed_logins, locked_until), `sessions` (token_hash, expires_at, ip, user_agent), `organizations` (name, logo, licence numbers, default_jurisdiction_id, timezone), `memberships` (role, status), `invites` and `password_resets` (token_hash, expires_at, used_at).

**Rules (global, no `org_id`):** `jurisdictions` (name, state, authority), `rule_packs` (jurisdiction_id, application_type, version, status (sample, draft, notified), effective_from, published_by, published_at), `rule_sources` (title, document reference), `rules` (code, title, category, clause_ref, clause_text, source_id, page, applies_when JSON, expression JSON, messages JSON, fix_template, order), `lookup_tables` (key, columns JSON, rows JSON: for example setbacks by plot depth, FAR by road width), `checklist_templates` (items JSON with required_when), `rule_tests` (inputs JSON, expected JSON).

**Projects:** `projects` (name, client_name, client_phone, survey_or_khata_no, address, zone, road_width_mm, plot_shape JSON, use, application_type, units_count, jurisdiction_id, pinned pack_id, status (draft, checking, needs_fixes, ready, submitted, query, approved, rejected), lead_architect_id), `revisions` (number, note, sanctioned), `drawings` (kind (dxf, pdf), file_path, page, scale_calibration JSON, layer_map JSON, thumbnail_path), `geometry` (layer (plot, building, floor_n, parking, open_space, section), polygon JSON in mm, source (dxf, traced)), `plan_values` (key (plot_area, ground_footprint, floor areas, total_counted_area, four setbacks, height, floors, parking_spaces, rwh_capacity_l, stair_width and more), value, unit, source (dxf, traced, entered, pdf_text), overridden_by).

**Checks:** `checks` (revision_id, pack_id, ran_by, ran_at, duration_ms, summary JSON counts), `findings` (check_id, rule_id, status (pass, fail, warning, needs_info, not_applicable), measured, allowed, unit, difference, location JSON (layer, edge or polygon), explanation, fix, resolution (open, fixed, accepted_with_note), note, resolved_by), `finding_diffs` (from_check_id, to_check_id, rule_id, change (resolved, new, unchanged, changed)).

**Documents and delivery:** `documents` (type (title deed, e-Khata, tax receipt, survey sketch, encumbrance certificate, road width proof, architect licence, structural certificate, NOCs), file_path, issued_on, expires_on, status), `reports` (check_id, status, pdf_path, approved_by), `share_links` (token_hash, expires_at, views), `submissions` (revision_id, reference_no, submitted_at, outcome, decided_at), `authority_queries` (text, due_on, status, response), `deviation_checks` (sanctioned_revision_id, as_built JSON, results JSON, tolerance_pct).

**System:** `integrations` (kind, status, simulated, settings JSON), `outbox` (every simulated message), `usage_events` (check_id), `notifications`, `comments` (entity, entity_id, body, mentions), `audit_log` (actor, action, entity, before and after JSON, ip), `job_runs`.

**Invariants (unit-tested):** a check always records the pack version it ran; a Fail or Warning always has measured, allowed, clause and fix; published pack versions are immutable (edits create a new version) and cannot publish unless every rule test passes; a revision marked sanctioned cannot be edited.

---

## 8. Seed data

`npm run seed` is idempotent (wipes and recreates demo organisations only), deterministic (`faker.seed(7)`), and generates every date relative to today. Settings → Data → "Reset demo data" re-runs it for the current organisation only. Phone numbers are fictional (`+91 90000 0XXXX`), emails use `.demo`, and survey numbers, khata numbers and addresses are clearly fictional.

**Rule packs (status Sample, with the banner "Illustrative values for the demo. Verify against the current notified bylaws before relying on them."):** "Bengaluru, Greater Bengaluru area: residential new building" (about 40 rules: setbacks by plot size, FAR, coverage and height by road width, parking, rainwater harvesting, solar heating, fire NOC above a height, stairs, open space, and a 22-item checklist), its version 2 from last month relaxing two setbacks, "Mysuru: residential" and "Hassan: residential". Every rule has at least two passing tests.

**Drawings:** the seed generates real DXF files (with `dxf-writer`, layers PLOT, BUILDING, FLOOR_1 to FLOOR_4, PARKING, SECTION) and real PDF drawing sheets (pdfkit, with a scale bar and title block) so the viewer, layer mapping, tracing and parsing all work on seeded files.

**Demo firms:**
1. **Rangoli Architects, Bengaluru:** 34 projects in every status, including a 30 × 40 house failing the rear setback by 0.35 m until revision 2, a 40 × 60 four-unit building near the FAR limit on a 9 m road, a 50 × 80 plot missing its e-Khata, and two projects affected by pack version 2.
2. **Kalasa Consultants, Mysuru:** 18 projects, mostly approvals consulting, with authority queries and a deviation check that exceeds tolerance on one parameter.
3. **Nirmaan Builders, Hassan:** 9 projects, PDF-only drawings traced by hand, one project ready to submit.

**Across firms:** about 3 revisions per project, 160 checks, 70 documents (some expiring soon), 12 reports with share links, 15 submissions with outcomes, comments and 12 weeks of activity.

**Demo accounts (password `Demo@12345` for all):**

| Email | Role | Organisation |
|---|---|---|
| `owner@rangoli.demo` | Owner | Rangoli Architects |
| `architect@rangoli.demo` | Architect | Rangoli Architects |
| `drafter@rangoli.demo` | Drafter | Rangoli Architects |
| `reviewer@rangoli.demo` | Reviewer | Rangoli Architects |
| `owner@kalasa.demo` | Owner | Kalasa Consultants |
| `owner@nirmaan.demo` | Owner | Nirmaan Builders |
| `admin@anumati.demo` | Platform admin and rule author | All (admin console) |

With `DEMO_MODE=true` the sign-in page shows "Try a demo account" chips. Seeded DXF and PDF files are also downloadable from onboarding so testers can upload them as new projects.

---

## 9. Drawing pipeline, rules engine and simulated channels

Business logic lives in `server/src/domain/` as pure, unit-tested functions; routes only validate, authorise and call them. Every value and outcome stores where it came from, and the UI shows it.

### 9.1 Getting geometry

1. **DXF:** parse with `dxf-parser`; read units from the header (default millimetres, with a confirm step); map layers by name patterns (PLOT, BOUNDARY, BLDG, BUILDING, FLOOR_n, GF, FF, PARKING, SECTION) with a mapping dialog for the rest; take closed polylines as polygons; reject open or self-intersecting shapes with a clear message and the location.
2. **PDF:** render with pdf.js; the user calibrates scale by clicking two points and typing the real distance (the calibration is shown on the sheet and can be checked against the drawing's scale bar); then traces the plot, footprint and each floor with the Tracer (snapping to vector line ends when the PDF has vector paths, orthogonal lock, vertex editing, undo and redo). Text in the title block (plot size, survey number) is read from the PDF text layer to suggest values.
3. **Plan data sheet:** every input can also be typed or overridden (with the source changing to Entered and the override logged), so a project can be checked from numbers alone.

### 9.2 Geometry calculations (`domain/geometry/`)

Areas by the shoelace formula; total counted area with the pack's exclusions; coverage from the ground-floor footprint; setbacks as the shortest distance from the footprint to each plot edge, with sides named from the road-facing edge (front, rear, left, right) and irregular plots handled edge by edge; height from the section layer or the data sheet. Integer millimetres throughout.

### 9.3 Rules engine (`domain/rules/`)

- Rules are data: `applies_when` (conditions on use, plot size, road width, floors, units) and an `expression` in a small, safe JSON expression language (comparisons, arithmetic, min, max, lookup into the pack's tables, ranges); no `eval`.
- Each evaluation returns status, measured, allowed, difference and the inputs used. Missing inputs give Needs info listing exactly which value is missing; values within 5 % of a limit give Warning; rules with conditions (for example "allowed if a fire NOC is attached") give Warning until the condition is met.
- **Fixes are computed, not written:** "Move the rear wall 0.35 m inward", "Reduce total floor area by 18.4 m² or the top floor by that much", "Add 1 parking space", "Provide a rainwater harvesting sump of at least 6,000 litres". Fix templates live with each rule.
- Checks are fast (under 2 seconds for 60 rules) and deterministic: the same revision and pack version always produce the same findings.

### 9.4 Rule pack governance

Published versions are immutable; publishing needs every rule test to pass and shows a diff from the previous version with the number of projects each change affects. Firms see packs read-only. Projects stay pinned; a newer version shows "New rules available" with a preview of changed findings, and the user chooses to move. Sample packs carry the illustrative-values banner everywhere, including reports.

### 9.5 Document checklist

Built from the pack's template and the project's facts (for example a structural certificate above a number of floors). Each item says why it is required, takes uploads (PDF, JPG, PNG up to 20 MB), records issue and expiry dates, and warns 30 days before expiry.

### 9.6 Explanations

Each finding has a deterministic explanation built from its template ("The rear setback is 1.15 m; clause 4.2 requires 1.50 m for plots 12 to 18 m deep"). If Manus's built-in LLM is available, it may rewrite the sentence more plainly; the rewrite is rejected unless every number, unit and clause reference in it matches the original exactly. The clause text is always shown beside it in a ClauseCard.

### 9.7 Deviation check

After construction, enter or trace as-built values; Anumati compares each with the sanctioned revision, shows the deviation percentage against the pack's tolerance (a setting per pack version, since authorities revise it), and produces a deviation report.

### 9.8 Simulated integrations and channels

Adapters with `simulated` implementations and a "Simulated" badge: an authority portal (submit returns a reference number after a delay; queries arrive on a schedule for the demo), an e-Khata lookup (returns sample owner and property details for seeded khata numbers), and email and WhatsApp sharing into the outbox. No real sending, keys or external calls, and nothing ever goes to a government system.

### 9.9 Jobs (node-cron, with run logs in `job_runs`)

Thumbnails and DXF parsing run on upload in a worker queue. Hourly: document expiry warnings, authority query due dates. Nightly: analytics aggregates, share link expiry. Jobs are idempotent and locked against overlap.

---

## 10. Authentication and security

1. **Passwords:** bcrypt (cost 12) or argon2id; at least 8 characters with a letter and a number; reject common passwords.
2. **Sessions:** random 32-byte token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie `an_session`, 14 days with sliding renewal; only its SHA-256 hash is stored; sign out other sessions from Settings → Account.
3. **Lockout:** 15 minutes after 5 failed attempts; all sign-ins audit-logged.
4. **Reset and invites:** random, hashed, single-use tokens (reset 30 minutes, invites 7 days), sent to the simulated outbox; with `DEMO_MODE=true` the link is also shown on screen, labelled "Demo mode: this link would be emailed."
5. **Isolation:** `requireOrg` scopes every query by `org_id`; share links are 32 random bytes stored hashed, scoped to one report, expiring and revocable; files are served only through authorised, short-lived signed URLs. Integration tests try cross-organisation access and expect 404.
6. **Authorisation** matches Section 3.2; only platform admins can edit or publish rule packs.
7. **Headers and limits:** helmet with a strict CSP (app assets, Google Fonts, `blob:`, the pdf.js worker); `X-Requested-With` on writes; rate limits on sign-in, reset, uploads and share links; type-sniffed uploads (DXF 30 MB, PDF 50 MB); DXF parsing in a time-limited worker; escaped text; formula-safe CSV exports.
8. **Privacy:** client phone numbers masked in lists; exports audit-logged; "Delete workspace" requires typing the firm name.

---

## 11. API (`/api/v1`)

REST JSON with shared Zod schemas; errors as `{ error: { code, message, fields? } }`; cursor pagination (max 100); Server-Sent Events at `/api/v1/stream` for upload processing, check progress and notifications.

Resource groups: `auth`, `orgs`, `projects`, `revisions` (create, mark sanctioned), `drawings` (upload, layer map, calibrate, thumbnail), `geometry` (trace, edit), `plan-values` (override), `checks` (run, diff, preview against a newer pack), `findings` (accept with note, comment), `documents`, `checklist`, `reports` (generate, approve, PDF), `share-links`, `submissions`, `queries`, `deviation-checks`, `jurisdictions`, `rule-packs` (read for firms; `admin/rule-packs` for edit, test, diff, publish), `integrations` (e-Khata lookup, portal submit), `team`, `notifications`, `activity`, `admin/*`; public `share/:token` (report view and PDF).

---

## 12. Screens

Every screen has loading skeletons, an empty state with one clear next action, an error state with retry, and works at 360 px. Tables collapse to cards on phones; the drawing tools show a "Best on a larger screen" note on phones but still allow viewing and checking.

- **Dashboard:** KPIs (Active projects, Ready to submit, Open fails, First-time-right rate); "Needs you" (fails, queries due, expiring documents, reports to approve); projects by status; recent checks.
- **Projects:** table and status board with filters, saved views and export.
- **Project overview:** site and plot summary with a small plan thumbnail, pack badge, latest check summary, checklist progress, next action and activity.
- **Drawing viewer:** full-bleed DrawingViewer with layers, tools (pan, zoom, calibrate, trace, measure), the PlanDataSheet in a side panel, and findings drawn on the sheet.
- **Check and findings:** summary bar (counts by status), findings grouped by severity and category, each with a FindingGauge, ClauseCard, FixHint, a "Show on drawing" action, accept-with-note, and comments; filters and a printable view.
- **Envelope:** the 3D view and its 2D fallback (Section 6.7).
- **Documents:** the checklist with reasons, uploads, dates and statuses.
- **Revisions:** list with notes and the RevisionDiff between any two checks.
- **Report:** ReportPreview with approve, download PDF and share link (expiry, revoke, view count).
- **Submission:** SubmissionTimeline (submitted, queries with due dates and responses, outcome).
- **Deviation:** as-built entry and results.
- **Rule packs:** list and detail (sources, searchable rules, tables, checklist, version diff); the **admin rule editor** has an expression builder, a live tester, tests and publishing.
- **Shared report `/r/:token`:** mobile-first, with the firm logo, status and findings in plain words, annotated sheets, checklist and disclaimer.
- **Settings, team, admin and design system:** as described in Sections 4 and 6.9.

### 12.1 Landing page

Sections in order: hero ("Get it right before you submit." with the 3D scene, "Try the demo" and "Check a sample plan"); the problem in three statements; the pinned scroll story (upload, measure, check against clauses, fix, submit); an interactive finding card; how rule packs stay current; for architects, builders and owners; the "pre-check, not an approval" promise; FAQ; final call to action. Use SplitText for the hero line once and Lenis for smooth scroll; no fake testimonials, logos or statistics.

---

## 13. Post-build UI audit (after development, before delivery)

When every feature is built, stop adding features and audit the whole interface; nothing ships until this passes. During development, run `npm run audit:ui -- --quick` on changed routes after each phase.

### 13.1 Screen inventory

Write `docs/SCREEN_INVENTORY.md`: every route, tab, dialog, sheet, drawer, menu, toast and public page (including the shared report), each with its states (loading, empty, error, populated, long content, permission-limited) and the roles that see it. Give each an ID (S-01, S-02 …) used in every finding.

### 13.2 Capture matrix

Capture every inventory item at 360 × 740, 390 × 844, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080, light and dark, with seeded data (full pages via `stitched-full-page-capture`), plus `break-ui` worst cases: very long project and client names, Kannada and Hindi text, 300 findings on one check, 5,000 projects, zero items, counts over 99, a 60-page PDF set, a 30 MB DXF, slow 4G.

### 13.3 Automated layout checks (`scripts/ui-audit.ts`, Playwright)

The script visits every inventory item at every viewport and theme, writes JSON and Markdown results, draws red boxes on the offending elements in the screenshots, and fails on any of these:

1. **Overflow:** page `scrollWidth` wider than the viewport; any element extending past the viewport or its scroll container; flex or grid children wider than their parent (usually a missing `min-width: 0`); fixed pixel widths that do not fit at 360 px.
2. **Clipping:** text whose `scrollWidth` or `scrollHeight` exceeds its box, unless it is intentionally truncated with an ellipsis and the full text in a tooltip; line clamps only where the design specifies them.
3. **Overlap:** interactive elements, labels or icons whose boxes intersect; sticky headers, the phone bottom bar, toasts or floating buttons covering content or the focused element (WCAG 2.4.11).
4. **Spacing:** every computed margin, padding and gap is a spacing token (Section 6.4); equal siblings (cards in a grid, list items, buttons in a group, form fields) have identical gaps; page padding, header-to-content and section gaps match Section 6.4; no content touches a container edge without padding.
5. **Alignment:** page header, content and cards share left edges on the grid; items in a row share a centre line or baseline as designed; icons are optically centred in buttons; numbers are right-aligned in tables; labels and inputs line up across a form.
6. **Sizing:** buttons only at 32, 40 or 48 px high; icon-only buttons square; touch targets at least 44 × 44 px on phones and 24 × 24 px on desktop (WCAG 2.5.8) with 8 px between neighbours; inputs 40 px; loading buttons keep their width.
7. **Typography:** family, size, weight and line height come from the type scale; at most three sizes in one card; body lines 45 to 80 characters, clause text 72ch; headings use `text-wrap: balance`.
8. **Colour and focus:** every computed colour is a token value; axe-core contrast passes; every focusable element shows the focus ring.
9. **Images and media:** every image, avatar, logo, poster and canvas has width and height or `aspect-ratio` set, so nothing shifts on load; rendered aspect ratio matches the file within 2 % unless `object-fit: cover` is intended; nothing is upscaled beyond 1.25 ×; raster images have `srcset` and `sizes`; below-the-fold images are lazy and the LCP image is eager with `fetchpriority="high"`; every image has meaningful `alt` text or `alt=""` if decorative; spacing between images and their text is a token and consistent; logos stay inside their fixed boxes.
10. **Flex and grid health:** `gap` instead of margins between flex and grid children; wrapped rows keep their gaps; cards in a row have equal heights; grids collapse at the documented breakpoints without a lone orphan card at wide widths; no nested scroll areas on phones except tables and the drawing viewer.
11. **Stability:** CLS under 0.05 per screen, both on load and when data arrives; skeletons match the final layout's dimensions; no interaction causes a long task over 50 ms.
12. **States:** the loading, empty, error and long-content versions of each inventory item exist and render correctly.
13. **Drawing viewer:** the canvas fills its container at every size without blur (device pixel ratio respected); overlays, traces and dimension lines stay aligned with the drawing at 25 %, 100 % and 400 % zoom; dimension labels never collide or render upside down; panels and toolbars never cover the flagged area being shown.

### 13.4 Component audit (by eye, against Sections 6.4 and 6.5)

- **Buttons:** one primary per view; variants follow importance; labels are sentence-case verbs; icons 16 px with an 8 px gap; destructive actions styled as such and confirmed; consistent placement (page actions top right in PageHeader, dialog primary bottom right with Cancel to its left, the main phone action sticky at the bottom above the safe area); disabled buttons explain why.
- **Forms:** labels above fields, helper text below, errors replace helper text with an icon and a fix; 16 px between fields and 32 px between groups; field widths match the expected input.
- **Cards, tables, dialogs:** card padding 16 or 20 with consistent header, body and footer spacing; table rows 44 px, cell padding 12 × 16, sticky headers, truncation with tooltips; dialogs 480, 640 or 800 px wide with 24 px padding and a scrolling body, never a scrolling footer.
- **Navigation, toasts and empty states:** clear active states, one toast position, and every empty state with an illustration, one sentence and one action.

### 13.5 Expert review and scores

Run the audit skills in Section 2.2 on every screen. Then score each screen out of 10 with `workflow-score-to-target` on ten lines: layout and spacing, alignment, hierarchy, typography, colour, components and states, responsiveness, accessibility, motion, and copy. The target is at least 9 on every line for every screen.

### 13.6 Manual passes

Keyboard only through every Section 5 flow; a screen reader on sign-in, new project, findings and the shared report; 200 % zoom and 320 px reflow (WCAG 1.4.10); the text-spacing override (WCAG 1.4.12); and the shared report on a low-end Android profile (4 × CPU slowdown, slow 4G).

### 13.7 Report and fix loop

Log every finding in `docs/UI_AUDIT_REPORT.md`: ID, screen ID, viewport, theme, issue, the rule it breaks (a section of this prompt or a WCAG criterion), severity (Critical: blocks a task or breaks the layout; High: an obvious visual defect or accessibility failure; Medium: inconsistent with the design system; Low: polish), annotated screenshot, fix and status. Fix every Critical, High and Medium finding and fix or justify each Low one. Re-run the automated checks and re-capture after fixes, and repeat with `iterate-until-verified` until a full run shows zero failures. Then lock the visual regression baselines. Put before-and-after pairs for the 15 biggest fixes in the report, and a plain-language summary at the top written with `audit-verify-explain-grade-5`.

---

## 14. Feature execution audit (frontend, backend and database)

After the UI audit, prove that every feature really works end to end.

1. **Feature matrix:** `docs/FEATURE_MATRIX.md` lists every feature, screen control and Section 5 flow with its API endpoints, the tables it reads and writes, the roles allowed, and the automated test that proves it. No row may have an empty cell.
2. **Click-every-control crawler (`scripts/click-audit.ts`):** signed in as each role in a freshly seeded sandbox organisation, it visits every route, opens every tab, menu and dialog, and uses every enabled button, link, toggle, select option and row action (confirming destructive ones inside the sandbox). It fails when a control causes no request, no navigation and no visible change (a dead control); on any unexpected 4xx or 5xx response, console error or unhandled rejection; on a spinner lasting over 10 seconds; when a form accepts invalid data or rejects valid data; and when a disabled control gives no reason.
3. **Persistence:** after every create, update and delete, reload the page and see the change, read it back through the API, then restart the server and see it again. This proves the data lives in the Manus database, not in memory or `localStorage`. Uploaded drawings and documents must still open after a restart, and re-running a check must give identical findings.
4. **No fake data:** search the client for hard-coded arrays of business data, `Math.random` in components and placeholder text, and remove them. Change seed values and confirm every dashboard and analytics number changes with them.
5. **Roles and isolation:** generated tests call every endpoint as every role and from another organisation, and expect exactly the 200, 403 or 404 that Section 3.2 implies.
6. **Flow runs:** Playwright runs every Section 5 flow on desktop and phone viewports, including the DXF path, the PDF calibrate-and-trace path (driven by Playwright mouse events) and the numbers-only path; it triggers every scheduled job by hand and checks its effect in the database.
7. **Report:** `docs/FEATURE_AUDIT_REPORT.md` shows every matrix row passing; fix failures and re-run until clean.

---

## 15. Production readiness

- **Tests:** Vitest for DXF parsing and unit handling, every geometry function (property-based on rectangles, L-shapes and skewed plots), the expression language, every rule's tests, fix computation, Needs info and Warning logic, checklist building, the explanation number guard, deviation maths and RBAC; Supertest for auth, isolation, uploads, checks, pack publishing and share links; Playwright for Sections 13 and 14 and visual regression. Results in `docs/TEST_REPORT.md`.
- **Performance budgets:** initial app JS under 230 KB gzip; pdf.js and the viewer lazy-loaded; 3D chunk under 220 KB and lazy; landing LCP under 2.5 s, INP under 200 ms, CLS under 0.1 on a mid-range phone; a 60-rule check under 2 seconds; a 30 MB DXF parsed under 15 seconds without blocking the API; panning and zooming a large sheet at 60 fps; Lighthouse 90+ on the landing page and 95+ Accessibility in the app and shared report.
- **Reliability and code:** error boundary; request IDs, no leaked stack traces; transactions; idempotent jobs; worker isolation for parsing; validated environment variables (`SESSION_SECRET`, `APP_URL`, `DEMO_MODE`, `AI_PROVIDER`, `DEFAULT_TIMEZONE`); database and storage from Manus, never hard-coded; ESLint, Prettier and `lint:design` clean; zero TypeScript errors; scripts `audit:ui` and `audit:click`.
- **Deploy** on Manus hosting with migrations and seed on first deploy; the live URL works from a fresh browser with the demo accounts and a seeded share link.

---

## 16. Build phases

1. Skills and plan. 2. Design system (tokens, fonts, layout grid, components, motion primitives, 3D scene and fallbacks, style guide, `lint:design`). 3. Data, rule packs and seed (including generated DXF and PDF files). 4. Auth, roles, isolation. 5. Projects and the document checklist. 6. Drawing upload, DXF parsing, the viewer, calibration and tracing. 7. Geometry and the plan data sheet. 8. Rules engine, checks, findings, fixes and explanations. 9. Revisions and diffs, the Envelope tab. 10. Reports, share links, submissions, queries and deviation checks. 11. Rule pack admin, tests, diff and publishing. 12. Dashboard and activity. 13. Landing page. 14. Tests, performance, hardening. 15. Post-build UI audit (Section 13) until clean. 16. Feature execution audit (Section 14) until clean. 17. Checklist and deliverables.

---

## 17. Do not

Use Supabase or any external database, or ask the user to connect one. Add payments, billing or subscriptions. Require any API key. Present a check as an approval, hide the pack version or the sample banner, let an LLM change a number, outcome or clause, or submit anything to a real government portal. Use `eval` for rule expressions. Use values outside the tokens, put 3D anywhere but the allowed places, run app motion over 0.6 s, or ignore reduced motion. Skip or shorten the Section 13 and 14 audits. Ship placeholders, dead buttons, hard-coded demo data in components, "coming soon" or lorem ipsum. Invent testimonials, logos or statistics. Use emoji icons, purple gradients, glassmorphism or decorative 01/02/03 markers.

---

## 18. Final acceptance checklist

Verify on the deployed app, tick in `docs/ACCEPTANCE.md`, and fix any failure before reporting completion.

- [ ] All seven demo accounts sign in; wrong passwords fail clearly; a sixth wrong attempt locks the account for 15 minutes.
- [ ] A new firm completes onboarding and the guided first check.
- [ ] A seeded DXF uploads, maps layers and produces correct areas and setbacks (matching hand calculations in the test report); a seeded PDF can be calibrated and traced to the same values within 1 %.
- [ ] A check runs in under 2 seconds; every Fail and Warning shows measured, allowed, difference, clause and a computed fix, and "Show on drawing" zooms to the right edge.
- [ ] The 30 × 40 sample fails the rear setback on revision 1 and passes on revision 2, and the diff shows it resolved.
- [ ] The checklist blocks "Ready to submit" for missing or expired documents; reports generate as PDF and open from a share link on a phone.
- [ ] Submissions, queries and the deviation check work; publishing pack version 2 shows "New rules available" with a preview on affected projects.
- [ ] Cross-organisation isolation holds and only platform admins can edit packs (tests prove it).
- [ ] `docs/UI_AUDIT_REPORT.md`: the automated layout checks pass at all seven viewports in both themes, every screen scores at least 9 on every line, and no Critical, High or Medium finding is open.
- [ ] `docs/FEATURE_AUDIT_REPORT.md`: every feature matrix row passes, the crawler finds no dead controls or errors, and data and files survive a server restart.
- [ ] `lint:design`, the style guide and visual regression pass; motion respects reduced motion; 3D appears only where allowed, with the poster and 2D fallbacks working.
- [ ] Performance budgets and Lighthouse targets are met; all tests pass; axe shows zero serious or critical violations.
- [ ] The repository contains no Supabase, payment or third-party database code or dependency.

---

## 19. Deliverables

Report back with: (1) the live URL, demo accounts and a seeded share link; (2) screenshots of the landing hero, dashboard, drawing viewer with a focused finding, findings list, Envelope view, checklist, report, shared report on a phone, rule pack diff and the design system page; (3) recordings of a DXF check from upload to fix and of the scroll story; (4) `README.md` (setup, environment, scripts, architecture, Section 3.1 definitions, the rule expression language, how to author and publish a pack, and how real portals, e-Khata and messaging would plug in); (5) `DESIGN.md`, `docs/UI_AUDIT_REPORT.md`, `docs/FEATURE_AUDIT_REPORT.md`, `docs/FEATURE_MATRIX.md` and every other `docs/` file named above; (6) anything not completed, why, and the exact next step, or a statement that nothing is outstanding.

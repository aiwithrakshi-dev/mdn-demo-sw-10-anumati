# Anumati screen inventory

**Snapshot:** 2026-12-03. This inventory records the actual current demo surface, not the larger requirements route list. The production gate is not passed. Historical pre-fix captures are invalidated after fixes for workspace data semantics, URL-driven tabs, public-share route matching, invented 2D width/depth, and location/pack display. The current populated-route automated matrix is 364/364 with zero overflow, horizontal spill, captured page errors, or selected axe violations; this is not the full Section 13 state audit.

State shorthand: **L** loading, **E** empty, **X** error/retry, **P** populated, **LL** long content, **PL** permission-limited/read-only. “Not evidenced” means the source or current supplied audit does not prove the state.

## Implemented routes and public pages

| ID | Actual route / surface | What is actually present | Roles / audience | States observed or implemented | Status |
|---|---|---|---|---|---|
| S-01 | `/` | Public seeded demo dashboard rendered by `AppContent`; it is not the requirements marketing landing page. | Anonymous demo viewer; signed-in users | P; dashboard loading and workspace error/retry source paths; E/LL/PL not evidenced | Partial; known root/content deviation |
| S-02 | `/about` | Marketing/about landing component with CTA links. | Public | P source path; loading/error/LL/GSAP story not evidenced | Partial; recording covers this page only |
| S-03 | `/login` | Email/password auth form and demo-account entry path. | Public; all seven demo identities | P; auth error copy and submit loading; narrow lockout is separately API/evidence tested; full auth states not evidenced | Partial |
| S-04 | `/signup` | Signup form creates an organisation and owner through the API. | Public new firm | Validation/error/success source paths; guided onboarding absent | Partial |
| S-05 | `/forgot-password`, `/reset-password/:token` | Auth pages plus reset workflow/API; demo reset link only for `.demo` or `DEMO_MODE`. | Public | Hashed 30-minute single-use token path and session revocation are API-proven; real email, invite flow, and complete expired-token UI pending | Partial |
| S-06 | `/r/:token` | Public shared report view with report-scoped findings/documents and PDF link. | Anonymous client/share recipient | Current P path and phone PDF are exercised with a real token by CLICK-12/12; unavailable/revoked API behavior is covered; long-content/manual states not evidenced | Partial; focused path pass |
| S-07 | `/app` | Dashboard KPIs, Needs you, project table, status chart, recent checks, disclaimer, demo banner. | Signed-in roles; anonymous demo data | L/X/P source paths; E/LL/PL not evidenced | Partial |
| S-08 | `/app/projects` | Projects list/table, filters/status presentation, project links, New project action. | All workspace roles; create control gated | P; empty/error/LL not evidenced | Partial |
| S-09 | `/app/projects/new` and New project modal | Form persists a project plus revision. | Owner, architect, drafter; other roles gated | Validation, busy/error/success source paths; onboarding/checklist build absent | Partial |
| S-10 | `/app/checks` | Checks summary/list page from workspace data and project-check links. | All workspace roles | P; E/X/LL not evidenced | Partial |
| S-11 | `/app/reports` | Reports list with project links. | All workspace roles in workspace data | P; E/X/LL not evidenced | Partial |
| S-12 | `/app/reports/:id` | Report detail/preview, approve, PDF, share, and revoke actions where report data exists. | Owner, architect, reviewer for protected actions; anonymous via S-06 | P/API errors/gating source paths; phone share/PDF path is CLICK-12/12; long-report and every action state not evidenced | Partial; focused path pass |
| S-13 | `/rule-packs`, `/app/rule-packs` | Read-only list/detail presentation of sample packs and disclaimer. | Public and signed-in users | P source path; E/X and publishing absent | Partial/read-only |
| S-14 | `/app/settings/*` | Settings tabs via query string, theme/unit controls, account/data/settings presentation. | Signed-in roles; owner-gated actions where implemented | P/PL source path; persistence and every state not evidenced | Partial |
| S-15 | `/app/activity` | Activity page from workspace activity data. | Signed-in workspace roles | P; E/X/LL not evidenced | Partial |
| S-16 | `/app/design-system` | Component/design-system showcase. | Signed-in app shell audience | P source path; complete two-theme/state coverage and lint evidence absent | Partial |
| S-17 | `/app/projects/:id?tab=overview` | Project overview: site facts, schematic plan, status, findings summary, document readiness, next action, activity. | All roles; demo read-only | L/X/P/PL source paths; all states not evidenced | Partial |
| S-18 | `/app/projects/:id?tab=drawings` | DXF upload, sample DXF download, synthetic schematic plan, zoom/fit controls, provenance note. PDF support explicitly unsupported. | Owner, architect, drafter upload; all view; demo PL | P/upload busy/error/PL source paths; actual browser DXF video passed; full viewer, phone/large drawing capture pending | Partial |
| S-19 | `/app/projects/:id?tab=plan` | Plan-data fields and persisted update path in metre-based units. | Owner, architect, drafter edit; others PL | P/submit busy/error/PL source paths; E/X/LL not evidenced | Partial/focused path |
| S-20 | `/app/projects/:id?tab=checks` | Run check, summary, finding cards with measured/allowed/difference/clause/fix, accept-warning action, drawing-focus presentation. | Owner, architect, drafter run; owner, architect, reviewer accept | P/busy/error/PL source paths; exact focus geometry, empty/LL not evidenced | Partial |
| S-21 | `/app/projects/:id?tab=envelope` | Synthetic rectangular SVG/3D from aggregate plan data with a fallback presentation. | All workspace roles | P source path; SwiftShader WebGL canvas/front/top/side/reset smoke and targeted final recapture pass with no page errors and clean latest depth fix. Separate real-device performance, reduced-motion/device fallback, and persisted DXF polygon evidence remain pending | Partial |
| S-22 | `/app/projects/:id?tab=documents` | Document list, type-sniffed PDF/JPG/PNG upload, status/expiry presentation, checklist links, signed download path. | Owner, architect, drafter upload; others view/PL | P/upload busy/error/PL source/API paths; full expiry/blocking and long-content capture pending | Partial |
| S-23 | `/app/projects/:id?tab=revisions` | Revision list/presentation from project payload. | All workspace roles | P source path; empty/error/LL and comparison diff absent | Partial |
| S-24 | `/app/projects/:id?tab=submission` | Submission form/action with readiness guard and simulated reference record. | Owner, architect submit; others PL | P/submit busy/error/PL; query/outcome workflow absent | Partial |
| S-25 | `/app/projects/:id?tab=queries` | Queries tab shell/presentation component. | All workspace roles | P shell only; query CRUD, due dates, and lifecycle not implemented | Missing workflow |
| S-26 | `/app/projects/:id?tab=deviation` | Deviation tab shell/presentation component. | All workspace roles | P shell only; as-built/result persistence not implemented | Missing workflow |
| S-27 | `/app/projects/:id?tab=activity` | Project activity tab. | All workspace roles | P source path; E/X/LL not evidenced | Partial |

## Actual dialogs, popovers, menus, and component states

| ID | Surface | Trigger and actual behavior | Roles / states | Status |
|---|---|---|---|---|
| S-28 | Command/search modal | Search workspace or Ctrl/Cmd+K opens a dialog; searches loaded projects and exposes New project/rule-pack actions. | All app-shell users; open/close/query/empty-result source behavior | Implemented; exhaustive control audit not claimed |
| S-29 | Notifications popover | Bell opens needs-you links or an all-caught-up empty copy. | All app-shell users | Implemented presentation; notification persistence/API missing |
| S-30 | Account menu | Avatar opens settings and sign-out/sign-in action. | All app-shell users | Implemented; session-management breadth pending |
| S-31 | Sidebar/workspace controls | Collapse sidebar, workspace sign-in switch, theme toggle, unit toggle, dismissible demo banner, mobile navigation styling. | All app-shell users; role restrictions on actions | Implemented source controls; populated-route matrix pass; persistence, every state, and manual keyboard review pending |
| S-32 | Project drawing controls | Zoom in/out, fit drawing on schematic SVG, finding highlight presentation. | All project viewers | Implemented schematic controls; production DrawingViewer/pan/calibration/tracing missing |
| S-33 | Toasts and inline messages | Sonner toasts plus workspace inline upload/action messages. | All users | Implemented for exercised actions; complete error/retry matrix pending |
| S-34 | Loading/error boundaries | Dashboard skeleton, lazy workspace loading, workspace error/retry, app error boundary. | All users | Implemented source path; populated-route page-error matrix is clean; all state combinations pending |

## Explicitly unimplemented or unproved required routes/states

The requirements' full route set is not implemented as dedicated pages. Missing or incomplete dedicated workflows include `/invite/:token`, `/privacy`, `/terms`, `/admin`, `/admin/rule-packs`, `/admin/organizations`, `/admin/users`, `/admin/system`, `/app/onboarding`, `/app/projects/:id/drawings/:drawingId`, and `/app/checks/:id`. `/app/reports/:id` is covered by the reports detail component, while drawing and findings remain tabs rather than the required dedicated routes.

The requirements' full landing route is not implemented at `/`: the root serves the public demo dashboard and `/about` serves the marketing/about component. PDF tracing/calibration, vector snapping, full layer mapping, persisted DXF polygon geometry, revision diff, query CRUD/lifecycle, deviation maths, pack authoring/publishing, invite delivery, full reset/email delivery UI, scheduled jobs, outbox, admin/team/system states, 40-rule governance, and the 22-item document editor are not implemented.

The populated-route matrix does not cover every inventory item in every required state. Long-content cases such as 300 findings, 5,000 projects, 60-page PDFs, multilingual names, 30 MB DXF, slow 4G, 320 px reflow, 200% zoom, screen-reader use, manual clipping/overlap/spacing/token review, reduced motion, visual regression, and expert scores remain unproved. Do not invent 9/10 scores, all-state coverage, strict-lint results, or full acceptance.

## Audit and release boundary

The latest API flow audit is 15/15; the corrected click audit is 12/12 within its limited scope and includes seven logins plus real-token public share/PDF; the narrow lockout test passes with the intentional 401 contract; managed-runtime restart persistence is 5/5 for the named cases; and the actual browser DXF video path passed. `pnpm check`, `pnpm test` 24/24, and production build pass. The populated-route UI matrix is 364/364 with zero overflow, horizontal spill, captured page errors, and selected axe violations. Initial JS is 154.26 KB gzip; the lazy core 3D/events chunk is 250.64 KB gzip over the 220 KB target; Lighthouse has not been run. Production gate is NOT PASS, publication is not done, and there is no live URL.

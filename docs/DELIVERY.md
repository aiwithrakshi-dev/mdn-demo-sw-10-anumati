# Anumati — delivery guide

## Release decision

**Functional demo; not production-ready. Not published.** Open the managed project in Manus Preview. A saved checkpoint is not a deployment. The user's requirement that nothing ships before the complete UI and feature audits pass remains in force. No live URL or deployed-app acceptance is claimed.

The implemented core uses real managed MySQL records, private file storage, email/password sessions, ASCII DXF parsing and deterministic checks. It does not contact a real government portal, and a report approved for sharing is not an authority approval.

## Demo access

All seeded accounts use **`Demo@12345`**.

| Practice / role | Email |
|---|---|
| Rangoli owner | `owner@rangoli.demo` |
| Rangoli architect | `architect@rangoli.demo` |
| Rangoli drafter | `drafter@rangoli.demo` |
| Rangoli reviewer | `reviewer@rangoli.demo` |
| Kalasa owner | `owner@kalasa.demo` |
| Nirmaan owner | `owner@nirmaan.demo` |
| Platform administrator | `admin@anumati.demo` |

The public landing page is `/`, including the recorded workflow immediately after the hero. The sample/workspace dashboard is `/app`; the previous `/about` URL redirects to `/`. Demo calls to action use `/app`, sample-plan actions use `/app/projects`, and sign-in remains `/login` with success routing into `/app`. The seeded public report path is **`/r/anumati-demo-share-2026`**, relative to the app origin. It is an expiring sample link, not a permanent production URL. The prior phone browser regression proves that this path requests the actual token and downloads a PDF.

To reproduce the drawing workflow, sign in as a firm owner, create a project, open Drawings and upload `client/public/samples/courtyard-house.dxf`. Run a check, inspect Rear setback at 1.15 m against 1.50 m, save 1.50 m in Plan data and run again. The recording shows this actual browser workflow. It is a numeric correction, not an editable CAD trace or persisted polygon correction.

## Evidence delivered

| Evidence | Result and boundary |
|---|---|
| TypeScript / production build | Pass; not a deployment result |
| Unit suite | 24/24 pass in five files |
| API flow audit | 15/15 named flows pass, including private files, tenant isolation, report approval/share/revocation and single-use reset |
| Click regressions | 12/12 pass, including all seeded logins and public share/PDF on a phone; not every control/role |
| Restart persistence | 5/5 named cases pass after managed server restart |
| Responsive populated-route matrix | 364 captures: 26 routes × seven required sizes × two themes; zero document overflow, horizontal-spill candidates, page errors or selected axe violations |
| 3D | SwiftShader canvas plus front/top/side/reset captures and no page errors; derived illustrative geometry, not real-device performance certification |
| Account lockout | Sacrificial-account test confirms locked-message rejection after repeated bad passwords and rejection of a correct password while locked; 15-minute duration is source-inspected, not elapsed-time tested |

The responsive matrix is **not the full Section 13 audit**. All-state/worst-case captures, clipping/overlap/token/sizing/stability/drawing checks, expert scores, manual screen-reader/reflow/text-spacing passes and the requested visual-regression evidence remain incomplete. Section 14's exhaustive crawler, endpoint/role matrix, all flows and jobs also remain incomplete.

### Screenshots and recordings

`docs/evidence/` contains landing hero, dashboard, drawing viewer, rear-focused findings, checklist, report, shared report on a phone, design-system page, envelope fallback, and actual 3D camera captures. Light/dark versions are supplied for the main views. `docs/screenshots/` contains the 364 responsive captures. A **rule-pack diff screenshot is unavailable because that feature is not implemented**; no substitute is fabricated.

`docs/recordings/dxf-upload-to-fix.mp4` is the actual approximately 32-second browser workflow, 1280 × 800 H.264, silent. `marketing-walkthrough.mp4` is an approximately eight-second capture of the implemented `/about` page, **not the requested full scroll story**. Metadata and the recording manifest accompany them.

The source archive includes README, DESIGN, plans, unchanged requirements, screen inventory, feature matrix, acceptance checklist and all four audit/conformance reports. The evidence archive includes screenshots, recordings, bounded execution logs and machine-readable audit results. Dependencies, private environment files and database dumps are excluded.

## What remains and the exact next step

| Remaining requirement | Current boundary | Next implementation step |
|---|---|---|
| Drawing fidelity and PDF parity | Real DXF measures; schematic SVG/3D. No calibrated PDF tracing or persisted polygon rendering. | Persist normalized DXF vertices with revisions; render those vertices; add lazy pdf.js, scale calibration, polygon tracing and DXF/PDF parity tests within 1%. |
| Rules and document governance | Seven deterministic categories, not 40 governed rules and the full 22-document editor. | Implement validated expression AST, rule/checklist authoring tests, immutable versions, v2 diff/publish and project update preview. |
| Workflow completeness | Core reports and simulated readiness exist; queries CRUD, persistent deviation and revision diff are incomplete. | Add scoped query/deviation records and APIs, revision comparison, immutable report snapshots and full checklist expiry transitions. |
| Firm/admin/public product | Missing full onboarding, invites/team, legal/admin tooling and marketing scroll story. | Build the missing routes and role-appropriate transitions, retaining explicit simulated-channel labels. |
| Reliability/security | Basic controls exist; jobs, worker isolation, exhaustive roles and production hardening are incomplete. | Add isolated parser workers, transactional/idempotent seed completion, job run logs, full endpoint/role/tenant tests and operational readiness. |
| Performance | Observed check 3492 ms exceeds two seconds; lazy 3D/events 250.64 KB gzip exceeds 220 KB. Lighthouse is unmeasured. | Profile DB round trips and parsing; reduce 3D dependency payload; run required phone and Lighthouse measurements. |
| Audit and deployment | Narrow checks pass, full Sections 13/14/18 do not. | Finish all requested audit categories/states/manual passes, fix findings, then publish and verify demo accounts, share link and files from a fresh browser. |

The first implementation milestone should be the persisted drawing/PDF pipeline, followed by complete rule/workflow governance. Keep the production acceptance checklist open until each compound criterion is proved on the deployed application. Publishing this incomplete demo would require a new explicit relaxation of the user's no-ship gate.

## Requested 30-second video update

A real 30.000-second product recording is now embedded immediately after the existing `/about` hero, with the MP4, poster and English captions versioned inside `client/public/videos/`. The root dashboard is unchanged. Playback is muted, looping and inline while visible, with native controls, explicit Play/Pause, three seek chapters, a transcript and reduced-motion opt-out. Manual pause is retained across visibility changes; media failure offers a direct-file link.

TypeScript, production build, 24 unit tests and 18 focused browser cases pass. The latter cover the seven requested sizes in both themes, autoplay/pause/keyboard seek/loop/captions, reduced-motion manual playback, and a forced media failure. The matrix reports zero document overflow, captured page errors or selected axe findings. See `WORKFLOW_VIDEO.md` and `workflow-video-audit.json`. This is a scoped update, not a full Sections 13/14/18 audit or a new publication. The larger functional demo remains not production-ready.


## 2026-12-04 — Attribution and narrated recordings (scoped update)

Linked MyDesignNexus credit is present across route branches and project-owned source. All ten existing exports plus the new 144.76-second feature tour are permanently watermarked and narrated. The exact 30-second workflow retains muted autoplay and adds opt-in sound synchronized with native mute controls. Final TypeScript/build and 24 unit tests pass; 20 playback cases and 10 attribution cases pass. Independent full-video AV reviews report no blockers; speech transcription verifies the tour. See `docs/BRANDING_AND_VIDEO.md` and current manifests. These checks are scoped and do not replace Sections 13/14/18: whole-product production readiness remains NOT PASS. No new publication is authorized or claimed.


## WhatsApp Contact us — 4 December 2026

The shared footer now displays “Contact us on WhatsApp” and +91 8861 241984, linking to https://wa.me/918861241984. It is available across landing, authentication, app, shared-report and 404 routes, uses an accessible link name and a 48-pixel minimum touch target, wraps safely and retains phone navigation clearance. Opening the link is user-initiated; no message is automatically sent. All 10 desktop/phone attribution/contact cases pass, including exact link/number, safe new-tab attributes, touch target and document-overflow checks. TypeScript, build and 24 unit tests pass. Both main video checksums match the prior audio/visual-reviewed exports. No new video rendering or publication; whole-product acceptance gates remain NOT PASS.

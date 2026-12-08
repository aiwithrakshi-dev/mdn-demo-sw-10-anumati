# Anumati feature audit report

**Snapshot:** 2026-12-03. **Decision:** feature production gate is **NOT PASS**. This is a seeded functional-demo audit, not a claim that the complete requirements matrix is implemented. The populated-route UI matrix and corrected targeted flows now have current evidence, but Section 14 remains incomplete.

## Plain-language summary

The core demonstration path works: a firm can sign up, create a project, import a real ASCII DXF, run the focused check, correct the plan, generate and share a report, upload a genuine private PDF, open a real-token public share/PDF path on a phone, and survive the named restart cases. A narrow lockout test also passes with the intentional HTTP 401 contract. The product is not yet a complete permitting or approval system. PDF tracing, query and deviation workflows, rule-pack governance, admin/team/jobs, full checklist lifecycle, revision diffs, and exhaustive role/endpoint coverage are missing or partial.

## Evidence ledger

| ID | Result | What it proves | What it does not prove |
|---|---|---|---|
| E-01 | `pnpm check` **PASS** | TypeScript check passes. | Production readiness or complete acceptance. |
| E-02 | Production build **PASS** | Client/server production build completes. | Lighthouse, deployment, or runtime performance. Current initial JS is 154.26 KB gzip; lazy events/3D is 250.64 KB gzip. |
| E-03 | `pnpm test` **24/24 PASS** | Five test files and 24 deterministic tests pass. | Every feature, role, browser state, or endpoint. |
| E-04 | Limited click audit **12/12 PASS** | Seven demo logins/basic navigation, real-token public share, and phone PDF opening. | Exhaustive auth, lockout duration, roles, or all controls. |
| E-05 | Lockout audit **PASS** | Five wrong passwords, sixth locked response, and valid-password rejection while locked on a sacrificial account. | Elapsed 15-minute behavior or complete auth/security matrix. |
| E-06 | API flow audit **15/15 PASS** | Named signup/project/DXF/check/report/share/tenant/session/file/revoke/reset flows. | Full Section 5/14 coverage or every role/endpoint. |
| E-07 | Managed-runtime restart **5/5 PASS** | Named project/plan/revisions/report PDF/private PDF/revocation cases persisted after restart. | Every file, job, database-readiness, and scheduled-worker case. |
| E-08 | Actual browser DXF video **PASS** | The actual browser DXF workflow path (31.8 seconds). | A full-scroll story, PDF tracing, or a complete drawing audit. |
| E-09 | Populated-route UI matrix **364/364 narrow PASS** | 26 routes, seven exact viewports, two themes; zero overflow, horizontal spill, captured page errors, and selected axe violations. | Full Section 13 states, worst cases, manual accessibility, visual review, performance, or expert scores. |
| E-10 | WebGL smoke and targeted recapture **PASS** | SwiftShader canvas/front/top/side/reset captures with no page errors and visually clean latest depth fix. | Real-device performance, full fallback/reduced-motion acceptance, or full 3D conformance. |

The API/security-related flows pass within their named scope; they are **not** an exhaustive roles, lockout, rate-limit, or every-endpoint security audit.

## Feature status by matrix row

| Matrix IDs | Status | Evidence and boundary |
|---|---|---|
| F-01–F-05 | Implemented focused/demo paths | Dashboard, auth exercise, project list/read, and project creation are present. Signup creates an authenticated owner. Full onboarding and all states are not proven. |
| F-06 | Partial | Plan correction and reload persistence pass; immutable sanctioned snapshots and full revision semantics are not proven. |
| F-07 | Partial / focused pass | Real ASCII DXF multipart import and deterministic geometry path pass; full layer mapping, worker isolation, thumbnails, and persisted polygon envelope remain absent. |
| F-08 | Missing | PDF calibration, text extraction, tracing, vector snapping, and parity workflow are not implemented. |
| F-09 | Partial | Focused seven-category evaluator and rear-boundary paths pass, but the observed repeatable check took **3492 ms**, over the requested 2-second budget; this is not the full 40-rule engine. |
| F-10 | Partial | Finding fields and warning acceptance exist; comments, complete status taxonomy, and exact drawing focus are not proven. |
| F-11 | Implemented focused path / partial scope | Report generation, approval gating, genuine PDF bytes, and authenticated PDF path pass; annotated-sheet/checklist completeness is partial. |
| F-12 | Partial / focused pass | API approval/share/scoping/anonymous PDF/revocation pass. The corrected `/r/:token` route, real-token phone path, and PDF opening pass in CLICK-12/12; complete share states and long-content coverage remain pending. |
| F-13 | Partial | Genuine PDF/JPG/PNG type-sniffing, private storage, signed downloads, and storage-failure 503 behavior are evidenced; full checklist item lifecycle, expiry jobs, and all browser states are not. |
| F-14 | Partial | A readiness-gated simulated submission record exists; query/outcome lifecycle is absent. |
| F-15–F-16 | Missing | Authority-query CRUD and persisted deviation calculations/results are not implemented. |
| F-17 | Partial | Revision list/persistence exists; resolved/new/unchanged diff and immutable snapshots are missing. |
| F-18 | Read-only partial | Sample rule-pack list/read exists; governance and publishing do not. |
| F-19–F-20 | Missing | Rule editor, tests, publishing/diff/preview, and authorable safe JSON expression runtime are absent. |
| F-21 | Partial / bounded browser proof | Envelope tab has synthetic presentation and fallback; persisted DXF polygon geometry and device/performance/fallback evidence are pending. Invented 2D SVG width/depth were removed; NTS and footprint area now come from API data. SwiftShader smoke and targeted final recapture pass with no page errors and clean latest depth fix; this is not full 3D conformance. |
| F-22 | Partial | Activity side effects/read are present; comments, notifications, and a complete audit log are absent. |
| F-23 | Missing by design | SSE was removed rather than faked; no streaming contract is claimed. |
| F-24 | Partial | Hashed, 30-minute, single-use reset tokens and session revocation pass in the named flow; narrow lockout passes; invites and real email delivery are absent. |
| F-25–F-26 | Missing | Admin organisations/users/system/jobs/outbox and connected portal/e-Khata/email/WhatsApp integrations are absent; submission text is simulated. |
| F-27 | Partial | Zod validation, auth middleware, and exercised cross-organisation isolation pass; every endpoint/role matrix is not covered. |
| F-28 | Partial | Managed-runtime restart result is 5/5 for named cases; jobs, full file matrix, and DB-readiness proof remain pending. |
| F-29 | Narrow populated-route pass / full audit NOT PASS | UI-MATRIX-PASS is 364/364 with zero reported overflow/spill/page-error/selected-axe cases. Full Section 13/14 evidence, all states, worst cases, manual accessibility, visual/performance review, and expert scoring remain incomplete. |

## Deterministic DXF evidence

For the seeded DXF workflow, the expected hand values are:

- plot dimensions: **9144 × 12192** (millimetres);
- plot area: **111.483648 m²**;
- ground footprint: **49.410048 m²**;
- total floor area: **90.668496 m²**;
- rear setback: **1.15 m**;
- front setback: **3 m**;
- side setbacks: **1.5 m**;
- floors: **2**;
- height: **9 m**.

The supplied API flow records the rounded values 111.484, 49.41, and 90.668. The exact **1.5 m rear-boundary** case was tested and passes; this is a boundary test, not a claim that all geometry rules or the PDF parity path are complete.

## Verified fixes and remaining boundary

Current targeted evidence covers the workspace data-semantics fix, URL-tab source of truth, corrected matching public-share route, real-token share/PDF phone path, removal of invented SVG width/depth, actual location/pack display, and narrow WebGL smoke plus targeted recapture. The historical pre-fix 72-case UI count must not be reported as current. The final targeted recapture passes with no page errors and a visually clean latest depth fix; SwiftShader is not device-performance evidence, and the 364-case matrix used reduced-motion 2D fallback before later 3D-only changes.

## Release boundary

Section 13/14 complete audits are not present. In particular, the feature audit does not include an exhaustive crawler, every role/every endpoint, PDF trace, scheduled jobs, all files after restart, complete security matrix, all states/worst cases, manual accessibility, visual regression, or expert screen scores. The production gate is **NOT PASS**; publication is held by the user’s no-ship gate and there is no live URL.


### Geometry provenance clarification

The flow artifact's 9 m height is a retained plan input, **not inferred from SECTION by the current DXF parser**. The parser derives polygon areas, setbacks, floor count and parking count; height/RWH require explicit plan values. A SECTION fixture is present but does not imply a calibrated section-reader implementation.

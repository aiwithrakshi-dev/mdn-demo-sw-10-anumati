# Anumati test report

**Snapshot:** 2026-12-03. **Decision:** test evidence supports a seeded functional demo, not production acceptance. The populated-route UI matrix now passes its narrow automated scope; the full Section 13/14 acceptance remains incomplete. The production gate remains **NOT PASS**.

## Plain-language summary

The deterministic unit suite, named API flow audit, corrected limited click audit, narrow lockout test, named restart-persistence audit, populated-route UI matrix, and actual browser DXF workflow video pass within their stated scopes. The current evidence also covers a corrected real-token public share and phone PDF opening, and SwiftShader WebGL smoke. Those passes do not cover every role, endpoint, screen state, keyboard path, file type, job, worst case, manual accessibility requirement, device-performance target, or production acceptance criterion.

## Evidence table

| Evidence | Result | Scope | Limitation / status |
|---|---|---|---|
| Typecheck | **PASS**, recorded at 14:31 UTC | `pnpm check` | Type correctness only. |
| Production build | **PASS**, recorded at 14:31 UTC | Vite client plus server bundle | Build success is not deployment, Lighthouse, or runtime proof. Initial JS 154.26 KB gzip; lazy events/3D 250.64 KB gzip. |
| Unit tests | **24/24 PASS** | Five Vitest files; `vitest.log` records 24 tests passed | Does not prove full acceptance. |
| API flow audit | **15/15 PASS** | Signup, project, real DXF, checks, report/share, isolation, session/file, revoke/reset named flows | Not comprehensive Section 5/14 or every role/endpoint. |
| Click audit | **12/12 PASS** | Limited auth/basic navigation, seven demo accounts, real-token share/PDF phone path | Not exhaustive controls, lockout duration, or all states. |
| Lockout audit | **PASS** | Sacrificial account: five incorrect passwords, sixth locked message, valid password rejected while locked | HTTP 401 is intentional; 15-minute duration is source-inspected, not elapsed-time tested. |
| Restart persistence | **5/5 PASS** | Fresh login; correction/revisions/report; private report PDF; uploaded private PDF; revoked link after managed-runtime restart | Named cases only; jobs, all files, and DB readiness are not covered. |
| Populated-route UI matrix | **364/364 narrow PASS** | 26 routes, seven exact viewports, two themes; zero overflow, horizontal spill, captured page errors, selected axe violations | Implemented populated routes only; not the complete Section 13 audit. |
| Actual DXF browser video | **PASS** | Real browser upload/import/correction path, 31.8 seconds | Explicitly not a full-scroll story and not PDF tracing/full drawing QA. |
| WebGL smoke and targeted recapture | **PASS, bounded** | SwiftShader canvas and front/top/side/reset captures with no page errors; latest depth fix visually clean in targeted recapture | Not real-device performance, full reduced-motion/fallback acceptance, or full 3D conformance. The 364-case matrix used reduced-motion 2D fallback before later 3D-only changes. |

The API auth/security flows passing is not an exhaustive roles, lockout, rate-limit, header, or endpoint-isolation review.

## Deterministic geometry/check evidence

The real ASCII DXF flow produced the following expected hand-calculation values for a 9144 × 12192 plot:

| Quantity | Expected |
|---|---:|
| Plot area | **111.483648 m²** |
| Ground footprint | **49.410048 m²** |
| Total area | **90.668496 m²** |
| Rear setback | **1.15 m** |
| Front setback | **3 m** |
| Side setbacks | **1.5 m** |
| Floors | **2** |
| Height | **9 m** |

The flow artifact reports rounded API values of 111.484, 49.41, and 90.668. The exact **1.5 m rear-boundary** case passes. The deterministic check is repeatable in the named flow, but its recorded duration is **3492 ms**, so the requested under-2-second budget is **not met**.

## Build/performance measurements

The current build log records:

- initial application JavaScript: **154.26 KB gzip**;
- lazy `events`/3D chunk: **250.64 KB gzip**, over the stated 220 KB target;
- Vite build completed successfully, with a warning about a script that lacks a `type="module"` attribute;
- Lighthouse: **not measured**.

No performance acceptance pass is claimed.

## Not covered / unimplemented tests

The following are explicitly **not covered**, rather than inferred to pass:

- full Section 13 UI audit and Section 14 feature audit beyond the narrow populated-route matrix;
- loading, empty, error/retry, permission, offline, destructive-confirmation, long-content, worst-case, clipping/overlap/spacing/token, and all manual accessibility states;
- exhaustive crawler and dead-control/error audit;
- every role against every endpoint, including complete lockout/security/RBAC matrix and elapsed lockout timing;
- PDF rendering, text extraction, calibration, tracing, vector snapping, and DXF/PDF parity;
- query CRUD/lifecycle, persisted deviation checks, rule-pack publishing/diff/preview;
- revision diff, immutable snapshots, full checklist expiry/blocking, scheduled jobs, outbox, admin/team workflows;
- all file types and all private-file survival cases after restart;
- manual keyboard traversal of all flows, screen reader, 200% zoom, 320px reflow, reduced motion, and screen-reader semantics;
- worst cases such as 300 findings, 5,000 projects, 60-page PDFs, multilingual names, 30 MB DXF, and slow 4G;
- actual-device WebGL performance, complete device fallback/reduced-motion 3D coverage, Lighthouse, visual regression, strict design lint, expert screen scores, annotated red boxes, and 15 before/after captures.

The historical pre-fix 72-case UI baseline is not current evidence. Current targeted evidence covers the workspace data-semantics bug, URL-tab source-of-truth issue, public shared-report route, invented 2D SVG width/depth, actual location/pack display, and real-token share/PDF path; full acceptance remains open.

## Release decision

The evidence is sufficient to describe a functioning demo path and a narrow populated-route UI pass, not a production-ready permitting product. The production gate is **NOT PASS**. Publication is held by the user’s no-ship gate, and there is no live URL.


### Geometry provenance clarification

The flow artifact's 9 m height is a retained plan input, **not inferred from SECTION by the current DXF parser**. The parser derives polygon areas, setbacks, floor count and parking count; height/RWH require explicit plan values. A SECTION fixture is present but does not imply a calibrated section-reader implementation.

## Requested recorded-video update — 2026-12-03

`pnpm check`, `pnpm build`, the existing 24-test unit suite and `pnpm exec tsx scripts/audit-workflow-video.ts` pass. The focused browser harness reports 18 cases: seven sizes × two themes with reduced motion, two normal-motion desktop/phone playback cases, manual playback/transcript under reduced motion, and forced media-error fallback. Playback checks exercise actual autoplay/time progression, intentional pause persistence across scrolling and simulated document visibility, keyboard and pointer seek controls, six loaded caption cues, looping at the end and offscreen pause. The 14-case responsive subset reports zero document overflow, page errors or selected axe violations. HTTP inspection confirms media MIME types and range-seek HTTP 206. The new initial JavaScript bundle measures 156.16 KB gzip; the lazy 3D/events bundle remains 250.64 KB gzip.

Final machine results: `workflow-video-audit.json`. Media provenance: `workflow-video-media.json`. A visibility-simulation test-helper serialization error was fixed before the final passing run; no failed run is counted as a pass. This is bounded evidence for the added section and does not change the outstanding full-product acceptance gate.

## Landing-first routing regression — 2026-12-03

`pnpm check`, `pnpm build` and the existing 24 unit tests pass for the route correction. `scripts/audit-routing.ts` passes **14/14 cases** across 1440 × 900 and 390 × 844: root landing and internal-video adjacency without a workspace-data request; `/about` redirect to `/`; demo entry into `/app` and return to the landing page; sample-plan navigation and project-route refresh; direct dashboard refresh; UI sign-in into `/app` while authenticated root still shows the landing page; and zero captured runtime page errors. Machine results are in `routing-audit.json`. The route manifest identifies `/` as the landing page and `/app` as Dashboard. Capture and regression scripts now use canonical paths rather than assuming the root is a dashboard.

An initial test run was stopped because it attempted to click the desktop-only logo on a phone; the final run uses mobile browser Back and passes. No stopped run is counted as passing. The complete product release gate remains open; this is a saved Preview correction, not a new publication.


## 2026-12-04 — Attribution and narrated recordings (scoped update)

Linked MyDesignNexus credit is present across route branches and project-owned source. All ten existing exports plus the new 144.76-second feature tour are permanently watermarked and narrated. The exact 30-second workflow retains muted autoplay and adds opt-in sound synchronized with native mute controls. Final TypeScript/build and 24 unit tests pass; 20 playback cases and 10 attribution cases pass. Independent full-video AV reviews report no blockers; speech transcription verifies the tour. See `docs/BRANDING_AND_VIDEO.md` and current manifests. These checks are scoped and do not replace Sections 13/14/18: whole-product production readiness remains NOT PASS. No new publication is authorized or claimed.


## WhatsApp Contact us — 4 December 2026

The shared footer now displays “Contact us on WhatsApp” and +91 8861 241984, linking to https://wa.me/918861241984. It is available across landing, authentication, app, shared-report and 404 routes, uses an accessible link name and a 48-pixel minimum touch target, wraps safely and retains phone navigation clearance. Opening the link is user-initiated; no message is automatically sent. All 10 desktop/phone attribution/contact cases pass, including exact link/number, safe new-tab attributes, touch target and document-overflow checks. TypeScript, build and 24 unit tests pass. Both main video checksums match the prior audio/visual-reviewed exports. No new video rendering or publication; whole-product acceptance gates remain NOT PASS.

# Anumati UI audit report

**Snapshot:** 2026-12-03. **Decision:** UI production gate is **NOT PASS**. The current automated result is a narrow populated-route matrix PASS, not completion of Section 13.

## Plain-language UI summary

Anumati is a usable seeded demonstration for the main workspace, project, check, report, document, share, and DXF paths. The corrected automated matrix covers 364 captures across 26 routes, seven exact viewports, and two themes with zero document overflow, horizontal spill, captured page errors, or selected axe violations. This evidence is limited to implemented populated routes and selected automated checks.

The full Section 13 audit is **NOT PASS**. Loading, empty, error/retry, permission-limited, offline, destructive-confirmation, long-content, multilingual, slow-network, 200% zoom, 320px, reduced-motion, manual keyboard/screen-reader, clipping/overlap/spacing/token review, visual regression, performance, expert nine-line scoring, and all other required states are not complete. A clean narrow matrix must not be described as a full accessibility or design-conformance pass.

## Current automated result

Source: `docs/ui-audit-summary.json` and `docs/ui-audit-results.json`.

| Measure | Current result | Boundary |
|---|---:|---|
| Automated captures | **364** | 26 routes, seven exact viewports, two themes |
| Document overflow cases | **0** | Implemented populated routes only |
| Horizontal spill cases | **0** | Implemented populated routes only |
| Captured page-error cases | **0** | Harness field only; not every interaction/state |
| Selected axe violation cases | **0** | Selected tags run by the harness; not full manual accessibility |

The exact viewport sizes are 360×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, and 1920×1080, in light and dark themes.

## Historical before-fix baseline

The historical `docs/ui-audit-before-fixes.json` run contained **72 attention cases**: 68 cases with axe findings and four with horizontal overflow. Those counts are retained only as historical evidence and do not describe the current result. The baseline findings included hidden file-input labels, collapsed/tablet navigation link names, a revisions scroll-region focus issue, and mobile report-action overflow.

Historical browser captures were also invalidated by the workspace `initialData` semantic bug, which produced `Untitled`/default-geometry content; by a URL/tab source-of-truth issue; and by a public-share route mismatch that left `useParams().token` undefined. Those targeted issues were fixed. Current click evidence uses a real share token and opens its PDF on a phone.

## Fix and evidence register

| ID | Screen reference | Historical finding | Current status |
|---|---|---|---|
| UI-001 | `S-31` sidebar/workspace controls | Historical `link-name` findings in the collapsed/tablet shell. | Current selected automated axe matrix is clean; full manual keyboard/screen-reader review remains open. |
| UI-002 | `S-18`, `S-22` file upload controls | Historical hidden file-input `label` findings. | Current selected automated axe matrix is clean; all-state and manual accessibility review remain open. |
| UI-003 | `S-23` revisions | Historical `scrollable-region-focusable` findings. | Current selected automated axe matrix is clean; manual keyboard review remains open. |
| UI-004 | `S-12` report detail, mobile sizes | Historical mobile horizontal overflow. | Current automated spill matrix is clean; long-content and interaction-state review remain open. |
| UI-005 | `S-17` workspace/project tabs | Historical workspace data cached as project `initialData`. | Fixed; current populated-route captures and targeted flows no longer claim the stale content. |
| UI-006 | `S-20` checks and project tabs | Historical URL/navigation mismatch. | Fixed by making the URL the source of truth; current targeted navigation evidence passes. |
| UI-007 | `S-06` public shared report | Historical route mismatch left the share token undefined. | Fixed; CLICK-12/12 uses a real token and opens the PDF on a phone. |
| UI-008 | `S-21` envelope | Historical invented 2D width/depth and camera/face presentation issues. | Numeric geometry now comes from API data; SwiftShader WebGL smoke and targeted final recapture pass with no page errors and visually clean latest depth fix. This is not real-device performance or full 3D conformance evidence. |
| UI-009 | `S-17` project facts and pack presentation | Historical location/pack display mismatch. | Fixed and covered by current targeted evidence; full visual/design review remains open. |

## Coverage and limitations

The current automated check proves only document overflow, horizontal spill, captured page errors, and selected axe results on the listed populated routes, viewports, and themes. It does not prove every screen, state, role, content size, or interaction. The following remain **not covered**:

- loading, empty, error/retry, permission-limited, offline, and destructive-confirmation states for every screen;
- 300 findings, 5,000 projects, 60-page PDFs, multilingual names, 30 MB DXF, slow 4G, and other worst cases;
- clipping, overlap, spacing, design-token and visual-regression review; annotated red boxes; 15 before/after captures; or expert nine-line scores;
- manual keyboard traversal of all flows, screen-reader behavior, focus order, reduced motion, 200% zoom, and 320px reflow;
- complete Lighthouse and performance measurements;
- actual-device WebGL performance and poster/device fallback review. SwiftShader smoke and the targeted final recapture are not device-performance or full 3D-conformance results; the 364-case matrix used reduced-motion 2D fallback before later 3D-only changes;
- exhaustive crawler, all roles and endpoints, or all required viewports for every inventory item.

## Release status

The populated-route automated matrix is a narrow **PASS**. The full UI/Section 13 gate remains **NOT PASS** until the missing state, worst-case, manual accessibility, visual, performance, and expert-score evidence is complete. Publication is held by the user’s no-ship gate; there is no live URL. The actual browser DXF workflow video is a separate narrow **PASS** and is not a full-scroll or full-screen-story proof.

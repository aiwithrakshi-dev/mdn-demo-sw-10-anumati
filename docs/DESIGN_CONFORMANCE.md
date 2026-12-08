# Anumati design conformance report

**Snapshot:** 2026-12-03. **Decision:** design/UI conformance is **NOT PASS**. The current populated-route automated matrix is clean within its narrow scope; the requested full design and accessibility conformance evidence is not complete.

## Plain-language conformance summary

The visual system is coherent enough for a seeded demo, and the app shell, project tabs, forms, reports, documents, share view, and DXF presentation are present. The current automated matrix contains 364 captures across 26 routes, seven exact viewports, and two themes with zero document overflow, horizontal spill, captured page errors, or selected axe violations.

That result is not the full Section 13 conformance review. All loading/empty/error/permission/offline/destructive states, worst-case content, clipping/overlap/spacing/token review, manual keyboard and screen-reader checks, reduced motion, 200% zoom, 320px reflow, visual regression, `lint:design`, Lighthouse, actual-device 3D performance, and expert nine-line scores remain unproven. The full conformance decision therefore remains **NOT PASS**.

## Conformance register

| ID | Inventory reference | Historical issue / requirement | Current status |
|---|---|---|---|
| DC-001 | `S-31` app shell/sidebar | Historical `link-name` findings in tablet/collapsed navigation. | Current selected automated axe matrix is clean; full manual keyboard/screen-reader review remains open. |
| DC-002 | `S-18`, `S-22` file upload controls | Historical hidden file-input `label` findings. | Current selected automated axe matrix is clean; all-state/manual accessibility review remains open. |
| DC-003 | `S-23` revisions | Historical `scrollable-region-focusable` findings. | Current selected automated axe matrix is clean; manual keyboard review remains open. |
| DC-004 | `S-12` report detail | Historical mobile horizontal overflow including report actions. | Current automated spill matrix is clean; long-content and interaction-state review remains open. |
| DC-005 | `S-17` workspace/project tabs | Historical workspace data incorrectly passed as `ProjectWorkspace` `initialData`, producing `Untitled`/default geometry. | Fixed; current targeted and populated-route evidence no longer reports the stale content. |
| DC-006 | `S-20` checks and project tabs | Historical URL/navigation mismatch. | Fixed by making the URL the source of truth; current targeted navigation evidence passes. |
| DC-007 | `S-06` public shared report | Historical route mismatch left `useParams().token` undefined. | Fixed; CLICK-12/12 uses a real token and opens its PDF on a phone. |
| DC-008 | `S-21` envelope | Historical invented 2D SVG width/depth and later camera/face presentation issues. | Numeric geometry now comes from API data; SwiftShader WebGL smoke and targeted final recapture pass with no page errors and visually clean latest depth fix. Real-device performance and full 3D conformance remain unproven. |
| DC-009 | `S-17`/project facts and rule-pack presentation | Historical location and pack display mismatch. | Fixed and covered by current targeted evidence; full visual/design review remains open. |

## Current automated baseline

The current supplied UI artifact contains **364 captures** across 26 routes, seven exact viewport sizes (360×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080), and two themes. It reports:

- document overflow: **0**;
- horizontal spill: **0**;
- captured page errors: **0**;
- selected axe violation cases: **0**.

The historical pre-fix artifact contained **72 attention cases** (68 axe-hit and four overflow-hit cases). Those counts are historical only and must not be substituted for the current result or used to claim complete conformance. The automated harness checks only the listed overflow, spill, page-error, and selected axe fields; it does not implement the full Section 13 requirement.

## Required conformance still not covered

The following are **not covered** and must not be reported as passing without evidence:

- all loading, empty, error/retry, permission, offline, and destructive states;
- both themes and all required viewports for every inventory screen in every state;
- worst cases: 300 findings, 5,000 projects, 60-page PDFs, multilingual names, 30 MB DXF, slow 4G;
- clipping, overlap, spacing, design-token review, annotated red boxes, 15 before/after images, and expert nine-line scores;
- manual keyboard completion of all flows, screen-reader testing, focus-order review, 200% zoom, and 320px reflow;
- reduced-motion behavior, visual regression, `lint:design`, style-guide conformance, and Lighthouse;
- actual-device WebGL performance, poster/device fallback, and reduced-motion 3D behavior. SwiftShader smoke and the targeted envelope recapture are not device-performance or full 3D-conformance evidence;
- exhaustive crawler, every role/every endpoint, PDF trace, jobs, outbox, and full file/restart trace.

The actual browser DXF workflow video is a narrow **PASS**, explicitly not a full-scroll story. API authentication/security flows pass in their named scope only.

## Final decision and handoff

The populated-route automated matrix is a narrow **PASS**, but design conformance remains **NOT PASS** until the missing states, worst cases, manual accessibility, visual/design, performance, 3D, and expert-score evidence is complete. Publication is held by the user’s no-ship gate, and there is no live URL.

## Requested recorded-video update — 2026-12-03

The new `/about` section is immediately after the existing hero. It reuses paper/graphite/cobalt surface and status variables, Archivo/IBM Plex Mono inheritance, existing typography/spacing/radius tokens, and 1.5 px lucide strokes. The video has explicit 1280 × 800 dimensions and an 8:5 aspect ratio. Responsive chapter controls stack on narrow screens, Play/Pause has a phone-sized target, and focus outlines are explicit. English captions, a transcript, labelled native controls and a load-failure message support access. Reduced motion disables autoplay; visible-section/document-visibility checks pause automatic playback.

A focused read-only component review identified an early finding chapter and visibility-driven manual-pause override. The finding seek was aligned to 16 seconds and intentional user pause is retained. Final desktop/phone section captures were visually inspected: no cropped section copy or overlapping controls was found. This is only a scoped review of the added section, not certification of the missing whole-product checks above. Full design conformance remains **NOT PASS**.


## 2026-12-04 — Attribution and narrated recordings (scoped update)

Linked MyDesignNexus credit is present across route branches and project-owned source. All ten existing exports plus the new 144.76-second feature tour are permanently watermarked and narrated. The exact 30-second workflow retains muted autoplay and adds opt-in sound synchronized with native mute controls. Final TypeScript/build and 24 unit tests pass; 20 playback cases and 10 attribution cases pass. Independent full-video AV reviews report no blockers; speech transcription verifies the tour. See `docs/BRANDING_AND_VIDEO.md` and current manifests. These checks are scoped and do not replace Sections 13/14/18: whole-product production readiness remains NOT PASS. No new publication is authorized or claimed.


## WhatsApp Contact us — 4 December 2026

The shared footer now displays “Contact us on WhatsApp” and +91 8861 241984, linking to https://wa.me/918861241984. It is available across landing, authentication, app, shared-report and 404 routes, uses an accessible link name and a 48-pixel minimum touch target, wraps safely and retains phone navigation clearance. Opening the link is user-initiated; no message is automatically sent. All 10 desktop/phone attribution/contact cases pass, including exact link/number, safe new-tab attributes, touch target and document-overflow checks. TypeScript, build and 24 unit tests pass. Both main video checksums match the prior audio/visual-reviewed exports. No new video rendering or publication; whole-product acceptance gates remain NOT PASS.

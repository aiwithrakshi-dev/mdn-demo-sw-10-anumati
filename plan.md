# Anumati implementation plan

Construction-tech SaaS for architects and builders. The supplied master brief is the requirements source; implementation will preserve sample-rule disclaimers and never imply authority approval.

## Design
Use the specified Drafting table direction: warm paper #F6F4EE, white surfaces, graphite #1A1A17, cobalt #2442A8, checker red #B4321F. Archivo UI and IBM Plex Mono measurements. A precise architectural A mark, dimension-line dividers, fine borders, flat surfaces, restrained 8px corners. Desktop uses a persistent 232px sidebar and fluid content; mobile uses compact navigation and stacked panels. Prioritize needs-you tasks and a working-project drawing over decorative illustration. GSAP entrances are scoped, short and disabled for reduced motion. Brand: precise, calm, accountable. Voice: “Get it right before you submit.” / “Review the rear setback.”

## Architecture
- client/src: React TypeScript app, shared UI, dashboard, project workspace and public authentication/report pages.
- server: Express REST /api/v1, custom email/password session authentication, tenant-scoped Drizzle persistence and deterministic rules.
- shared: product constants, API types and validation.
- drizzle: additive managed MySQL migrations.
- docs: implementation decisions, execution evidence and outstanding acceptance criteria.

## Build sequence
1. Design foundations, tokens, plan and shared contracts.
2. Managed database schema, deterministic demo seed, email/password sessions and tenant-scoped REST API.
3. Workspace shell, dashboard, projects, filters, project creation and activity.
4. Project tabs, plan data, deterministic checks, findings, documents, reports and simulated submission.
5. Login, public sample report, rule packs, settings and living design guide.
6. Type checks, automated API/domain tests, responsive UI audit, feature review and fixes.
7. Save checkpoint and deliver evidence with explicit limitations.

## Constraints and disclosure
The master brief describes a very large production system. Do not claim full production readiness or mark untested checklist entries passed. Fully implemented flows must persist to the managed database; absent advanced capabilities must be documented, not represented by fake success. The public entry is a read-only seeded demonstration dashboard; protected app writes require a real application session.


## Recorded build outcome — 3 December 2026

The core functional demo is implemented with real managed persistence, ASCII DXF parsing, seven deterministic checks, private files, report approval/sharing/revocation and reset-token handling. The dashboard and project workflow are not the complete requested production system. Root remains the public demo dashboard, with abbreviated marketing at `/about`.

The workspace query's invalid initial-data shortcut, URL/tab desynchronisation, public-share missing route token, misleading schematic dimensions, upload/navigation labels and mobile report-action overflow were identified and repaired during audit. The source of truth for current checks is the machine-readable evidence and audit reports; partial browser checks must not be promoted into full acceptance.

Outstanding work includes calibrated PDF tracing, persisted drawing polygons, full rule governance/40 rules/22-document editor, queries and deviations, teams/invites/onboarding/legal/jobs, immutable snapshots, strict design conformance, full manual and automated audits, and performance budgets. A 3492 ms API check and 250.64 KB gzip lazy 3D chunk currently exceed requirements. No publication is authorised by the incomplete gate; save a checkpoint and deliver evidence without claiming a live production app.


## 30-second walkthrough update

Reuse the real recorded DXF workflow to make an exact 30-second silent MP4. Store video, poster and captions in `client/public/videos/` and render a responsive token-styled section immediately after the `/about` hero. Muted inline playback loops automatically when visible; native controls and chapter buttons support manual use. Respect reduced-motion preference and pause hidden/off-screen playback. Keep the root demo dashboard and the existing publication gate unchanged.

## Landing-first routing correction

The latest request supersedes the prior root-dashboard decision: make `/` the public marketing landing page including the recorded workflow, keep the workspace dashboard at `/app`, and retain `/about` as a redirect to the canonical landing route. Update demo/workspace calls to action to `/app` while sample-plan actions remain `/app/projects`. Preserve authentication redirects into `/app` and shared-report routes. Route the public page independently of workspace data loading.

## Attribution and media accessibility update — 4 December 2026

Add one reusable, visible, token-styled credit footer to the normal flow of every rendered route, including landing, authentication, workspace, shared report, and `/404`: “Designed and developed by MyDesignNexus” linking to `https://www.mydesignnexus.in/`. Keep it accessible, non-obstructive, and clear of the phone bottom navigation. Add the same design/development attribution as headers to project-owned TS/TSX/CSS/Python source in `client/src`, `server`, `shared`, and `scripts`, while preserving shebangs and excluding generated/vendor/dependency/migration/license/raw-user-document files.

Add an explicit accessible sound toggle to the existing 30-second workflow video. Autoplay remains muted; sound is enabled only after user opt-in. Update the nearby copy/transcript note to state the muted-start and narration behavior without changing the clip or its timing. Add a focused Playwright attribution audit for root, login, app, share, and `/404` at desktop and phone viewports; the parent agent will run the browser audit after its runtime restart. Verify with the source checks, tests, and production build without restarting the server or committing/pushing.


## WhatsApp contact update — 4 December 2026

Extend the existing shared normal-flow credit footer with an accessible “Contact us on WhatsApp” link and the exact supplied display number +91 8861 241984. Use https://wa.me/918861241984 with no prefilled message or automatic sending. Reuse token colors and wrap footer content on phones, preserving bottom-navigation clearance. Existing credited source and narrated/watermarked videos remain unchanged; save this scoped update without publication.

# Implementation decisions

- Preserve the managed React/Vite/Express/Drizzle MySQL starter and add REST resources without introducing external databases or payment services.
- Use custom email/password authentication as explicitly requested. Preview requires SameSite=None; Secure cookies rather than Lax in the embedded HTTPS context.
- The root route is a read-only public seeded demo dashboard. Real login is required for writes; this is not a simulated authenticated session.
- A product-specific vector floor plan replaces stock imagery. Architectural SVG uses the same semantic colour tokens.
- The envelope has a labelled 2D fallback in this build; no unsupported 3D capability is claimed.
- Keep later acceptance criteria open when an implementation or evidence is absent. A useful demo workspace is not equivalent to full production certification.
- Existing starter files unrelated to custom authentication may remain unused; the new client entry does not redirect custom sessions to Manus OAuth.

## Current status decisions — 2026-12-03

- Treat `pnpm check`, production build, `pnpm test` 24/24, API flow audit 15/15, corrected click audit 12/12, narrow lockout PASS, restart persistence 5/5, populated-route UI matrix 364/364, and the actual DXF recording as bounded evidence only. None is a production gate.
- Label the pre-fix 72-case browser baseline historical. The current UI summary covers 364 populated-route captures across 26 routes, seven exact viewports, and two themes with zero overflow, horizontal spill, captured page errors, and selected axe violations. This is not the full Section 13 audit.
- Record that the workspace `initialData` semantic bug, URL/tab source-of-truth bug, public-share route mismatch, invented 2D width/depth, and location/pack display issues were fixed and are covered by current targeted evidence. Do not repeat them as current open bugs.
- Keep the root public demo dashboard versus `/about` marketing/about route deviation explicit. Do not claim the full marketing/GSAP story; the `/about` recording is only the implemented page, not a full scroll story.
- Describe the current rules implementation as seven deterministic, boundary-tested rule categories. Do not claim the approximately 40-rule target, a safe authorable JSON expression runtime, the 22-item document editor, rule-pack publishing, or immutable snapshots.
- Describe the current geometry accurately: real ASCII DXF parsing is exercised; the Envelope view is synthetic rectangular SVG/3D from aggregate plan values rather than full persisted DXF polygon geometry; PDF tracing/calibration/text extraction are not implemented.
- Record WebGL as bounded SwiftShader smoke plus targeted recapture evidence: one canvas, front/top/side/reset captures, no page errors, and visually clean latest depth fix after fit-bounds/orientation/measured-face-height/depth-offset/reset fixes. SwiftShader is not real-device performance or full 3D conformance evidence. The 364-case UI matrix used reduced-motion 2D fallback before these later 3D-only changes.
- Keep file safety claims precise: genuine PDF/JPG/PNG uploads are type-sniffed, stored privately when available, linked to checklist records, and downloaded with signed URLs; storage failure returns 503 rather than fake success.
- Keep authentication claims precise: all seven demo logins pass in CLICK-12/12; reset tokens are hashed, expire after 30 minutes, are single-use, and revoke existing sessions. The sacrificial lockout test passes with HTTP 401 and a locked message on the sixth attempt plus valid-password rejection; the 15-minute duration is source-inspected, not elapsed-time tested. Invites and real email remain unimplemented.
- Keep share-link claims precise: backend revocation and the Report Detail revoke button are implemented; the corrected `/r/:token` route and real-token phone/PDF path pass the limited click audit. This does not prove complete phone/browser, long-content, or all-state coverage.
- SSE was removed rather than faked. Do not document a ready/closed stream as if upload, check, or notification streaming existed.
- Record current measured performance: initial JS **154.26 KB gzip**; lazy core 3D/events **250.64 KB gzip**, over the 220 KB target; observed repeatable check **3492 ms**, over the requested two-second budget; Lighthouse not run. API health `200` is not database readiness.
- Startup no longer performs destructive legacy repair. The idempotent seed skips a nonempty database, the guarded manual sample fix has already run for this snapshot, and a full transactional seed marker is absent.
- Maintain the outstanding release list: PDF tracing, query CRUD, persisted deviations, revision diffs, admin/team/invites/onboarding/legal, full marketing GSAP story, scheduled jobs, 40-rule/22-item document-editor scope, immutable snapshots, security hardening, real-device 3D performance/fallback coverage, full manual accessibility and worst-case UI coverage, and full UI/feature audits.
- Do not claim invented 9/10 screen scores, all-state coverage, strict-lint/design passes, complete browser results, production readiness, publication, or a live URL. The production gate remains NOT PASS until all required scope and audits are complete.

## Recorded-video update — 2026-12-03

- Interpret “after hero” as directly after the existing marketing hero on `/about`; preserve the root read-only dashboard instead of changing the app's route architecture for a video request.
- Reuse and trim the real recorded DXF workflow rather than generate a simulated interface; save the silent 30-second H.264 video, poster and WebVTT inside `client/public/videos/` as explicitly requested.
- Use muted, looping, inline autoplay only while visible, with native and labelled manual playback controls. Browser autoplay policy and reduced-motion preference may require intentional manual play; a manual pause must survive visibility changes.
- Keep numeric plan-input correction distinct from CAD editing and pre-check success distinct from approval. Keep automatic publication disabled and retain the incomplete product release gate.
- After the added video component, the current initial JS is **156.16 KB gzip**; the unchanged lazy 3D/events chunk remains **250.64 KB gzip**. This does not resolve the existing performance audit gaps.

## Landing-first routing correction — 2026-12-03

The user's route correction supersedes the earlier root-dashboard interpretation. `/` now renders the public marketing landing page and its 30-second workflow video without fetching workspace data. `/app` remains the dashboard; `/about` is a replace-history redirect to `/`. Demo/workspace links target `/app`, sample-plan links target `/app/projects`, and sign-in still ends at `/app`. Shared-report and API routes are unchanged. Future capture/audit scripts use the canonical landing/dashboard paths. This correction is saved separately from publication and does not change the outstanding whole-product release gate.

- 2026-12-04: Use a normal-flow linked credit and provenance-safe source headers; exclude generated/vendor source, migrations, licenses and raw requirements. Burn mydesignnexus and the exact URL into every existing video export. Explain full feature coverage through a longer read-only tour rather than misleadingly squeezing all functions into 30 seconds. Keep autoplay muted and require user opt-in audio; acknowledge incomplete workflows.

- 2026-12-04: Add the user's WhatsApp contact +91 8861 241984 to the shared attribution footer via https://wa.me/918861241984. This is a user-initiated external contact link, not the app's simulated authority-messaging integration; no message is prefilled or sent automatically. Keep prior narrated/watermarked recordings unchanged.

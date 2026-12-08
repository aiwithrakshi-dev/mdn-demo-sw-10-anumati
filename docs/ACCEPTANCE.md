# Anumati acceptance checklist

**Snapshot:** 2026-12-03. **Decision: production gate NOT PASS.** This is a seeded functional demo and pre-check copilot, not full production acceptance. The requirements require all scope plus the complete UI and feature audits before shipping. No checkbox below is checked merely because a narrower path passed.

The historical pre-fix browser set contained 72 attention cases and is invalidated. Current fixes include workspace data semantics, URL-driven tabs, matching `/r/:token` routing, removal of invented 2D width/depth, and corrected location/pack display. The current populated-route automated matrix is a narrow pass; it does not convert the compound acceptance criteria into passes.

## Final acceptance criteria

- [ ] **All seven demo accounts sign in; wrong passwords fail clearly; a sixth wrong attempt locks the account for 15 minutes.** Evidence: CLICK-12/12 proves all seven demo logins and invalid-password rejection. A separate sacrificial-account test proves five wrong-password 401 responses, a sixth 401 with the locked message, and correct-password rejection while locked. The 15-minute duration is source-inspected, not elapsed-time tested; the complete auth matrix remains unproven.

- [ ] **A new firm completes onboarding and the guided first check.** Evidence: FLOW-15/15 proves signup creates an authenticated owner and a project can be created. Full onboarding, team invite, and guided first check remain outstanding.

- [ ] **A seeded DXF uploads, maps layers, and produces correct areas/setbacks matching hand calculations; a seeded PDF calibrates/traces to the same values within 1%.** Evidence: FLOW-15/15 proves the exercised real ASCII DXF import and aggregate plan values. Full layer mapping and PDF calibration/tracing are not implemented; PDF tracing is not evidenced.

- [ ] **A check runs in under 2 seconds; every Fail and Warning shows measured, allowed, difference, clause, and computed fix; “Show on drawing” zooms to the right edge.** Evidence: deterministic boundary-tested paths and finding fields exist, but the latest repeatable-check detail reports **3492 ms**, exceeding the requested two-second budget. Exact drawing focus is not proven.

- [ ] **The 30 × 40 sample fails the rear setback on revision 1, passes on revision 2, and the diff shows it resolved.** Evidence: FLOW-15/15 proves an audit-project rear-setback failure and correction survives reload. The required seeded revision diff is not implemented.

- [ ] **The checklist blocks “Ready to submit” for missing/expired documents; reports generate as PDF and open from a share link on a phone.** Evidence: FLOW-15/15 proves report approval/share, report-scoped JSON, anonymous PDF, genuine PDF bytes, and revocation. CLICK-12/12 exercises the corrected `/r/:token` path with a real token and opens its PDF on a phone. Full checklist lifecycle/expiry blocking and long-content coverage remain pending.

- [ ] **Submissions, queries, and deviation check work; publishing pack version 2 shows “New rules available” with a preview on affected projects.** Evidence: a simulated submission path exists. Query CRUD, persisted deviation checks, pack publishing, and affected-project preview remain absent.

- [ ] **Cross-organisation isolation holds and only platform admins can edit packs (tests prove it).** Evidence: FLOW-15/15 proves the exercised cross-organisation audit project is not readable/mutable. No pack-edit endpoint exists and the every-role/every-endpoint test matrix is not complete.

- [ ] **`docs/UI_AUDIT_REPORT.md`: automated layout checks pass at all seven viewports in both themes, every screen scores at least 9 on every line, and no Critical/High/Medium finding is open.** Evidence: the populated-route matrix is **364/364 PASS** across 26 routes, seven exact viewports, and two themes with zero overflow, horizontal spill, page errors, and selected axe violations. The compound criterion remains unchecked because it also requires all states, worst cases, clipping/overlap/spacing/token review, manual accessibility, visual regression, and expert 9/10 scores, none of which is complete.

- [ ] **`docs/FEATURE_AUDIT_REPORT.md`: every feature matrix row passes, the crawler finds no dead controls/errors, and data/files survive a server restart.** Evidence: CLICK-12/12, FLOW-15/15, and RESTART-5/5 pass within named scopes. The full feature audit, all-role/all-file/restart/job coverage, and missing workflows remain pending.

- [ ] **`lint:design`, the style guide and visual regression pass; motion respects reduced motion; 3D appears only where allowed with poster and 2D fallbacks.** Evidence: the narrow UI matrix has no selected axe/overflow/page-error cases and used reduced-motion 2D fallback. SwiftShader WebGL smoke plus the targeted final recapture cover a canvas with front/top/side/reset and no page errors, with the latest depth fix visually clean. Real-device performance, full fallback/poster review, and full design/lint/visual regression remain unproven.

- [ ] **Performance budgets and Lighthouse targets are met; all tests pass; axe shows zero serious/critical violations.** Evidence: `pnpm check` PASS, `pnpm test` PASS 24/24, production build PASS, and the narrow UI matrix has zero selected axe cases. Initial JS is **154.26 KB gzip**; the lazy core 3D/events chunk is **250.64 KB gzip** over the 220 KB target; the observed repeatable check is **3492 ms** over the 2-second budget; Lighthouse is not run. This is not a performance acceptance pass.

- [ ] **The repository contains no Supabase, payment, or third-party database code/dependency.** Evidence: architecture documents Manus managed MySQL/Drizzle and no payment flow. A complete dependency/code audit is not claimed here.

## Evidence ledger

| Evidence ID | Result | Scope and limitation |
|---|---|---|
| E-01 | `pnpm check` **PASS** | TypeScript check only; not production QA. |
| E-02 | Production build **PASS** | Build only; not deployment/performance proof. Current initial JS is 154.26 KB gzip and lazy events/3D is 250.64 KB gzip. |
| E-03 | `pnpm test` **24/24 PASS** | Current deterministic/unit suite; does not prove every requirements test category. |
| E-04 | Corrected `scripts/click-audit.ts` **12/12 PASS** | Limited authentication/basic-navigation scope; all seven logins plus real-token public share/PDF; explicitly not exhaustive. |
| E-05 | Latest API flow audit **15/15 PASS** | Named signup/project/DXF/check/report/share/tenant/session/file/revoke/reset flows; not comprehensive Section 5/14 coverage. |
| E-06 | `docs/ui-audit-summary.json` **364/364 narrow PASS** | 26 routes, seven exact viewports, two themes; zero overflow, horizontal spill, page errors, and selected axe violations. Implemented populated routes only; not the full Section 13 matrix. |
| E-07 | Lockout audit **PASS** | Sacrificial account: five incorrect passwords return 401, sixth returns 401 with locked message, valid password is rejected while locked. 15-minute duration is source-inspected, not elapsed-time tested. |
| E-08 | File/reset boundaries | Genuine PDF/JPG/PNG type-sniffed and privately stored with signed downloads; storage failure returns 503; reset tokens are hashed, 30-minute, single-use, and revoke sessions; real email not delivered. |
| E-09 | Performance snapshot | Initial JS 154.26 KB gzip; lazy core 3D/events 250.64 KB gzip over target; observed repeatable check 3492 ms over the requested 2-second budget; Lighthouse not run. |
| E-10 | Source/schema inspection | Confirms implemented route/API/schema surface and explicit missing paths; not an executed full acceptance test. |
| E-11 | Managed-runtime restart persistence **5/5 PASS** | Named project plan, revisions, report PDF, uploaded private PDF, and revocation persistence; not complete job/all-file/readiness coverage. |
| E-12 | Actual browser recordings | DXF upload/check/correction recording PASS (31.8 seconds); `/about` recording covers the implemented page only, not the full scroll story. |
| E-13 | WebGL smoke and targeted recapture **PASS** | SwiftShader canvas/front/top/side/reset captures with no page errors and visually clean latest depth fix. Not real-device performance or full 3D conformance; the 364-case matrix used reduced-motion 2D fallback before later 3D-only changes. |

## Required blockers and next actions

1. Complete the full UI matrix beyond populated routes: loading, empty, error/retry, permission, offline, destructive, long-content, worst-case, clipping/overlap/spacing/token, keyboard/screen-reader/manual accessibility, reduced motion, visual regression, performance, and expert scoring.
2. Implement PDF rendering/text extraction, calibrated tracing, vector snapping, persisted geometry, and DXF/PDF parity evidence.
3. Complete query CRUD/lifecycle, persisted deviation calculations, revision diffs, checklist lifecycle/expiry jobs, and worker/job/restart/file-survival verification.
4. Implement admin/team/invites/onboarding/legal pages, the full marketing/GSAP story, 40-rule authoring/evaluation, 22-item document editor, immutable snapshots, publishing/diff/preview, and platform governance.
5. Complete security/RBAC/endpoint isolation, strict deployment headers/rates, audit logging, and all role/tenant tests.
6. Treat the targeted SwiftShader 3D recapture as bounded evidence, then complete real-device performance/fallback/reduced-motion coverage; reduce the lazy 3D/events chunk below the 220 KB target, reduce the observed 3492 ms check below two seconds, run Lighthouse, and complete the full feature execution audit.

Until these actions are complete, present Anumati only as a seeded functional demonstration and pre-check copilot, never as production-ready permitting software or an approval/submission service. Publication is not done and there is no live URL.

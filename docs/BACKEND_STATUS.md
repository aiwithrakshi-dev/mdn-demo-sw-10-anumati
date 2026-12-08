# Anumati backend status

**Snapshot:** 2026-12-03. This document records the current functional-demo backend, not production acceptance. `pnpm check` passes, `pnpm test` passes 24/24, the production build passes, the latest named API flow audit passes 15/15, and the corrected click audit passes 12/12 within its limited auth/basic-navigation scope.

## Integration

Import `registerAnumatiRoutes` from `server/anumati.ts` and call `registerAnumatiRoutes(app)` in `server/_core/index.ts` after the JSON/urlencoded body parsers and before the Vite/static fallback. Run the Drizzle migration before starting the server.

Startup no longer performs a destructive legacy repair. The idempotent seed skips a nonempty database, and a guarded manual sample fix has already been run for this snapshot; a full transactional seed marker is absent. The seeded deterministic share token may be exposed by the demo while its approved report remains unexpired. It is demo data, not a production credential or publication claim. Real email delivery is not configured.

An API health `200` only proves that the health route responds. It does **not** prove database readiness, migrations, private storage readiness, job readiness, or production deploy readiness.

## Implemented and evidenced

- Additive Drizzle/MySQL tables under the `anumati_*` namespace; starter OAuth `users` remains untouched.
- Tenant-scoped custom email/password users, bcrypt password hashes, 14-day hashed sessions in `an_session`, sliding renewal, five-attempt/15-minute lockout logic, login/logout/me/signup. A narrow sacrificial-account test passes: five wrong passwords return 401, the sixth returns 401 with the locked-account message, and a correct password is rejected while locked. The 15-minute duration is source-inspected, not elapsed-time tested.
- Public `/api/v1/demo` and `/api/v1/demo/projects/:id`; authenticated workspace/project creation/detail, plan updates, deterministic checks, findings acceptance, document uploads, real ASCII DXF uploads, submissions, PDF reports, approval, private share links and public report/PDF views.
- Checks use the project’s pinned rule-pack version. Exact passing boundaries pass and continuous positive near-limit margins warn. Readiness requires no open fail/needs-info, accepted warning notes, and required documents present/unexpired in the exercised path.
- The current evaluator covers seven rule categories/boundary-tested paths. It is deterministic TypeScript logic, not the full approximately 40-rule authorable JSON-expression engine.
- Real ASCII DXF upload parsing persists aggregate plan values and appends a revision. The current Envelope presentation is synthetic rectangular SVG/3D from aggregate plan data; it is not a full persisted DXF polygon model.
- Genuine PDF/JPG/PNG uploads are type-sniffed, linked to the checklist/document records, stored privately when storage is available, and served through signed downloads. A private-storage failure returns `503`; the API does not report fake success. PDF drawing tracing/text extraction/calibration is not implemented.
- Report payloads are deliberately whitelisted: approved report metadata, organisation/project/revision/pack, report-check findings, checklist metadata without private file keys, disclaimer, and PDF URL.
- Share-link revocation is implemented in the backend and exposed by the Report Detail revoke button; revoked anonymous JSON/PDF access is rejected. The corrected `/r/:token` route is exercised by CLICK-12/12 with a real token and phone PDF opening.
- SSE was removed rather than faked. No upload/check/notification progress stream is claimed.

## Exact API response contracts for the exercised surface

`GET /api/v1/demo` and `GET /api/v1/workspace` return `{ org, user, projects, stats, needs, checks, reports, activity, statusCounts, rulePacks }`. `reports` contains only persisted records: `{ id, projectId, projectName, status, revision, createdAt, packVersion }`.

`GET /api/v1/projects/:id` returns `{ ...project, plan, findings, documents, revisions, submissions, reports }`; `plan` is in public display units. `POST /api/v1/projects/:id/checks` returns `{ check: { id, pass, fail, warning, revision, packVersion, ranAt }, findings }`.

`POST /api/v1/projects/:id/drawings` accepts multipart field `file` with the exercised DXF path and returns parsed layers/geometry/warnings and a revision. `POST /api/v1/projects/:id/documents` accepts type-sniffed PDF/JPG/PNG uploads and returns the persisted document metadata and signed-download behavior where storage is available.

## Unsupported or incomplete backend scope

- Full PDF drawing text extraction, scale calibration, tracing, vector snapping, persisted geometry, and report annotations are not implemented; PDF uploads are document uploads only.
- Queries CRUD/lifecycle and persisted deviation checks are not implemented. Revision comparison/diff and immutable sanctioned snapshots are not implemented.
- The full 40-rule engine, 22-item checklist editor, expression authoring/runtime, rule tests, source/table governance, immutable pack publishing, pack diff, affected-project previews, and admin rule-pack APIs are not implemented.
- Admin organisations/users/system, team management, invites, scheduled jobs, `job_runs`, outbox, notifications, comments, and full audit-log workflows remain unsupported.
- Real authority, e-Khata, email, and WhatsApp integrations remain disconnected. Submission text is simulated and no endpoint claims to contact a government portal.
- Managed private storage is used when configured. The exercised failure behavior is an explicit `503`; the managed-runtime generation-3 restart audit passes 5/5 for project plan, revisions, report PDF, uploaded private PDF, and revocation persistence. This is not proof of complete all-file/job/readiness coverage.
- Full RBAC/endpoint matrix, security hardening, deployment headers/rate limits, database readiness, and storage/job readiness are not complete.

## Production boundary

Initial JS is **154.26 KB gzip**. The lazy core 3D/events chunk is **250.64 KB gzip**, above the 220 KB target. The repeatable-check flow detail reports **3492 ms**, exceeding the requested two-second check budget; that performance requirement is observed unmet for that case. SwiftShader WebGL smoke evidence exists, but real-device performance and Lighthouse have not been run. The latest API flow result, narrow click result, and populated-route UI matrix are not comprehensive audits. The production gate is **NOT PASS**, publication is not done, and there is no live URL.

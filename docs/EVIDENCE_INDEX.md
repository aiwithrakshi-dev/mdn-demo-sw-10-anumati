# Visual evidence index

These are screenshots of the implemented application, not mockups. Most desktop views are supplied in both themes at 1440 px. The complete populated-route matrix is in `screenshots/`; its machine-readable scope and zero-finding result are in `ui-audit-summary.json`. That result is narrower than the complete Section 13 audit.

| Requested view | File(s), relative to this directory | Boundary |
|---|---|---|
| Landing hero | `evidence/landing-hero-light.png`, `evidence/landing-hero-dark.png` | Abbreviated `/about`, not the specified full root marketing story |
| Dashboard | `evidence/dashboard-light.png`, `evidence/dashboard-dark.png` | Real API-backed demo metrics; MiniPlan is an illustrative NTS sample |
| Drawing viewer | `evidence/drawing-viewer-light.png`, `evidence/drawing-viewer-dark.png` | Aggregate-plan schematic, not persisted DXF vertices |
| Focused finding / findings | `evidence/drawing-viewer-focused-light.png`, `evidence/drawing-viewer-focused-dark.png`, `evidence/findings-light.png`, `evidence/findings-dark.png` | Rear-setback selection at 1.15 m against 1.50 m; schematic focus, not exact CAD-edge navigation |
| Envelope fallback | `evidence/envelope-fallback-light.png`, `evidence/envelope-fallback-dark.png` | Reduced-motion 2D fallback |
| Actual WebGL envelope | `evidence/envelope-3d.png`, `evidence/envelope-3d-front.png`, `evidence/envelope-3d-top.png`, `evidence/envelope-3d-side.png`, `evidence/envelope-3d-reset.png` | SwiftShader test, derived NTS geometry; not real-device performance |
| Checklist | `evidence/checklist-light.png`, `evidence/checklist-dark.png` | Implemented document checklist view, not the complete governance/editor system |
| Report | `evidence/report-light.png`, `evidence/report-dark.png` | Pre-submission report; approval is for sharing only |
| Shared report on phone | `evidence/shared-report-phone.png` | Anonymous report token and PDF regression verified at 390 × 844 |
| Rule-pack diff | **Unavailable** | Not implemented. The read-only pack view is not a diff and is not presented as one. |
| Design-system page | `evidence/design-system-light.png`, `evidence/design-system-dark.png` | Living reference page; strict design conformance remains open |

## Actual browser recordings

`recordings/dxf-upload-to-fix.mp4` shows DXF upload, a failed rear setback, numeric plan correction and a passing rear setback. `recordings/marketing-walkthrough.mp4` shows only the implemented abbreviated marketing page. The requested full scroll-story recording is unavailable because that story is not implemented. Videos are silent, 1280 × 800 H.264; stream metadata and the workflow manifest are included.

## Historical evidence

`ui-audit-before-fixes.json` and its log retain the earlier 364-case run with 72 attention cases. The latest `ui-audit-results.json` and `ui-audit-summary.json` supersede it for the limited implemented checks. Any filenames containing `before` are historical comparison material, not the delivered current UI. Earlier captures made before the workspace semantic-data fix were invalidated and are not evidence of a successful implementation.

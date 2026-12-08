# Design/development credit and recorded feature explanations

## Delivered scope

The normal-flow credit reads “Designed and developed by MyDesignNexus” and links to **https://www.mydesignnexus.in/** across landing, authentication, app, shared-report and not-found route branches. The reusable footer uses existing tokens and clears the phone navigation. Project-owned source carries matching attribution headers; generated/vendor code, licenses, migrations and raw user requirements retain their original provenance. `ATTRIBUTION.md` explains that this is a credit, not a copyright or license transfer.

All ten preexisting video exports, including recorder fragments/duplicates, now have a permanent **mydesignnexus** watermark, developer URL and an audio stream. Short fragments only contain narration that fits their actual footage. A new real-browser feature tour adds an eleventh watermarked export. Original unwatermarked footage is preserved outside the repository and excluded from delivery archives.

## Narrated recordings

The hero-adjacent workflow remains exactly **30.000 seconds** and demonstrates upload → rear-setback failure → numeric correction → recheck/pass. It starts muted, with explicit opt-in sound, native controls, captions and transcript. It does not claim CAD editing or approval.

The **144.76-second** feature tour uses real, read-only browser captures. Narration describes the shown UI rather than pretending mutations were executed. The separate workflow recording supplies the actual upload/fix action.

| Chapter | Start (seconds) | Content |
|---|---:|---|
| Landing/dashboard | 0.00 | Entry route and workspace overview |
| Projects | 11.84 | Project list, site facts and sample pack |
| Drawings/plan data | 22.48 | DXF, schematic viewer, numeric inputs; PDF trace gap |
| Checks | 39.04 | Findings, clauses, fixes, seven categories; never approval |
| Envelope | 53.84 | Illustrative model and 2D fallback |
| Documents | 65.24 | Evidence, private uploads, expiry and readiness |
| Reports/share | 78.04 | PDF/report controls and private client report |
| Rule packs/submission | 91.44 | Sample/version labels, simulated submission and governance gaps |
| Activity/settings/sign-in | 108.56 | History, units/theme, authentication and invitation/email gaps |
| Remaining limitations | 126.52 | Incomplete revisions, queries and deviation; authority final |

## Audio/visual verification

Native full-video reviews of both main recordings report matching screen/narration sequence, readable persistent watermark/URL, no early result claims, incorrect numbers or audible clipping. Independent speech transcription verifies the tour's full narration; its recognition spelling “Mi Design Nexus” is a transcription typo, not the intended script. Final narration gain is 0.85; the workflow's measured peak is −1.4 dBFS, with picture and cue timing unchanged.

The 30-second VTT contains six narration cues. Full-tour captions are sentence-level timings distributed within measured chapter narration, not word-level forced alignment. Media manifests retain scripts, measured durations and capture provenance; temporary narration/raw-capture intermediates are ignored and not delivered.

## Evidence and boundaries

- `docs/attribution-audit.json`: 10/10 desktop/phone cases across landing, login, dashboard, share and 404.
- `docs/workflow-video-audit.json`: 20/20 focused responsive, accessibility, playback, mute synchronization and range-request cases.
- TypeScript, production build and 24 unit tests: pass.
- `docs/branded-recordings.json`, `docs/feature-tour-media.json`, `docs/workflow-video-media.json` and `docs/branded-video-sha256.txt`: export metadata/provenance and hashes.
- `docs/video_*_analysis_*.md` and the two `*-av-review.txt` files: independent audio/visual review results.

These scoped results do not satisfy or replace the original full-product UI, feature execution, performance or deployed acceptance gates. Production readiness remains **NOT PASS**. Automatic publication stays disabled; the credited update is saved as a checkpoint for Preview only.


## WhatsApp Contact us — 4 December 2026

The shared footer now displays “Contact us on WhatsApp” and +91 8861 241984, linking to https://wa.me/918861241984. It is available across landing, authentication, app, shared-report and 404 routes, uses an accessible link name and a 48-pixel minimum touch target, wraps safely and retains phone navigation clearance. Opening the link is user-initiated; no message is automatically sent. All 10 desktop/phone attribution/contact cases pass, including exact link/number, safe new-tab attributes, touch target and document-overflow checks. TypeScript, build and 24 unit tests pass. Both main video checksums match the prior audio/visual-reviewed exports. No new video rendering or publication; whole-product acceptance gates remain NOT PASS.

# Recorded workflow video

## Placement and media

The recorded walkthrough is immediately after the hero on `/`. `/app` opens the dashboard and `/about` redirects to `/`.

The internal `client/public/videos/anumati-workflow-30s.mp4` is exactly 30.000 seconds, H.264/yuv420p, 1280 × 800, 25 fps, with AAC narration and faststart metadata. Its permanent upper-right watermark reads **mydesignnexus** with `https://www.mydesignnexus.in/` beneath it. The watermarked poster and six-cue English VTT are stored alongside it. Current byte sizes and provenance are in `docs/workflow-video-media.json`.

## Story and controls

Real browser footage shows DXF upload, the rear-setback failure, a numeric plan-input correction to 1.50 metres, and a recheck showing Pass. This is **not CAD editing, a new corrected DXF revision, or government approval**.

Seek controls start at 0 seconds (upload), 18 seconds (visible finding) and 20 seconds (correction). Failure narration begins at 17.35 seconds, correction narration at 19.60 seconds and the final pass narration at 28.05 seconds. Frame inspection corrected an earlier inaccurate 16-second finding chapter.

Playback starts muted, loops inline and autoplays only when visible, subject to browser policy. Hidden/offscreen playback pauses; an intentional pause survives visibility changes. Reduced motion disables autoplay without preventing manual playback. Native controls, a labelled Play/Pause button, opt-in Sound on/off, captions, transcript and direct-file fallback remain available. The sound button stays synchronized with native mute changes.

A link opens the internal narrated feature tour, `anumati-feature-tour.mp4` (144.76 seconds), which covers the implemented screens and explicitly explains incomplete workflows. Its VTT uses sentence-level chapter timing, not promised word-level synchronization.

## Validation and release boundary

Final TypeScript check, production build and all 24 unit tests pass. The playback audit passes **20 targeted cases**: fourteen responsive/reduced-motion cases across seven sizes and both themes; desktop/phone playback; reduced-motion manual playback/transcript; forced media-error fallback; and two narration opt-in/native-mute/full-tour range-request cases. Selected axe checks, page-error capture and document overflow checks pass. Six caption cues load; loop, chapter seeking and intentional-pause behavior pass.

The internal MP4 serves byte ranges with HTTP 206. `docs/workflow-video-audit.json` records the final run and `docs/evidence/workflow-video/` holds captures. Audio/visual review files in `docs/` report no blockers; a final 0.85 audio gain adds peak headroom without changing picture or timing.

This is a Preview/checkpoint update, **not a new publication or production-readiness declaration**. The whole-product Sections 13, 14 and 18 gates remain outstanding.

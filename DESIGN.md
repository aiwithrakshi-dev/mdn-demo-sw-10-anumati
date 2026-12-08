# Drafting table — implemented design

Anumati uses the supplied paper, graphite, cobalt and checker-red palette in `client/src/styles/tokens.css`, with self-hosted Archivo 400–700 and IBM Plex Mono 400–500. The architectural A mark, dimension-line dividers, flat surfaces and thin borders are the primary motifs. There are no stock photos, gradients or glass effects in the implemented interface.

## Intended system versus implementation

The intended spacing scale is 4, 8, 12, 16, 20, 24, 32, 40, 56 and 80 px. Intended radii are 8 px for cards/buttons, 4 px for inputs/pills and 12 px for dialogs. Intended controls are 40 px, with 44 px phone targets. The implemented CSS still contains additional spacing, font-size and radius values; strict Section 6 conformance and `lint:design` are **not passed**. The palette and font direction are implemented, not a certification of every computed token or contrast state.

The shell has persistent desktop navigation, an icon rail at intermediate widths and phone navigation. Dashboard content prioritises review work, project status and the sample drawing. Both themes are supported. Statuses include text and icons. Scoped GSAP entrances respect reduced motion; the specified complete marketing scroll story, Lenis integration and comprehensive motion audit are not implemented.

## Drawing and 3D provenance

The dashboard MiniPlan is a fixed illustrative sample, visibly labelled NTS. The workspace SVG is a **schematic rectangular illustration** driven by aggregate plan values, not a rendering of the uploaded DXF vertices. Its footprint area and rear setback labels come from stored data; invented width/depth labels were removed during review. Full polygons returned by the real DXF parser are not yet persisted and rendered as an editable drawing.

The Envelope tab contains a lazy-loaded React Three Fiber scene and a 2D plan/section fallback. Its rectangular plot proportions are derived from area and an illustrative aspect ratio, not a survey. Required and measured setback/height values are separate. Reduced motion, unavailable WebGL and constrained device conditions select the fallback. Device performance and rendering evidence are recorded separately; an attractive scene is not geometry certification.

## Safety language

Every check is a pre-check, never an authority approval. Sample pack versions are displayed. Bylaws must be verified against current notified rules; authority decisions remain final. Reports can be approved for **sharing**, not government approval. Submission channels are simulated and send nothing to a government portal.

## Validation status

See `docs/DESIGN_CONFORMANCE.md`, `docs/UI_AUDIT_REPORT.md` and machine-readable evidence. No fabricated 9/10 expert scores, unperformed manual screen-reader checks or Lighthouse claims are made. Full production acceptance remains open.

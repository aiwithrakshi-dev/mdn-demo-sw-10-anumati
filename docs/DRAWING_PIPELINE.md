# Drawing pipeline

This repository keeps DXF geometry parsing as a pure server-domain operation. The implementation is in [`server/domain/geometry.ts`](../server/domain/geometry.ts), with focused tests in [`server/domain/geometry.test.ts`](../server/domain/geometry.test.ts). It does not upload files, persist rows, authorise users, or update the UI.

## Contract

```ts
import { parseDxf } from "../domain/geometry";

const parsed = parseDxf(dxfText);
// {
//   plan: Partial<Plan>,
//   layers: string[],
//   geometry: Array<{ layer: string; polygon: { x: number; y: number }[] }>,
//   warnings: string[],
// }
```

`parseDxf` accepts the DXF text as a string. A route or upload worker should decode the uploaded bytes as text before calling it. The return value is deliberately partial: a missing or invalid input is represented by an omitted Plan field and a warning, not by a guessed value.

All returned coordinates and derived Plan measurements are integer millimetres. Areas are integer square millimetres. The DXF `$INSUNITS` header is honoured using the standard codes: millimetres (4), centimetres (5), metres (6), inches (1), feet (2), and the other standard AutoCAD units. When `$INSUNITS` is absent, the parser assumes millimetres and emits a warning so the upload flow can show a confirmation step. Unsupported codes also fall back to millimetres with a warning.

## Supported layers and aliases

The parser reads closed `LWPOLYLINE` and `POLYLINE` entities. Known layer names are canonicalised as follows:

| DXF names                                                  | Returned layer |
| ---------------------------------------------------------- | -------------- |
| `PLOT`, `SITE`, `SITE_BOUNDARY`                            | `PLOT`         |
| `BLDG`, `BUILDING`, `BUILDING_FOOTPRINT`, `FOOTPRINT`      | `BUILDING`     |
| `GF`, `GROUND`, `GROUND_FLOOR`, `FLOOR_1`, `LEVEL_1`, `L1` | `FLOOR_1`      |
| `FF`, `FIRST`, `FIRST_FLOOR`, `FLOOR_2`, `LEVEL_2`, `L2`   | `FLOOR_2`      |
| `FLOOR_n`, `LEVEL_n`, `FL_n`, `L_n`                        | `FLOOR_n`      |
| `PARKING`, `PARK`, `CAR_PARK`                              | `PARKING`      |
| `SECTION`, `SECT`, `SEC`                                   | `SECTION`      |

`BOUNDARY` is treated as `PLOT` when there is no explicit `PLOT` layer. When an explicit plot exists, it is treated as a building boundary alias. This accommodates both common CAD conventions without silently choosing a second plot boundary. Unknown layers are retained as uppercase, underscore-normalised names and produce an `Unmapped DXF layer` warning for the layer-mapping dialog.

`layers` contains the raw layer names found in the layer table and entities. `geometry` contains every valid supported polyline, using the canonical layer name. If several plot or building polygons exist, the largest valid polygon is used for Plan derivation. All valid floor and parking polygons remain available in `geometry`.

## Validation and warnings

A polyline is accepted only when its DXF closed flag is set or its first and last vertices repeat. The closing duplicate is removed from the returned polygon. Polygons with fewer than three non-collinear points, zero area, open endpoints, or non-adjacent self-intersections are rejected. Warnings identify the entity type and layer, for example:

- `Rejected open LWPOLYLINE on layer "PLOT"; a closed polygon is required.`
- `Rejected self-intersecting POLYLINE on layer "BUILDING".`
- `Needs info: no valid PLOT polygon was found.`
- `Needs info: SECTION geometry is missing; height cannot be inferred.`
- `Needs info: PARKING geometry is missing; parking cannot be inferred.`

A malformed DXF returns an empty geometry result with a `DXF parse failed:` warning rather than throwing from the upload route. The route/worker should persist the warning and surface it as a drawing validation error.

## Derived Plan fields

The parser derives only values directly supported by geometry:

- `plotArea`: shoelace area of the largest valid `PLOT`, in mm².
- `groundFootprint`: area of the largest `BUILDING`; if absent, the largest `FLOOR_1`, in mm².
- `totalArea`: sum of all valid `FLOOR_n` polygon areas, in mm².
- `floors`: highest `n` present in `FLOOR_n` layers.
- `frontSetback`, `rearSetback`, `leftSetback`, `rightSetback`: shortest finite segment-to-segment distance from the building polygon to the corresponding plot edges, in mm. The default road-facing edge is south (minimum Y); an irregular plot is classified edge by edge using outward normals.
- `parking`: count of valid `PARKING` polygons. No parking geometry means the field is omitted and a needs-info warning is emitted.

`height` is intentionally not fabricated from an arbitrary 2D section outline. A downstream section reader or plan-data override must provide it. `rwh` is never inferred from DXF geometry. Missing section and parking therefore remain actionable Needs info inputs for the rules engine.

The pure helpers exported by the module are:

```ts
area(polygon); // absolute shoelace area
distance(a, b); // point-to-point distance
distance(point, start, end); // point-to-finite-segment distance
distanceToSegment(point, start, end);
setbacks(plot, building, "south");
```

`setbacks` returns `{ front, rear, left, right }` rounded to integer millimetres. Segment intersection returns a zero setback, which is important for an invalid/out-of-envelope footprint and for concave plot edges.

## Current upload integration and remaining work

The authenticated tenant-scoped DXF route validates the file, calls the pure parser synchronously, stores the original file in managed private storage, merges returned integer-mm measures into the existing plan and creates a revision/activity record. Storage failure returns 503 instead of a successful upload. The API returns display-unit plan measures, layers, polygons and warnings.

Full polygon JSON is not yet persisted/rendered by the viewer. Parsing is not isolated in a worker and there is no upload-job/SSE mechanism. The workspace preview is a labelled schematic, not the returned vertex geometry. A layer-mapping dialog and explicit missing-unit confirmation are not implemented.

Height is not derived by this parser: the sample flow's 9 m height is an existing plan input retained during the merge. RWH is likewise a plan input, not a DXF calculation. The complete missing-input/provenance workflow still needs work; do not present retained plan inputs as drawing measurements.

The next integration step is to persist returned polygons and provenance by revision, add worker/run status with proper limits, render actual geometry, surface parser warnings and require explicit missing inputs. Do not silently convert missing information into a passing rule result.

The committed sample [`client/public/samples/courtyard-house.dxf`](../client/public/samples/courtyard-house.dxf) is a real ASCII DXF in millimetres. Its plot is 9144 × 12192 mm, its footprint has a 1150 mm rear setback, and it includes `BUILDING`, `FLOOR_1`, `FLOOR_2`, `PARKING`, and `SECTION` polygons for an end-to-end parser fixture.

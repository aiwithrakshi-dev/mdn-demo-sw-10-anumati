// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import DxfParser from "dxf-parser";
import type { Plan } from "../../shared/api";

export interface Point {
  x: number;
  y: number;
}

export type Polygon = Point[];

export interface Setbacks {
  front: number;
  rear: number;
  left: number;
  right: number;
}

export interface ParsedGeometry {
  layer: string;
  polygon: Polygon;
}

export interface DxfParseResult {
  plan: Partial<Plan>;
  layers: string[];
  geometry: ParsedGeometry[];
  warnings: string[];
}

type FrontDirection = "north" | "south" | "east" | "west";
type Side = keyof Setbacks;
type RawEntity = {
  type?: unknown;
  layer?: unknown;
  shape?: unknown;
  vertices?: unknown;
};
type ParsedDxf = {
  header?: Record<string, unknown>;
  entities?: RawEntity[];
  tables?: { layers?: Record<string, unknown> };
};

const EPSILON = 1e-9;

/** Return the absolute shoelace area of a polygon in square drawing units. */
export function area(polygon: readonly Point[]): number {
  const points = withoutClosingPoint(polygon);
  if (points.length < 3) return 0;

  let twiceArea = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]!;
    const next = points[(index + 1) % points.length]!;
    twiceArea += current.x * next.y - next.x * current.y;
  }
  return Math.round(Math.abs(twiceArea) / 2);
}

/**
 * Distance between two points. With a third point, this is the distance from
 * the first point to the finite segment from the second point to the third.
 */
export function distance(a: Point, b: Point, segmentEnd?: Point): number {
  if (!segmentEnd) return Math.hypot(a.x - b.x, a.y - b.y);
  return distanceToSegment(a, b, segmentEnd);
}

/** Shortest distance from a point to a finite segment. */
export function distanceToSegment(
  point: Point,
  start: Point,
  end: Point
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= EPSILON) return distance(point, start);

  const projection =
    ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  const t = Math.max(0, Math.min(1, projection));
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
}

/**
 * Return the four named setbacks in integer millimetres. The default road
 * edge is south, so a conventional rectangle at (0, 0) has its front edge at
 * its minimum Y coordinate. Irregular plots are classified edge by edge using
 * each edge's outward normal, not its bounding box.
 */
export function setbacks(
  plot: readonly Point[],
  building: readonly Point[],
  front: FrontDirection | { front?: FrontDirection } = "south"
): Setbacks {
  const plotPoints = withoutClosingPoint(plot);
  const buildingPoints = withoutClosingPoint(building);
  if (plotPoints.length < 3 || buildingPoints.length < 1) {
    return { front: 0, rear: 0, left: 0, right: 0 };
  }

  const frontDirection =
    typeof front === "string" ? front : (front.front ?? "south");
  const directions = sideDirections(frontDirection);
  const winding = signedArea(plotPoints) >= 0 ? 1 : -1;
  const edges: Array<{
    start: Point;
    end: Point;
    side: Side;
    setback: number;
  }> = [];

  for (let index = 0; index < plotPoints.length; index += 1) {
    const start = plotPoints[index]!;
    const end = plotPoints[(index + 1) % plotPoints.length]!;
    const edgeVector = { x: end.x - start.x, y: end.y - start.y };
    const outward =
      winding > 0
        ? { x: edgeVector.y, y: -edgeVector.x }
        : { x: -edgeVector.y, y: edgeVector.x };
    const side = nearestSide(outward, directions);
    edges.push({
      start,
      end,
      side,
      setback: polygonToSegmentDistance(buildingPoints, start, end),
    });
  }

  const result = {} as Setbacks;
  for (const side of ["front", "rear", "left", "right"] as const) {
    const matching = edges
      .filter(edge => edge.side === side)
      .map(edge => edge.setback);
    result[side] = Math.round(matching.length ? Math.min(...matching) : 0);
  }
  return result;
}

/** Parse supported DXF polylines and derive only values supported by geometry. */
export function parseDxf(buffer: string): DxfParseResult {
  const warnings: string[] = [];
  const geometry: ParsedGeometry[] = [];
  const layers: string[] = [];

  let dxf: ParsedDxf;
  try {
    const parsed = new DxfParser().parse(buffer) as ParsedDxf | null;
    if (!parsed) throw new Error("The parser returned no drawing.");
    dxf = parsed;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown parser error";
    return {
      plan: {},
      layers,
      geometry,
      warnings: [`DXF parse failed: ${message}`],
    };
  }

  const rawLayers = new Set<string>();
  for (const name of Object.keys(dxf.tables?.layers ?? {})) rawLayers.add(name);
  for (const entity of dxf.entities ?? []) {
    if (typeof entity.layer === "string" && entity.layer.trim())
      rawLayers.add(entity.layer.trim());
  }
  layers.push(...rawLayers);

  const factor = unitFactorToMillimetres(dxf.header?.["$INSUNITS"], warnings);
  const explicitPlotLayer = (dxf.entities ?? []).some(entity =>
    isExplicitPlotLayer(entity.layer)
  );

  for (const entity of dxf.entities ?? []) {
    const type =
      typeof entity.type === "string" ? entity.type.toUpperCase() : "";
    if (type !== "LWPOLYLINE" && type !== "POLYLINE") continue;

    const rawLayer =
      typeof entity.layer === "string" && entity.layer.trim()
        ? entity.layer.trim()
        : "";
    if (!rawLayer) {
      warnings.push(`Rejected ${type} without a layer.`);
      continue;
    }

    const points = Array.isArray(entity.vertices)
      ? entity.vertices
          .map(vertex => toPoint(vertex, factor))
          .filter((point): point is Point => point !== null)
      : [];
    const normalized = withoutClosingPoint(points);
    const closedByFlag = entity.shape === true;
    const closedByRepeatedEndpoint =
      points.length > 2 && samePoint(points[0]!, points[points.length - 1]!);
    const location = `layer "${rawLayer}"`;

    if (!closedByFlag && !closedByRepeatedEndpoint) {
      warnings.push(
        `Rejected open ${type} on ${location}; a closed polygon is required.`
      );
      continue;
    }
    if (normalized.length < 3 || area(normalized) === 0) {
      warnings.push(
        `Rejected degenerate ${type} on ${location}; at least three non-collinear points are required.`
      );
      continue;
    }
    if (isSelfIntersecting(normalized)) {
      warnings.push(`Rejected self-intersecting ${type} on ${location}.`);
      continue;
    }

    const layer = canonicalLayer(rawLayer, explicitPlotLayer);
    if (!isKnownLayerName(rawLayer)) {
      warnings.push(`Unmapped DXF layer ${location}; retained as ${layer}.`);
    }
    geometry.push({ layer, polygon: normalized });
  }

  const plot = largestPolygon(geometry, "PLOT");
  const building =
    largestPolygon(geometry, "BUILDING") ?? largestPolygon(geometry, "FLOOR_1");
  const floorEntries = geometry
    .map(entry => ({ entry, number: floorNumber(entry.layer) }))
    .filter(
      (item): item is { entry: ParsedGeometry; number: number } =>
        item.number !== null
    )
    .sort((a, b) => a.number - b.number);
  const plan: Partial<Plan> = {};

  if (!plot) {
    warnings.push("Needs info: no valid PLOT polygon was found.");
  } else {
    plan.plotArea = area(plot.polygon);
  }
  if (!building) {
    warnings.push("Needs info: no valid BUILDING polygon was found.");
  } else {
    plan.groundFootprint = area(building.polygon);
  }

  if (plot && building) {
    const plotSetbacks = setbacks(plot.polygon, building.polygon, "south");
    plan.frontSetback = plotSetbacks.front;
    plan.rearSetback = plotSetbacks.rear;
    plan.leftSetback = plotSetbacks.left;
    plan.rightSetback = plotSetbacks.right;
  }

  if (floorEntries.length) {
    plan.totalArea = floorEntries.reduce(
      (sum, item) => sum + area(item.entry.polygon),
      0
    );
    plan.floors = Math.max(...floorEntries.map(item => item.number));
  }

  const parking = geometry.filter(entry => entry.layer === "PARKING");
  if (parking.length) plan.parking = parking.length;
  else
    warnings.push(
      "Needs info: PARKING geometry is missing; parking cannot be inferred."
    );

  if (!geometry.some(entry => entry.layer === "SECTION")) {
    warnings.push(
      "Needs info: SECTION geometry is missing; height cannot be inferred."
    );
  }

  return { plan, layers, geometry, warnings };
}

function withoutClosingPoint(points: readonly Point[]): Point[] {
  if (!points.length) return [];
  const result = points.slice();
  if (result.length > 1 && samePoint(result[0]!, result[result.length - 1]!))
    result.pop();
  return result;
}

function samePoint(a: Point, b: Point): boolean {
  return Math.abs(a.x - b.x) <= EPSILON && Math.abs(a.y - b.y) <= EPSILON;
}

function signedArea(points: readonly Point[]): number {
  let twiceArea = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]!;
    const next = points[(index + 1) % points.length]!;
    twiceArea += current.x * next.y - next.x * current.y;
  }
  return twiceArea / 2;
}

function polygonToSegmentDistance(
  points: readonly Point[],
  start: Point,
  end: Point
): number {
  let minimum = Number.POSITIVE_INFINITY;
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index]!;
    const next = points[(index + 1) % points.length]!;
    if (segmentsIntersect(point, next, start, end)) return 0;
    minimum = Math.min(minimum, distanceToSegment(point, start, end));
    minimum = Math.min(minimum, distanceToSegment(start, point, next));
  }
  return Number.isFinite(minimum) ? minimum : 0;
}

function sideDirections(front: FrontDirection): Record<Side, Point> {
  const forward: Point = {
    north: { x: 0, y: 1 },
    south: { x: 0, y: -1 },
    east: { x: 1, y: 0 },
    west: { x: -1, y: 0 },
  }[front];
  return {
    front: forward,
    rear: { x: -forward.x, y: -forward.y },
    left: { x: forward.y, y: -forward.x },
    right: { x: -forward.y, y: forward.x },
  };
}

function nearestSide(vector: Point, directions: Record<Side, Point>): Side {
  let best: Side = "front";
  let bestDot = Number.NEGATIVE_INFINITY;
  for (const side of ["front", "rear", "left", "right"] as const) {
    const direction = directions[side];
    const dot = vector.x * direction.x + vector.y * direction.y;
    if (dot > bestDot) {
      bestDot = dot;
      best = side;
    }
  }
  return best;
}

function segmentsIntersect(a: Point, b: Point, c: Point, d: Point): boolean {
  const abC = orientation(a, b, c);
  const abD = orientation(a, b, d);
  const cdA = orientation(c, d, a);
  const cdB = orientation(c, d, b);
  const crosses =
    ((abC > EPSILON && abD < -EPSILON) || (abC < -EPSILON && abD > EPSILON)) &&
    ((cdA > EPSILON && cdB < -EPSILON) || (cdA < -EPSILON && cdB > EPSILON));
  if (crosses) return true;
  return (
    (Math.abs(abC) <= EPSILON && onSegment(a, c, b)) ||
    (Math.abs(abD) <= EPSILON && onSegment(a, d, b)) ||
    (Math.abs(cdA) <= EPSILON && onSegment(c, a, d)) ||
    (Math.abs(cdB) <= EPSILON && onSegment(c, b, d))
  );
}

function orientation(a: Point, b: Point, c: Point): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(start: Point, point: Point, end: Point): boolean {
  return (
    point.x >= Math.min(start.x, end.x) - EPSILON &&
    point.x <= Math.max(start.x, end.x) + EPSILON &&
    point.y >= Math.min(start.y, end.y) - EPSILON &&
    point.y <= Math.max(start.y, end.y) + EPSILON
  );
}

function isSelfIntersecting(points: readonly Point[]): boolean {
  for (let first = 0; first < points.length; first += 1) {
    const firstEnd = (first + 1) % points.length;
    for (let second = first + 1; second < points.length; second += 1) {
      const secondEnd = (second + 1) % points.length;
      if (first === second || firstEnd === second || secondEnd === first)
        continue;
      if (first === 0 && secondEnd === points.length - 1) continue;
      if (
        segmentsIntersect(
          points[first]!,
          points[firstEnd]!,
          points[second]!,
          points[secondEnd]!
        )
      )
        return true;
    }
  }
  return false;
}

function toPoint(value: unknown, factor: number): Point | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { x?: unknown; y?: unknown };
  if (typeof candidate.x !== "number" || typeof candidate.y !== "number")
    return null;
  return {
    x: Math.round(candidate.x * factor),
    y: Math.round(candidate.y * factor),
  };
}

function canonicalLayer(value: unknown, explicitPlotLayer = false): string {
  const name =
    typeof value === "string"
      ? value
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "_")
      : "UNKNOWN";
  if (/^(PLOT|SITE|SITE_BOUNDARY)$/.test(name)) return "PLOT";
  if (/^(BLDG|BUILDING|BUILDING_FOOTPRINT|FOOTPRINT)$/.test(name))
    return "BUILDING";
  if (name === "BOUNDARY") return explicitPlotLayer ? "BUILDING" : "PLOT";
  if (/^(GF|GROUND|GROUND_FLOOR|FLOOR_?0?1|LEVEL_?1|L1)$/.test(name))
    return "FLOOR_1";
  if (/^(FF|FIRST|FIRST_FLOOR|FLOOR_?2|LEVEL_?2|L2)$/.test(name))
    return "FLOOR_2";
  const floor = name.match(/^(?:FLOOR|LEVEL|FL|L)_?([0-9]+)$/);
  if (floor) return `FLOOR_${Number(floor[1])}`;
  if (/^(PARKING|PARK|CAR_PARK)$/.test(name)) return "PARKING";
  if (/^(SECTION|SECT|SEC)$/.test(name)) return "SECTION";
  return name;
}

function normalizedLayerName(value: unknown): string {
  return typeof value === "string"
    ? value
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
    : "";
}

function isExplicitPlotLayer(value: unknown): boolean {
  return /^(PLOT|SITE|SITE_BOUNDARY)$/.test(normalizedLayerName(value));
}

function isKnownLayerName(value: unknown): boolean {
  const name = normalizedLayerName(value);
  return (
    /^(PLOT|SITE|SITE_BOUNDARY|BOUNDARY|BLDG|BUILDING|BUILDING_FOOTPRINT|FOOTPRINT)$/.test(
      name
    ) ||
    /^(GF|GROUND|GROUND_FLOOR|FLOOR_?0?1|LEVEL_?1|L1)$/.test(name) ||
    /^(FF|FIRST|FIRST_FLOOR|FLOOR_?2|LEVEL_?2|L2)$/.test(name) ||
    /^(?:FLOOR|LEVEL|FL|L)_?[0-9]+$/.test(name) ||
    /^(PARKING|PARK|CAR_PARK|SECTION|SECT|SEC)$/.test(name)
  );
}

function floorNumber(layer: string): number | null {
  const match = layer.match(/^FLOOR_([1-9][0-9]*)$/);
  return match ? Number(match[1]) : null;
}

function largestPolygon(
  entries: readonly ParsedGeometry[],
  layer: string
): ParsedGeometry | undefined {
  return entries
    .filter(entry => entry.layer === layer)
    .sort((a, b) => area(b.polygon) - area(a.polygon))[0];
}

function unitFactorToMillimetres(value: unknown, warnings: string[]): number {
  if (value === undefined || value === null || value === "") {
    warnings.push("DXF header has no $INSUNITS value; assumed millimetres.");
    return 1;
  }
  const code = typeof value === "number" ? value : Number(value);
  const factors: Record<number, number> = {
    1: 25.4,
    2: 304.8,
    4: 1,
    5: 10,
    6: 1000,
    7: 1_000_000,
    8: 0.0000254,
    9: 0.0254,
    10: 914.4,
    11: 0.0000001,
    12: 0.000001,
    13: 0.001,
    14: 100,
    15: 10_000,
    16: 100_000,
    17: 1_000_000_000,
  };
  if (!Number.isFinite(code) || !(code in factors)) {
    warnings.push(
      `Unsupported DXF $INSUNITS value "${String(value)}"; assumed millimetres.`
    );
    return 1;
  }
  if (code !== 4)
    warnings.push(`Converted DXF units code ${code} to integer millimetres.`);
  return factors[code]!;
}

// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { describe, expect, it } from "vitest";
import { area, distance, parseDxf, setbacks } from "./geometry";

const rectangle = (x: number, y: number, width: number, height: number) => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
];

describe("geometry", () => {
  it("computes shoelace area independent of winding or closing point", () => {
    expect(area(rectangle(0, 0, 9_144, 12_192))).toBe(111_483_648);
    expect(area([...rectangle(0, 0, 10, 20).reverse(), { x: 0, y: 20 }])).toBe(
      200
    );
  });

  it("computes point and finite segment distances", () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(distance({ x: 5, y: 5 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5);
    expect(distance({ x: -3, y: 4 }, { x: 0, y: 0 }, { x: 2, y: 0 })).toBe(5);
  });

  it("names south-facing rectangular plot setbacks correctly", () => {
    const plot = rectangle(0, 0, 10_000, 12_000);
    const building = rectangle(1_500, 3_000, 7_000, 7_850);
    expect(setbacks(plot, building)).toEqual({
      front: 3_000,
      rear: 1_150,
      left: 1_500,
      right: 1_500,
    });
  });

  it("handles an L-shaped plot edge by edge", () => {
    const plot = [
      { x: 0, y: 0 },
      { x: 12_000, y: 0 },
      { x: 12_000, y: 4_000 },
      { x: 7_000, y: 4_000 },
      { x: 7_000, y: 12_000 },
      { x: 0, y: 12_000 },
    ];
    const building = rectangle(1_000, 1_500, 4_000, 3_000);
    expect(setbacks(plot, building)).toEqual({
      front: 1_500,
      rear: 2_062,
      left: 1_000,
      right: 2_000,
    });
  });

  it("handles a skewed rectangular plot without using an axis-aligned box", () => {
    const plot = [
      { x: 0, y: 0 },
      { x: 10_000, y: 1_000 },
      { x: 9_000, y: 11_000 },
      { x: -1_000, y: 10_000 },
    ];
    const building = [
      { x: 1_200, y: 3_150 },
      { x: 8_200, y: 3_850 },
      { x: 7_800, y: 7_850 },
      { x: 800, y: 7_150 },
    ];
    expect(setbacks(plot, building)).toEqual({
      front: 3_015,
      rear: 3_015,
      left: 1_507,
      right: 1_507,
    });
  });

  it("rejects open and self-intersecting required polygons", () => {
    const open = `0\nSECTION\n2\nENTITIES\n0\nLWPOLYLINE\n8\nPLOT\n90\n4\n10\n0\n20\n0\n10\n10\n20\n0\n10\n10\n20\n10\n10\n0\n20\n10\n0\nENDSEC\n0\nEOF\n`;
    const result = parseDxf(open);
    expect(result.geometry).toHaveLength(0);
    expect(
      result.warnings.some(
        warning => warning.includes("open") && warning.includes("PLOT")
      )
    ).toBe(true);
  });

  it("maps aliases and converts declared metres to integer millimetres", () => {
    const dxf = `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nLWPOLYLINE\n8\nPLOT\n70\n1\n90\n4\n10\n0\n20\n0\n10\n10\n20\n0\n10\n10\n20\n12\n10\n0\n20\n12\n0\nLWPOLYLINE\n8\nBLDG\n70\n1\n90\n4\n10\n1.5\n20\n3\n10\n8.5\n20\n3\n10\n8.5\n20\n10.85\n10\n1.5\n20\n10.85\n0\nENDSEC\n0\nEOF\n`;
    const result = parseDxf(dxf);
    expect(result.geometry.map(item => item.layer)).toEqual([
      "PLOT",
      "BUILDING",
    ]);
    expect(result.plan.plotArea).toBe(120_000_000);
    expect(result.plan.groundFootprint).toBe(54_950_000);
    expect(result.plan.frontSetback).toBe(3_000);
    expect(result.plan.rearSetback).toBe(1_150);
    expect(result.warnings.some(warning => warning.includes("PARKING"))).toBe(
      true
    );
    expect(result.warnings.some(warning => warning.includes("SECTION"))).toBe(
      true
    );
  });
});

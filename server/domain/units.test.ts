// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { describe, it, expect } from "vitest";
import { displayFindingValues, displayMeasurementText } from "./units";
describe("API finding display units", () => {
  it("converts measured, allowed and signed difference from mm to metres", () => {
    expect(
      displayFindingValues({
        measured: "1150",
        allowed: "1500",
        difference: "-350",
        unit: "mm",
        explanation: "Rear is 1150 mm; clause BDA 5.4 requires 1500 mm.",
        fix: "Move wall 400 mm inward.",
      })
    ).toEqual({
      measured: "1.15",
      allowed: "1.5",
      difference: "-0.35",
      unit: "m",
      explanation: "Rear is 1.15 m; clause BDA 5.4 requires 1.5 m.",
      fix: "Move wall 0.4 m inward.",
    });
  });
  it("converts area before length and preserves positive signs", () => {
    expect(displayMeasurementText("Reduce by 18400000 mm²; add 50 mm.")).toBe(
      "Reduce by 18.4 m²; add 0.05 m."
    );
    expect(
      displayFindingValues({
        measured: "1800",
        allowed: "1500",
        difference: "+300",
        unit: "mm",
        explanation: null,
        fix: null,
      }).difference
    ).toBe("+0.3");
  });
  it("does not alter ratios, litres or null values", () => {
    const f = {
      measured: "1.97",
      allowed: "2.00",
      difference: "+0.03",
      unit: "ratio",
      explanation: "Clause 4.1",
      fix: null,
    };
    expect(displayFindingValues(f)).toEqual(f);
    expect(displayMeasurementText(null)).toBeNull();
  });
});

// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { describe, it, expect } from "vitest";
import { evaluatePlan } from "../anumati";
const plan = {
  plotArea: 111483648,
  groundFootprint: 49410048,
  totalArea: 90668496,
  frontSetback: 3000,
  rearSetback: 1150,
  leftSetback: 1500,
  rightSetback: 1500,
  height: 9000,
  floors: 2,
  parking: 1,
  rwh: 5000,
};
describe("sample deterministic rules", () => {
  it("evaluates all seven implemented rules", () =>
    expect(evaluatePlan(plan, 9000)).toHaveLength(7));
  it("fails rear at 1150 mm with the correct measured gap", () => {
    const rear = evaluatePlan(plan, 9000).find(f => f.code === "REAR_SETBACK")!;
    expect(rear.status).toBe("fail");
    expect(rear.difference).toBe("-350");
    expect(rear.clause).toBe("BDA 5.4");
  });
  it("passes the exact 1500 mm boundary and discrete parking requirement", () => {
    const results = evaluatePlan({ ...plan, rearSetback: 1500 }, 9000);
    expect(results.find(f => f.code === "REAR_SETBACK")?.status).toBe("pass");
    expect(results.find(f => f.code === "PARKING")?.status).toBe("pass");
  });
  it("uses explicit pinned limits rather than the default rear limit", () => {
    expect(
      evaluatePlan({ ...plan, rearSetback: 1400 }, 9000, {
        rearSetback: 1350,
      }).find(f => f.code === "REAR_SETBACK")?.status
    ).toBe("warning");
    expect(
      evaluatePlan({ ...plan, rearSetback: 1400 }, 9000, {
        rearSetback: 1500,
      }).find(f => f.code === "REAR_SETBACK")?.status
    ).toBe("fail");
  });
  it("does not prescribe reducing an already compliant near-limit height", () => {
    const f = evaluatePlan({ ...plan, height: 14800 }, 9000).find(
      f => f.code === "HEIGHT"
    )!;
    expect(f.status).toBe("warning");
    expect(f.fix).not.toMatch(/Reduce/);
    expect(f.fix).toContain("Within");
  });
  it("is repeatable for the same inputs", () =>
    expect(evaluatePlan(plan, 9000)).toEqual(evaluatePlan(plan, 9000)));
});

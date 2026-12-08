// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

type FindingValues = {
  measured: string | null;
  allowed: string | null;
  difference: string | null;
  unit: string | null;
  explanation: string | null;
  fix: string | null;
};
function decimal(n: number, precision = 3) {
  return Number(n.toFixed(precision)).toString();
}
export function displayMeasurementText(text: string | null) {
  if (text === null) return null;
  return text
    .replace(
      /(-?\d+(?:\.\d+)?)\s*mm²/g,
      (_, v) => `${decimal(Number(v) / 1_000_000)} m²`
    )
    .replace(
      /(-?\d+(?:\.\d+)?)\s*mm\b/g,
      (_, v) => `${decimal(Number(v) / 1000)} m`
    );
}
export function displayFindingValues(f: FindingValues): FindingValues {
  const scale = f.unit === "mm" ? 1000 : f.unit === "mm²" ? 1_000_000 : 1;
  const value = (s: string | null) =>
    s === null
      ? s
      : scale === 1
        ? s
        : `${s.startsWith("+") ? "+" : ""}${decimal(Number(s) / scale)}`;
  return {
    measured: value(f.measured),
    allowed: value(f.allowed),
    difference: value(f.difference),
    unit: f.unit === "mm" ? "m" : f.unit === "mm²" ? "m²" : f.unit,
    explanation: displayMeasurementText(f.explanation),
    fix: displayMeasurementText(f.fix),
  };
}

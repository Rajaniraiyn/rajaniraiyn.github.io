import { describe, expect, test } from "bun:test";
import { levels, STEPS, thresholds } from "./levels";

describe("contribution levels", () => {
  const counts = [0, 1, 5, 10, 30, 80, 150, 365];

  test("zero stays zero; the busiest day is the top step", () => {
    const result = levels(counts);
    expect(result[0]).toBe(0);
    expect(result[1]).toBe(1);
    expect(result.at(-1)).toBe(STEPS);
  });

  test("rises with the count and keeps light days apart", () => {
    const result = levels(counts);
    for (let index = 1; index < result.length; index++)
      expect(result[index]!).toBeGreaterThanOrEqual(result[index - 1]!);
    expect(new Set(result).size).toBeGreaterThanOrEqual(6);
  });

  test("thresholds agree with levels", () => {
    const steps = thresholds(counts);
    expect(steps).toHaveLength(STEPS + 1);
    for (const [level, min] of steps.entries())
      if (level > 0)
        expect(levels([...counts, min])[counts.length]).toBe(level);
  });
});

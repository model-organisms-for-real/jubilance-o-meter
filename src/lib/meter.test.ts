import { describe, it, expect } from "vitest";
import { computeMeter, type Submission } from "./meter";

function sub(value: number, atSecond: number, login = "alice"): Submission {
  return { githubLogin: login, value, createdAt: new Date(atSecond * 1000) };
}

describe("computeMeter (formula B: nudge / inertia)", () => {
  it("reads the neutral initial value before anyone votes", () => {
    // WHY: a fresh meter must show neutral (50), not 0 — 0 would read as
    // measured misery rather than "no data yet".
    expect(computeMeter([]).current).toBe(50);
    expect(computeMeter([]).points).toHaveLength(0);
  });

  it("nudges only partway toward a single vote, never all the way", () => {
    // WHY: inertia is the entire point of formula B — one vote of 100 must not
    // slam the meter to 100. With V0=50, alpha=0.25: 50 + 0.25*(100-50) = 62.5.
    expect(computeMeter([sub(100, 1)]).current).toBe(62.5);
  });

  it("lags toward sustained sentiment: monotonic, asymptotic, no overshoot", () => {
    // WHY: repeated identical votes should trend toward that value with
    // momentum, approaching but never reaching it in finite steps.
    const { points, current } = computeMeter([
      sub(100, 1),
      sub(100, 2),
      sub(100, 3),
      sub(100, 4),
    ]);
    const meters = points.map((p) => p.meter);
    for (let i = 1; i < meters.length; i++) {
      expect(meters[i]).toBeGreaterThan(meters[i - 1]);
    }
    expect(current).toBeLessThan(100);
    expect(current).toBeGreaterThan(62.5);
  });

  it("is recency-weighted: the order of the same votes changes the result", () => {
    // WHY: the meter is an event stream, not a set average. A late vote must
    // outweigh an early one — this documents the intended path-dependence.
    const highThenLow = computeMeter([sub(100, 1), sub(0, 2)]).current;
    const lowThenHigh = computeMeter([sub(0, 1), sub(100, 2)]).current;
    expect(highThenLow).not.toBe(lowThenHigh);
    expect(highThenLow).toBeLessThan(lowThenHigh); // last vote pulls the meter
  });

  it("stays within [0,100] for extreme inputs — by math, not clamping", () => {
    // WHY: the gauge's bounds are guaranteed by the convex-combination form. If
    // this fails, the formula has been broken, not merely an unclamped display.
    const extreme = [sub(0, 1), sub(100, 2), sub(0, 3), sub(100, 4)];
    for (const p of computeMeter(extreme).points) {
      expect(p.meter).toBeGreaterThanOrEqual(0);
      expect(p.meter).toBeLessThanOrEqual(100);
    }
  });

  it("makes the gauge the last point of the history line", () => {
    // WHY: gauge and chart must be one computation so they can never disagree
    // on screen.
    const { points, current } = computeMeter([sub(30, 1), sub(80, 2), sub(60, 3)]);
    expect(current).toBe(points[points.length - 1].meter);
  });

  it("sorts out-of-order submissions by timestamp before folding", () => {
    // WHY: the API may hand us rows out of order; the trajectory must reflect
    // real chronology, not arrival order.
    const inOrder = computeMeter([sub(20, 1), sub(90, 2)]).current;
    const shuffled = computeMeter([sub(90, 2), sub(20, 1)]).current;
    expect(shuffled).toBe(inOrder);
  });
});

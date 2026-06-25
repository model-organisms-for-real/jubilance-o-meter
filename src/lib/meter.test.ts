import { describe, it, expect } from "vitest";
import { computeTeam, NEUTRAL, type Submission } from "./meter";

function sub(login: string, value: number, atSecond: number): Submission {
  return { githubLogin: login, value, createdAt: new Date(atSecond * 1000) };
}

describe("computeTeam (per-person curves, submitted-so-far mean)", () => {
  it("reads neutral before anyone submits", () => {
    // WHY: with no data there is no mean to show; the gauge reads neutral, not 0.
    const r = computeTeam([]);
    expect(r.current).toBe(NEUTRAL);
    expect(r.rows).toHaveLength(0);
    expect(r.logins).toHaveLength(0);
  });

  it("with one voter, the team mean IS that person's value", () => {
    // WHY: 'submitted-so-far' means the denominator is 1 until others join.
    const r = computeTeam([sub("alice", 80, 1)]);
    expect(r.current).toBe(80);
    expect(r.rows[0].mean).toBe(80);
    expect(r.rows[0].values.alice).toBe(80);
  });

  it("averages only the people who have submitted so far", () => {
    // alice 80@1, bob 40@3, alice 60@5.
    // WHY: the denominator grows as teammates join, and a person's curve must not
    // exist before their first submission.
    const r = computeTeam([
      sub("alice", 80, 1),
      sub("bob", 40, 3),
      sub("alice", 60, 5),
    ]);
    const [r1, r2, r3] = r.rows;

    expect(r1.mean).toBe(80); // only alice has submitted
    expect(r1.values.bob).toBeNull(); // bob hasn't joined

    // at t=3 alice is interpolated halfway 80->60 = 70; bob is 40
    expect(r2.values.alice).toBe(70);
    expect(r2.values.bob).toBe(40);
    expect(r2.mean).toBe(55);

    // at t=5 alice is 60 (exact); bob is held flat at his last value 40
    expect(r3.values.alice).toBe(60);
    expect(r3.values.bob).toBe(40);
    expect(r3.mean).toBe(50);

    // `actual` marks only real submissions (this is what draws the on-curve dots)
    expect(r1.actual.alice).toBe(80);
    expect(r1.actual.bob).toBeNull();
    expect(r2.actual.bob).toBe(40);
    expect(r2.actual.alice).toBeNull(); // interpolated at t=3, not a submission
    expect(r3.actual.alice).toBe(60);
  });

  it("current is the mean of everyone's latest value", () => {
    // WHY: the gauge shows 'now' — each person's most recent jubilance, averaged.
    const r = computeTeam([
      sub("alice", 80, 1),
      sub("bob", 40, 3),
      sub("alice", 60, 5),
    ]);
    expect(r.current).toBe(50); // (alice 60 + bob 40) / 2
  });

  it("holds a person flat after their last submission", () => {
    // alice 100@1 (never resubmits), bob 0@10.
    // WHY: a stated jubilance persists until the person changes it.
    const r = computeTeam([sub("alice", 100, 1), sub("bob", 0, 10)]);
    const last = r.rows[r.rows.length - 1];
    expect(last.values.alice).toBe(100); // held
    expect(last.values.bob).toBe(0);
    expect(last.mean).toBe(50);
  });
});

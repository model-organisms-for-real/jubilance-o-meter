/**
 * Jubilance — per-person curves with a "submitted-so-far" team mean.
 *
 * Every teammate has their own jubilance curve, built from their submissions
 * (linearly interpolated between points, held flat after their last). At each
 * moment the team score is the MEAN over the people who have submitted by then —
 * the denominator grows from 1 to 4 as teammates join. We sample that mean at
 * the union of all submission timestamps, which is exact for piecewise-linear
 * curves.
 *
 * The submission log remains the single source of truth.
 */

export interface Submission {
  githubLogin: string;
  value: number; // 0..100
  createdAt: Date;
}

/** Neutral reading shown when nobody has submitted yet. */
export const NEUTRAL = 50;

export interface TeamRow {
  t: number; // epoch milliseconds
  mean: number; // team mean over people who have submitted by t
  values: Record<string, number | null>; // login -> interpolated value at t (null before they join)
  actual: Record<string, number | null>; // login -> submitted value at t, else null (marks real votes)
}

export interface TeamSeries {
  current: number; // team mean at the latest submission (the gauge value)
  logins: string[]; // people who have submitted, in first-appearance order
  rows: TeamRow[]; // sampled at the union of submission timestamps
}

type Point = { t: number; value: number };

/** A person's curve value at time t — linear between points, flat outside. */
function valueAt(points: Point[], t: number): number {
  if (t <= points[0].t) return points[0].value;
  const last = points[points.length - 1];
  if (t >= last.t) return last.value;
  for (let i = 1; i < points.length; i++) {
    const b = points[i];
    if (t <= b.t) {
      const a = points[i - 1];
      if (b.t === a.t) return b.value;
      return a.value + ((t - a.t) / (b.t - a.t)) * (b.value - a.value);
    }
  }
  return last.value;
}

export function computeTeam(submissions: readonly Submission[]): TeamSeries {
  const byLogin = new Map<string, Point[]>();
  for (const s of submissions) {
    const pts = byLogin.get(s.githubLogin) ?? [];
    pts.push({ t: s.createdAt.getTime(), value: s.value });
    byLogin.set(s.githubLogin, pts);
  }
  for (const pts of byLogin.values()) pts.sort((a, b) => a.t - b.t);

  const logins = [...byLogin.keys()];
  const times = [
    ...new Set(submissions.map((s) => s.createdAt.getTime())),
  ].sort((a, b) => a - b);

  const rows: TeamRow[] = times.map((t) => {
    const values: Record<string, number | null> = {};
    const actual: Record<string, number | null> = {};
    let sum = 0;
    let n = 0;
    for (const login of logins) {
      const pts = byLogin.get(login)!;
      if (t >= pts[0].t) {
        const v = valueAt(pts, t);
        values[login] = v;
        sum += v;
        n += 1;
      } else {
        values[login] = null; // hasn't joined yet
      }
      const point = pts.find((p) => p.t === t);
      actual[login] = point ? point.value : null;
    }
    return { t, mean: n ? sum / n : NEUTRAL, values, actual };
  });

  const current = rows.length ? rows[rows.length - 1].mean : NEUTRAL;
  return { current, logins, rows };
}

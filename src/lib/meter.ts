/**
 * Jubilance meter — formula "B" (nudge / inertia).
 *
 * There is a single shared team value V. Each submission x in [0, 100] nudges it:
 *
 *     V <- V + alpha * (x - V)
 *
 * The submission log is the source of truth. Both the current meter and the
 * full history line are produced by folding this formula over the log in
 * chronological order — so the gauge can never disagree with the chart, and
 * re-tuning alpha/initial recomputes all of history without losing data.
 *
 * Because every step is a convex combination of values already in [0, 100],
 * V provably stays in [0, 100]; no clamping is needed.
 */

export interface Submission {
  githubLogin: string;
  value: number; // 0..100
  createdAt: Date;
}

export interface MeterConfig {
  /** Starting value before anyone has voted. */
  initial: number;
  /** Nudge strength in [0, 1]. Higher = twitchier; lower = more inertia. */
  alpha: number;
}

export const DEFAULT_CONFIG: MeterConfig = { initial: 50, alpha: 0.25 };

export interface MeterPoint {
  createdAt: Date;
  githubLogin: string;
  value: number; // the individual submission
  meter: number; // team value V immediately after this submission
}

export interface MeterState {
  current: number;
  points: MeterPoint[];
}

function assertConfig(config: MeterConfig): void {
  if (config.alpha < 0 || config.alpha > 1) {
    throw new RangeError(`alpha must be in [0, 1], got ${config.alpha}`);
  }
  if (config.initial < 0 || config.initial > 100) {
    throw new RangeError(`initial must be in [0, 100], got ${config.initial}`);
  }
}

/**
 * Fold the nudge formula over a submission log.
 *
 * Submissions are sorted by createdAt ascending before folding. JS sort is
 * stable, so equal timestamps keep the caller's order — typically the DB's
 * (created_at, id) order.
 */
export function computeMeter(
  submissions: readonly Submission[],
  config: MeterConfig = DEFAULT_CONFIG,
): MeterState {
  assertConfig(config);

  const ordered = [...submissions].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  let v = config.initial;
  const points: MeterPoint[] = [];
  for (const s of ordered) {
    if (s.value < 0 || s.value > 100) {
      throw new RangeError(
        `submission value must be in [0, 100], got ${s.value}`,
      );
    }
    v = v + config.alpha * (s.value - v);
    points.push({
      createdAt: s.createdAt,
      githubLogin: s.githubLogin,
      value: s.value,
      meter: v,
    });
  }

  return {
    current: points.length ? points[points.length - 1].meter : config.initial,
    points,
  };
}

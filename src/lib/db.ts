import { neon } from "@neondatabase/serverless";
import type { Submission } from "./meter";

/**
 * Lazy Neon client. Constructed on first query (not at import time) so that a
 * missing DATABASE_URL fails loudly *when we actually touch the DB*, rather than
 * crashing the build when this module is merely imported.
 */
function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

/** Full submission log, oldest first — the source of truth for the meter. */
export async function getSubmissions(): Promise<Submission[]> {
  const rows = await db()`
    SELECT github_login, value, created_at
    FROM submissions
    ORDER BY created_at ASC, id ASC
  `;
  return rows.map((r) => ({
    githubLogin: r.github_login as string,
    value: Number(r.value),
    createdAt: new Date(r.created_at as string),
  }));
}

/** Append one vote. `value` must already be a validated integer in [0, 100]. */
export async function insertSubmission(
  githubLogin: string,
  value: number,
): Promise<void> {
  await db()`
    INSERT INTO submissions (github_login, value)
    VALUES (${githubLogin}, ${value})
  `;
}

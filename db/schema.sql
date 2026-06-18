-- Jubilance-o-meter schema. Run once against your Neon database:
--   psql "$DATABASE_URL" -f db/schema.sql
-- (or paste into the Neon SQL editor).

CREATE TABLE IF NOT EXISTS submissions (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  github_login TEXT        NOT NULL,
  value        INTEGER     NOT NULL CHECK (value >= 0 AND value <= 100),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The meter reads the whole log ordered by time; index keeps that cheap.
CREATE INDEX IF NOT EXISTS submissions_created_at_idx
  ON submissions (created_at, id);

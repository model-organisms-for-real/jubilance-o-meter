# ✨ Jubilance-o-meter ✨

A tiny dashboard that tracks team **jubilance**, on a 0–100
scale. A big gauge shows the current value and a chart shows how it's moved over
time. Anyone can watch; only an allowlist of GitHub users can vote. Each teammate has
their own jubilance curve, and the team score is the mean over everyone who has
submitted so far — shown live on the gauge and over time on the chart.


Built with Next.js (App Router), Auth.js (GitHub OAuth), and Neon Postgres;
deploys free on Vercel.

## What it looks like


![Jubilance gauge](img/gauge.png)

## Run it

Prereqs: Node 18+.

```bash
npm install
cp .env.example .env.local      # then fill in the four values
npm run dev                     # http://localhost:3000   (npm test runs the meter tests)
```

The four values in `.env.local` (all documented in `.env.example`):

- **`AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`** — from a
  [GitHub OAuth app](https://github.com/settings/developers); set its callback URL
  to `<base-url>/api/auth/callback/github`.
- **`AUTH_SECRET`** — run `npx auth secret`.
- **`DATABASE_URL`** — a [Neon](https://neon.tech) Postgres string. Create the table
  once: `psql "$DATABASE_URL" -f db/schema.sql` (or paste `db/schema.sql` into Neon's
  SQL editor).

Then list your team's GitHub usernames in `src/lib/allowlist.ts` — only they can vote.

## Deploy (Vercel)

Push to GitHub, import at [vercel.com/new](https://vercel.com/new), add the same four
env vars in project settings, point a GitHub OAuth app's callback at
`https://<your-app>.vercel.app/api/auth/callback/github`, and run `db/schema.sql`
against your production database once. (Vercel's free Hobby tier is non-commercial
use only — fine for an open-source internal tool.)

## Built by

[TheRootOf3](https://github.com/TheRootOf3) for Model Organisms For Real.

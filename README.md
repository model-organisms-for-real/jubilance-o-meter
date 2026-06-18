# Jubilance-o-meter

A tiny dashboard for tracking a team's **jubilance** — a 0–100 morale-ish metric —
with a big gauge and a history line. Anyone can watch; a small allowlist of
GitHub users can vote.

Built with Next.js (App Router), Auth.js (GitHub OAuth), and Neon Postgres.
Deploys free on Vercel.

## How the meter works (formula "B")

There is a single shared value `V`. Each vote `x` (0–100) **nudges** it:

```
V ← V + α·(x − V)
```

with `V₀ = 50` (neutral) and `α = 0.25` by default. So one vote can't slam the
meter to an extreme — it has inertia, and recent votes weigh more than old ones.

The **submission log is the source of truth**: the current value and the whole
history line are both computed by folding this formula over the log
(`src/lib/meter.ts`). Re-tuning `α`/`V₀` recomputes all of history — no data is
lost. Tune them in `DEFAULT_CONFIG` in that file.

## Local setup

Prereqs: Node 18+.

```bash
npm install
cp .env.example .env.local   # then fill in the values below
```

### 1. GitHub OAuth app

<https://github.com/settings/developers> → **New OAuth App**

- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

Copy the **Client ID** → `AUTH_GITHUB_ID` and a generated **Client secret** →
`AUTH_GITHUB_SECRET` in `.env.local`.

### 2. Auth secret

```bash
npx auth secret        # prints/sets AUTH_SECRET
```

### 3. Neon database

Create a project at <https://neon.tech>, copy the **pooled** connection string
into `DATABASE_URL`, then create the table:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

(or paste `db/schema.sql` into Neon's SQL editor.)

### 4. Voter allowlist

Edit `src/lib/allowlist.ts` and replace the placeholder with your four GitHub
usernames. Only these logins can vote; everyone can view.

### 5. Run

```bash
npm run dev      # http://localhost:3000
npm test         # meter logic unit tests
```

## Deploy to Vercel

1. Push the repo to GitHub and import it at <https://vercel.com/new>.
2. Add the same four env vars (`AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`,
   `AUTH_SECRET`, `DATABASE_URL`) in the Vercel project settings.
3. Register a **second** GitHub OAuth app (or add a callback) for your
   production URL: `https://<your-app>.vercel.app/api/auth/callback/github`.
4. Run `db/schema.sql` against your production Neon database once.

> Vercel's free Hobby tier is non-commercial use only — fine for this
> open-source internal tool.

## Security model

- **Read:** the home page is fully public; no login needed to see the meter.
- **Write:** `POST /api/vote` requires a signed-in GitHub user **and** a login on
  the allowlist, and validates the value is an integer 0–100 before it touches
  the DB.
- Secrets live only in env vars; nothing sensitive is committed.

## Project layout

```
src/lib/meter.ts        formula B fold (pure, tested)
src/lib/meter.test.ts   intent-encoding unit tests
src/lib/allowlist.ts    who may vote
src/lib/db.ts           Neon queries
src/auth.ts             Auth.js + GitHub config
src/app/page.tsx        server component: reads DB, renders gauge + chart
src/app/components/      Gauge (SVG), History (Recharts), VotePanel
src/app/api/vote/       gated vote endpoint
db/schema.sql           one table
```

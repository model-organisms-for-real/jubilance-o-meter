import { auth, signIn, signOut } from "@/auth";
import { getSubmissions } from "@/lib/db";
import { computeTeam } from "@/lib/meter";
import { isVoter } from "@/lib/allowlist";
import { colorForLogin } from "@/lib/colors";
import { Gauge } from "./components/Gauge";
import { History } from "./components/History";
import { VotePanel } from "./components/VotePanel";

// The meter reflects live DB state and must never be statically cached.
export const dynamic = "force-dynamic";

export default async function Home() {
  const submissions = await getSubmissions();
  const { current, logins, rows } = computeTeam(submissions);
  const people = logins.map((l) => ({ login: l, color: colorForLogin(l) }));
  // Flatten to Recharts rows: one numeric key per person, plus the team mean.
  const data = rows.map((r) => {
    const row: Record<string, number | null> = {
      t: r.t,
      mean: Number(r.mean.toFixed(2)), // not drawn, but shown in the hover tooltip
    };
    for (const l of logins) {
      const v = r.values[l];
      row[l] = v === null ? null : Number(v.toFixed(2));
      const a = r.actual[l];
      row[`${l}__pt`] = a === null ? null : Number(a.toFixed(2)); // dot only at real submissions
    }
    return row;
  });

  const session = await auth();
  const login = session?.githubLogin;
  // The voter's most recent own submission — the baseline the delta buttons nudge from.
  const mine = login ? submissions.filter((s) => s.githubLogin === login) : [];
  const lastMine = mine.length ? mine[mine.length - 1].value : null;

  return (
    <main className="wrap">
      <h1>✨ Jubilance-o-meter ✨</h1>
      <p className="subtitle">Model Organisms For Real</p>

      <Gauge value={current} />

      <section className="chart">
        <h2>History</h2>
        <History data={data} people={people} />
      </section>

      <section className="controls">
        {!login ? (
          <form
            action={async () => {
              "use server";
              await signIn("github");
            }}
          >
            <button className="btn">Sign in with GitHub</button>
          </form>
        ) : isVoter(login) ? (
          <>
            <VotePanel current={current} last={lastMine} />
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
            >
              <button className="btn ghost">Sign out ({login})</button>
            </form>
          </>
        ) : (
          <>
            <p>
              Signed in as <strong>{login}</strong> — you can watch the meter,
              but you&apos;re not on the voter list.
            </p>
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
            >
              <button className="btn ghost">Sign out</button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

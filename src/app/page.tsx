import { auth, signIn, signOut } from "@/auth";
import { getSubmissions } from "@/lib/db";
import { computeMeter } from "@/lib/meter";
import { isVoter } from "@/lib/allowlist";
import { colorForLogin } from "@/lib/colors";
import { Gauge } from "./components/Gauge";
import { History } from "./components/History";
import { VotePanel } from "./components/VotePanel";

// The meter reflects live DB state and must never be statically cached.
export const dynamic = "force-dynamic";

export default async function Home() {
  const { current, points } = computeMeter(await getSubmissions());
  const data = points.map((p) => ({
    t: p.createdAt.getTime(),
    meter: Number(p.meter.toFixed(2)),
    value: p.value,
    // Per-submitter colour computed server-side; the username never leaves the server.
    color: colorForLogin(p.githubLogin),
  }));

  const session = await auth();
  const login = session?.githubLogin;

  return (
    <main className="wrap">
      <h1>✨ Jubilance-o-meter ✨</h1>
      <p className="subtitle">Model Organisms For Real</p>

      <Gauge value={current} />

      <section className="chart">
        <h2>History</h2>
        <History data={data} />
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
            <VotePanel current={current} />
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

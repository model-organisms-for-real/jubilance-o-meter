"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NEUTRAL } from "@/lib/meter";

export function VotePanel({
  current,
  last,
}: {
  current: number;
  last: number | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(Math.round(current));
  // Delta buttons are anchored to the voter's last submission (NEUTRAL if none yet).
  const base = last ?? NEUTRAL;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `Vote failed (${res.status})`);
      }
      // Re-render the server component so the gauge and chart pick up the vote.
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Vote failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="vote">
      <div className="vote-head">
        <label htmlFor="jub">
          Your jubilance: <strong>{value}</strong>
        </label>
        <button
          type="button"
          className="help-btn"
          aria-label="How is the team score aggregated?"
          aria-expanded={showHelp}
          onClick={() => setShowHelp((s) => !s)}
        >
          ?
        </button>
      </div>
      {showHelp && (
        <p className="help-text">
          Each teammate has their own jubilance curve, and submitting adds a
          point to yours. The team score is the average of everyone who has
          submitted so far, at each moment in time.
        </p>
      )}
      <div className="deltas">
        {[-20, -10, 0, 10, 20].map((delta) => {
          const tone = delta < 0 ? "neg" : delta > 0 ? "pos" : "";
          const strong = Math.abs(delta) === 20 ? "strong" : "";
          return (
            <button
              key={delta}
              type="button"
              className={["delta-btn", tone, strong].filter(Boolean).join(" ")}
              onClick={() =>
                setValue(Math.max(0, Math.min(100, base + delta)))
              }
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          );
        })}
      </div>
      <input
        id="jub"
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
      />
      <button className="btn" onClick={submit} disabled={busy}>
        {busy ? "Sending…" : "Submit"}
      </button>
      {error && <p className="err">{error}</p>}
    </div>
  );
}

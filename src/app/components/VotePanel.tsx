"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_CONFIG } from "@/lib/meter";

// Pulled from the meter formula so the help text can't drift out of sync if
// these are ever retuned.
const NUDGE_PCT = Math.round(DEFAULT_CONFIG.alpha * 100);
const START = DEFAULT_CONFIG.initial;

export function VotePanel({ current }: { current: number }) {
  const router = useRouter();
  const [value, setValue] = useState(Math.round(current));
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
          There&apos;s one shared team score, starting at {START}. Each
          submission nudges it {NUDGE_PCT}% of the way toward your number — so a
          single vote never slams the meter to an extreme, and more recent votes
          carry more weight.
        </p>
      )}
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

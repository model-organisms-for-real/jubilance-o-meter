import { VOTER_ALLOWLIST } from "./allowlist";

/**
 * One stable colour per voter, keyed by position in the allowlist.
 *
 * Usernames are NEVER sent to the client — only the colour produced here — so
 * submitters stay anonymous in the UI. (Caveat: the allowlist is public in this
 * repo and the mapping is by index, so a reader of the *source* can derive
 * colour↔person. That's fine for an internal tool; move this mapping to a
 * secret if true anonymity is required.)
 */
const PALETTE = ["#e8b14c", "#5ec8a0", "#e0729b", "#9b8cf0"] as const;
const NEUTRAL = "#9aa0a6";

export function colorForLogin(login: string): string {
  const i = VOTER_ALLOWLIST.findIndex(
    (u) => u.toLowerCase() === login.toLowerCase(),
  );
  return i >= 0 ? PALETTE[i % PALETTE.length] : NEUTRAL;
}

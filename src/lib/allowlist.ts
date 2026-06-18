/**
 * GitHub logins permitted to submit jubilance votes.
 *
 * Public by design — these are the four team members, and their usernames are
 * already public on GitHub. Anyone may *view* the meter; only these logins may
 * *vote*. Edit this list to match your team.
 */
export const VOTER_ALLOWLIST: readonly string[] = [
  "TheRootOf3",
  "RaffaelloFornasiere",
  "GabrielKS",
  "nikxtaco",
];

export function isVoter(login: string | null | undefined): boolean {
  if (!login) return false;
  // GitHub usernames are case-insensitive; compare accordingly so a casing
  // mismatch never silently locks out a real voter.
  const normalized = login.toLowerCase();
  return VOTER_ALLOWLIST.some((u) => u.toLowerCase() === normalized);
}

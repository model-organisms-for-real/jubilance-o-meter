import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

/**
 * Auth.js (v5) with GitHub OAuth and JWT sessions.
 *
 * We deliberately use a stateless JWT session and NO database adapter: the only
 * thing we ever need from auth is the user's GitHub `login`, which we check
 * against the voter allowlist. Persisting users/accounts in the DB would be
 * dead weight (Rule 2 — nothing speculative).
 *
 * Reads AUTH_GITHUB_ID, AUTH_GITHUB_SECRET, AUTH_SECRET from the environment.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      // Least privilege: we only ever read the public `login`. The default
      // GitHub scopes also request the user's email, which we never use.
      authorization: { params: { scope: "read:user" } },
    }),
  ],
  callbacks: {
    // On initial sign-in, copy GitHub's stable username onto the token.
    jwt({ token, profile }) {
      if (profile?.login) token.githubLogin = profile.login as string;
      return token;
    },
    // Expose it on the session so server code can authorize votes.
    session({ session, token }) {
      session.githubLogin = token.githubLogin;
      return session;
    },
  },
});

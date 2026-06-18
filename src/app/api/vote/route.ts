import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isVoter } from "@/lib/allowlist";
import { insertSubmission } from "@/lib/db";

/**
 * Submit one jubilance vote. Gated twice:
 *   1. must be signed in (GitHub), and
 *   2. must be on the voter allowlist.
 * Input is validated as an integer in [0, 100] before it touches the DB.
 */
export async function POST(req: Request) {
  // Defense-in-depth against CSRF (on top of SameSite session cookies): reject
  // cross-origin POSTs. Same-origin requests send a matching Origin (or none);
  // anything else — including an opaque "null" origin — is refused.
  const origin = req.headers.get("origin");
  if (origin) {
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = null;
    }
    if (originHost !== req.headers.get("host")) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 },
      );
    }
  }

  const session = await auth();
  const login = session?.githubLogin;

  if (!login) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!isVoter(login)) {
    return NextResponse.json(
      { error: "You're signed in, but not on the voter list." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const value = (body as { value?: unknown }).value;
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > 100
  ) {
    return NextResponse.json(
      { error: "value must be an integer between 0 and 100." },
      { status: 400 },
    );
  }

  await insertSubmission(login, value);
  return NextResponse.json({ ok: true });
}

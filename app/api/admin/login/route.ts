import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, adminConfigured, createSession, safeEqual } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

// Accepts JSON (the login page's script) and a plain form POST (the same page
// before its script has loaded). Credentials never travel in the URL.
export async function POST(req: Request) {
  const isForm = (req.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded");
  const back = (error: string) => NextResponse.redirect(new URL(`/admin/login?error=${error}`, req.url), 303);

  if (!adminConfigured()) {
    return isForm
      ? back("setup")
      : NextResponse.json({ error: "Admin is not set up. Add ADMIN_PASSWORD in the Vercel project settings." }, { status: 503 });
  }

  let username: unknown;
  let password: unknown;
  if (isForm) {
    const form = await req.formData().catch(() => null);
    username = form?.get("username");
    password = form?.get("password");
  } else {
    ({ username, password } = (await req.json().catch(() => ({}))) as { username?: string; password?: string });
  }

  // Username is optional in config (ADMIN_USERNAME); when set it must match (case-insensitive).
  const expectedUser = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
  const userOk = !expectedUser || safeEqual(String(username ?? "").trim().toLowerCase(), expectedUser);
  const passOk = typeof password === "string" && safeEqual(password, process.env.ADMIN_PASSWORD!);
  if (!userOk || !passOk) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 800));
    return isForm ? back("wrong") : NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }

  const res = isForm ? NextResponse.redirect(new URL("/admin", req.url), 303) : NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE
  });
  return res;
}

import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, adminConfigured, createSession, safeEqual } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Admin is not set up. Add ADMIN_PASSWORD in the Vercel project settings." }, { status: 503 });
  }
  const { username, password } = (await req.json().catch(() => ({}))) as { username?: string; password?: string };
  // Username is optional in config (ADMIN_USERNAME); when set it must match (case-insensitive).
  const expectedUser = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
  const userOk = !expectedUser || safeEqual(String(username ?? "").trim().toLowerCase(), expectedUser);
  const passOk = typeof password === "string" && safeEqual(password, process.env.ADMIN_PASSWORD!);
  if (!userOk || !passOk) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE
  });
  return res;
}

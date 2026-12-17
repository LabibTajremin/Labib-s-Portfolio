"use client";

import { useEffect, useState } from "react";
import { Loader2, Lock } from "lucide-react";

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Errors from the no-script form fallback come back as ?error=…
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code === "wrong") setError("Wrong username or password");
    if (code === "setup") setError("Admin is not set up yet. Add the environment variables in Vercel.");
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username") ?? "");
    const password = String(form.get("password") ?? "");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      window.location.href = "/admin";
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? "Sign-in failed");
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <form method="post" action="/api/admin/login" onSubmit={onSubmit} className="w-full max-w-sm rounded-3xl border border-line bg-bg p-8 shadow-sm">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-surface">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-serif text-3xl">Admin</h1>
        <p className="mt-1 text-sm text-muted">Sign in to edit the site.</p>
        <label className="mt-6 block text-sm font-medium">
          Username
          <input
            name="username"
            type="text"
            required
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className="mt-1.5 w-full rounded-lg border border-field bg-elevated px-3 py-2.5 text-[15px] focus:border-accent focus:outline-none"
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-lg border border-field bg-elevated px-3 py-2.5 text-[15px] focus:border-accent focus:outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-fg py-3 text-sm font-medium text-bg hover:bg-accent disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>
    </main>
  );
}

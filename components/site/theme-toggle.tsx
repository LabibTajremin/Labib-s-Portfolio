"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";

const THEME_COLOR = { light: "#F6F1E8", dark: "#0D1322" };

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === "dark";

  // Keep the browser address bar in step with the theme (also when the OS theme changes).
  useEffect(() => {
    if (!mounted) return;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? THEME_COLOR.dark : THEME_COLOR.light);
  }, [mounted, isDark]);

  const toggle = () => {
    const next = isDark ? "light" : "dark";
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Cross-fade the whole page where supported; otherwise switch instantly (never half-way).
    const apply = () => {
      // Set the class right away so the transition snapshots the new theme; next-themes stores the choice.
      const root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      setTheme(next);
    };
    if (doc.startViewTransition && !reduced) doc.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-fg"
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );
}

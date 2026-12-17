"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Stars } from "@/components/site/testimonials";
import type { Testimonial } from "@/types";
import { cn } from "@/lib/utils";

export type Voice = Testimonial & { projectId: string; projectTitle: string };

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * Home page: approved client quotes as a row of three cards, the middle one
 * raised and larger. Every `interval` seconds the row moves one card on.
 * Arrows, dots, a click on a side card or a swipe move it by hand and
 * restart the timer. Stops for keyboard focus, off screen and reduced motion.
 */
export function ClientVoices({ items, interval = 30 }: { items: Voice[]; /** Seconds per card. */ interval?: number }) {
  const CYCLE = interval * 1000;
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);
  const [inView, setInView] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const startX = useRef<number | null>(null);
  const n = items.length;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = n > 1 && inView && !hold && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % n), CYCLE);
    return () => window.clearTimeout(t);
  }, [running, active, n, tick, CYCLE]);

  if (!n) return null;
  const go = (i: number) => {
    setActive(((i % n) + n) % n);
    setTick((t) => t + 1);
  };
  // Position of each card relative to the middle one: -1 left, 0 middle, 1 right.
  const offset = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <section
      ref={ref}
      aria-labelledby="voices-title"
      aria-roledescription="carousel"
      className="overflow-hidden border-t border-line bg-surface"
      onFocus={(e) => setHold(e.target.matches(":focus-visible"))}
      onBlur={() => setHold(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + 1);
        if (e.key === "ArrowLeft") go(active - 1);
      }}
    >
      <div className="container-page py-20 md:py-28">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 id="voices-title" className="eyebrow">
              Client feedback
            </h2>
            <p className="display-m mt-3">What clients say</p>
          </div>
          {n > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous review"
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-fg transition hover:-translate-x-0.5 hover:border-fg"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next review"
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-fg transition hover:translate-x-0.5 hover:border-fg"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* All cards share one grid cell, so the row is as tall as the tallest card. */}
        <div
          className="mt-12 grid touch-pan-y place-items-center py-4"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
          }}
        >
          {items.map((t, i) => {
            const d = offset(i);
            const center = d === 0;
            const visible = Math.abs(d) <= 1;
            return (
              <figure
                key={t.projectId + t.company + i}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                aria-hidden={!center}
                onClick={() => !center && go(i)}
                style={{ "--d": d } as React.CSSProperties}
                className={cn(
                  "voice-card col-start-1 row-start-1 flex h-full w-[82%] flex-col rounded-2xl border bg-elevated p-6 sm:w-[60%] md:p-7 lg:w-[34%]",
                  center
                    ? "z-20 border-line-strong shadow-[0_28px_60px_-34px_rgb(var(--shadow)/0.55)]"
                    : "z-10 cursor-pointer border-line hover:border-line-strong",
                  !visible && "pointer-events-none opacity-0"
                )}
                data-center={center}
              >
                <figcaption className="flex items-center gap-3 border-b border-line pb-4">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-serif text-base text-on-accent">
                    {(t.company || t.author).charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-medium">{[t.author, t.company].filter(Boolean).join(", ")}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {t.role ? `${t.role} \u00b7 ` : ""}
                      {t.url ? (
                        <a href={t.url} target="_blank" rel="noopener noreferrer" tabIndex={center ? 0 : -1} className="link-accent" onClick={(e) => e.stopPropagation()}>
                          {host(t.url)} &#8599;
                        </a>
                      ) : (
                        "Client"
                      )}
                    </span>
                  </span>
                  <span aria-hidden className="self-start font-serif text-5xl leading-[0.75] text-accent/20">
                    &ldquo;
                  </span>
                </figcaption>
                <blockquote className="mt-5 flex-1 font-serif text-[17px] leading-relaxed text-fg md:text-lg">
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <Stars rating={t.rating} />
                  <Link
                    href={`/work/${t.projectId}`}
                    tabIndex={center ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[13px] text-muted transition-colors hover:text-fg"
                  >
                    Project: <span className="draw-line text-fg">{t.projectTitle}</span>
                  </Link>
                </div>
              </figure>
            );
          })}
        </div>

        {n > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {items.map((v, i) => (
              <button
                key={v.projectId + v.company + i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === active}
                className="grid h-6 place-items-center"
              >
                <span className={cn("relative block h-1.5 overflow-hidden rounded-full transition-all duration-500", i === active ? "w-8 bg-field/40" : "w-1.5 bg-field")}>
                  {i === active && !reduced && (
                    <span
                      key={`${active}-${tick}-${running}`}
                      className="skill-progress absolute inset-0 block rounded-full bg-accent"
                      data-paused={!running}
                      style={{ "--dur": `${CYCLE}ms` } as React.CSSProperties}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

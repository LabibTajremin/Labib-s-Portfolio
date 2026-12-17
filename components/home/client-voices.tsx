"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Stars } from "@/components/site/testimonials";
import type { Testimonial } from "@/types";
import { cn } from "@/lib/utils";

const CYCLE = 8000;

export type Voice = Testimonial & { projectId: string; projectTitle: string };

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * Home page: every approved client quote, one at a time. Moves on by itself
 * while on screen; arrows, dots and a swipe move it by hand and restart the
 * timer. Stops for keyboard focus, off screen and reduced motion.
 */
export function ClientVoices({ items }: { items: Voice[] }) {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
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
    const t = window.setTimeout(() => {
      setDir(1);
      setActive((a) => (a + 1) % n);
    }, CYCLE);
    return () => window.clearTimeout(t);
  }, [running, active, n, tick]);

  if (!n) return null;
  const go = (i: number, d: number) => {
    setDir(d);
    setActive((i + n) % n);
    setTick((t) => t + 1);
  };
  const t = items[active]!;

  return (
    <section
      ref={ref}
      aria-labelledby="voices-title"
      aria-roledescription="carousel"
      className="border-t border-line bg-surface"
      onFocus={(e) => setHold(e.target.matches(":focus-visible"))}
      onBlur={() => setHold(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + 1, 1);
        if (e.key === "ArrowLeft") go(active - 1, -1);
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
                onClick={() => go(active - 1, -1)}
                aria-label="Previous review"
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-fg transition hover:-translate-x-0.5 hover:border-fg"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1, 1)}
                aria-label="Next review"
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-fg transition hover:translate-x-0.5 hover:border-fg"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className="relative mt-10 touch-pan-y overflow-hidden"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
          }}
        >
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.figure
              key={active}
              custom={dir}
              aria-roledescription="slide"
              aria-label={`${active + 1} of ${n}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir * -48 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-3xl border border-line bg-elevated p-7 md:p-12"
            >
              <span aria-hidden className="pointer-events-none absolute right-8 top-2 select-none font-serif text-[9rem] leading-none text-accent/10 md:text-[12rem]">
                &ldquo;
              </span>
              <Stars rating={t.rating} />
              <blockquote className="relative mt-6 max-w-[48ch] font-serif text-[1.375rem] leading-[1.4] md:text-[1.875rem] md:leading-[1.35]">
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <span className="flex items-center gap-4">
                  <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent font-serif text-lg text-on-accent">
                    {(t.company || t.author).charAt(0)}
                  </span>
                  <span className="text-sm">
                    <span className="block font-medium">{[t.author, t.company].filter(Boolean).join(", ")}</span>
                    <span className="block text-muted">
                      {t.role ? `${t.role} \u00b7 ` : ""}
                      {t.url ? (
                        <a href={t.url} target="_blank" rel="noopener noreferrer" className="link-accent">
                          {host(t.url)} &#8599;
                        </a>
                      ) : (
                        "Client"
                      )}
                    </span>
                  </span>
                </span>
                <Link href={`/work/${t.projectId}`} className="text-sm text-muted transition-colors hover:text-fg">
                  Project: <span className="draw-line text-fg">{t.projectTitle}</span>
                </Link>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {n > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {items.map((v, i) => (
              <button
                key={v.projectId + v.company + i}
                type="button"
                onClick={() => go(i, i > active ? 1 : -1)}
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

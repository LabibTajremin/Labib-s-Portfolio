"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { SkillCategory } from "@/types";
import { cn } from "@/lib/utils";


/**
 * Capabilities band under the hero: categories as an index on the left,
 * the active one's groups on the right. It steps through the categories on
 * its own while on screen; a line under the active item fills up to show the
 * time left. Clicking a category restarts the timer. It only stops while a
 * keyboard user is inside the list, while off screen, or for reduced motion.
 */
export function Skills({ skills, interval = 10 }: { skills: SkillCategory[]; /** Seconds per category. */ interval?: number }) {
  const CYCLE = interval * 1000;
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  activeRef.current = active;
  const n = skills.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = n > 1 && inView && !hold && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % n), CYCLE);
    return () => window.clearTimeout(t);
  }, [running, active, n, tick, CYCLE]);

  // On phones every category is a card in a swipeable strip. Slide the active
  // card into place (without scrolling the page itself)...
  useEffect(() => {
    const strip = stripRef.current;
    const card = strip?.querySelector<HTMLElement>(`[data-card="${active}"]`);
    if (!strip || !card || strip.scrollWidth <= strip.clientWidth) return;
    const l = strip.getBoundingClientRect();
    const r = card.getBoundingClientRect();
    if (Math.abs(r.left - l.left - 20) < 2) return;
    strip.scrollTo({ left: strip.scrollLeft + r.left - l.left - 20, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  // ...and when the visitor swipes, make the card they stopped on the active one.
  const settle = useRef<number>();
  const onStripScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const strip = stripRef.current;
      if (!strip) return;
      const cards = [...strip.querySelectorAll<HTMLElement>("[data-card]")];
      const x = strip.getBoundingClientRect().left + 20;
      let best = 0;
      cards.forEach((c, i) => {
        if (Math.abs(c.getBoundingClientRect().left - x) < Math.abs(cards[best]!.getBoundingClientRect().left - x)) best = i;
      });
      if (best !== activeRef.current) pick(best);
    }, 140);
  };

  function pick(i: number) {
    setActive(i);
    setTick((t) => t + 1);
  }

  if (!n) return null;
  const cat = skills[active]!;
  let k = 0;

  return (
    <section ref={ref} aria-labelledby="skills-title" className="border-y border-line bg-surface">
      <div className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-20">
        <div className="min-w-0 lg:col-span-4">
          <h2 id="skills-title" className="eyebrow">
            Capabilities
          </h2>
          <p className="display-m mt-3 max-w-[18ch]">Full-stack, from the first screen to the server.</p>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">Front end, back end, cloud, data and security, with the habits a team can rely on.</p>

          <div
            role="tablist"
            aria-label="Skill categories"
            aria-orientation="vertical"
            className="mt-10 hidden flex-col gap-1 lg:flex"
            onFocus={(e) => setHold(e.target.matches(":focus-visible"))}
            onBlur={() => setHold(false)}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                pick((active + 1) % n);
              }
              if (["ArrowUp", "ArrowLeft"].includes(e.key)) {
                e.preventDefault();
                pick((active - 1 + n) % n);
              }
            }}
          >
            {skills.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.id}
                  data-i={i}
                  id={`skill-tab-${c.id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="skill-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => pick(i)}
                  className={cn(
                    "group relative flex w-full items-center gap-4 overflow-hidden rounded-xl px-5 py-3.5 text-left outline-offset-2 transition-colors duration-300",
                    on ? "text-fg" : "text-muted hover:text-fg"
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="skill-active"
                      aria-hidden
                      className="absolute inset-0 rounded-[inherit] border border-line bg-elevated shadow-[0_8px_24px_-16px_rgb(var(--shadow)/0.35)]"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span
                    className={cn(
                      "relative w-7 font-serif text-lg tabular-nums transition-colors duration-300",
                      on ? "text-accent" : "text-muted group-hover:text-fg"
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative text-[15px] font-medium">{c.title}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "relative ml-auto h-1.5 w-1.5 rounded-full bg-accent transition-all duration-300",
                      on ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    )}
                  />
                  {on && n > 1 && !reduced && (
                    <span aria-hidden className="absolute inset-x-5 bottom-1.5 h-[2px] overflow-hidden rounded-full">
                      <span
                        key={`${active}-${tick}-${running}`}
                        className="skill-progress block h-full rounded-full bg-accent/70"
                        data-paused={!running}
                        style={{ "--dur": `${CYCLE}ms` } as React.CSSProperties}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div id="skill-panel" role="tabpanel" aria-labelledby={`skill-tab-${cat.id}`} className="hidden min-w-0 lg:col-span-8 lg:block" aria-live="polite">
          <div key={cat.id} className="flex h-full flex-col">
            <div className="skill-in flex items-baseline gap-4">
              <span className="font-serif text-4xl leading-none text-accent">{String(active + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-serif text-2xl leading-tight">{cat.title}</p>
                <p className="mt-1 text-sm text-muted">{cat.note}</p>
              </div>
            </div>
            <dl className="mt-8 flex-1">
              {cat.groups.map((g) => (
                <div key={g.name} className="grid gap-3 border-t border-line py-6 md:grid-cols-[150px_1fr] md:gap-10">
                  <dt className="skill-in pt-1 text-[12px] font-medium uppercase tracking-[0.16em] text-muted" style={{ "--i": k++ } as React.CSSProperties}>
                    {g.name}
                  </dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {g.items.map((item) => (
                        <li
                          key={item}
                          className="skill-in rounded-full border border-line bg-elevated px-3 py-1 text-[14px] leading-6 text-fg transition-colors duration-300 hover:border-accent hover:text-accent"
                          style={{ "--i": k++ } as React.CSSProperties}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Phones: one card per category, swipe sideways; it also moves on its own. */}
        <div className="-mt-4 min-w-0 lg:hidden">
          <div
            ref={stripRef}
            onScroll={onStripScroll}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 items-start gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Skill categories"
            role="group"
          >
            {skills.map((c, i) => (
              <article
                key={c.id}
                data-card={i}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${c.title}`}
                className={cn(
                  "w-[84%] shrink-0 snap-start rounded-2xl border bg-elevated p-5 transition-[border-color,box-shadow] duration-500",
                  i === active ? "border-line-strong shadow-[0_18px_40px_-28px_rgb(var(--shadow)/0.5)]" : "border-line"
                )}
              >
                <header className="flex items-baseline gap-3">
                  <span className="font-serif text-2xl leading-none text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl leading-tight">{c.title}</h3>
                    <p className="mt-0.5 text-[13px] text-muted">{c.note}</p>
                  </div>
                </header>
                <dl className="mt-4 space-y-4">
                  {c.groups.map((g) => (
                    <div key={g.name} className="border-t border-line pt-3.5">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{g.name}</dt>
                      <dd>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {g.items.map((item) => (
                            <li key={item} className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[13px] leading-6 text-fg">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            {skills.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => pick(i)}
                aria-label={`Show ${c.title}`}
                aria-current={i === active}
                className="grid h-6 place-items-center"
              >
                <span className={cn("relative block h-1.5 overflow-hidden rounded-full transition-all duration-500", i === active ? "w-8 bg-field/40" : "w-1.5 bg-field")}>
                  {i === active && (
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
        </div>
      </div>
    </section>
  );
}

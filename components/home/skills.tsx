"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { SkillCategory } from "@/types";
import { cn } from "@/lib/utils";

/** How long each category stays up before the next one slides in. */
const CYCLE = 10000;

/**
 * Capabilities band under the hero: categories as an index on the left,
 * the active one's groups on the right. It steps through the categories on
 * its own while on screen; a line under the active item fills up to show the
 * time left. Clicking a category restarts the timer. It only stops while a
 * keyboard user is inside the list, while off screen, or for reduced motion.
 */
export function Skills({ skills }: { skills: SkillCategory[] }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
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
  }, [running, active, n, tick]);

  // On phones the categories are a horizontal strip: keep the active one in view
  // without scrolling the page itself.
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    const l = list.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    if (r.left >= l.left + 20 && r.right <= l.right - 20) return;
    list.scrollTo({ left: list.scrollLeft + r.left - l.left - 20, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  if (!n) return null;
  const cat = skills[active]!;
  const pick = (i: number) => {
    setActive(i);
    setTick((t) => t + 1);
  };
  let k = 0;

  return (
    <section ref={ref} aria-labelledby="skills-title" className="border-y border-line bg-surface">
      <div className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-20">
        <div className="min-w-0 lg:col-span-4">
          <h2 id="skills-title" className="eyebrow">
            Capabilities
          </h2>
          <p className="display-m mt-3 max-w-[18ch]">One partner for the whole build.</p>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">From the first screen to the server it runs on, and the security around it.</p>

          <div
            ref={listRef}
            role="tablist"
            aria-label="Skill categories"
            aria-orientation="vertical"
            className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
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
                    "group relative shrink-0 snap-start overflow-hidden rounded-full text-left outline-offset-2 transition-colors duration-300",
                    "px-4 py-2 lg:flex lg:w-full lg:items-center lg:gap-4 lg:rounded-xl lg:px-5 lg:py-3.5",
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
                  {!on && <span aria-hidden className="absolute inset-0 rounded-[inherit] border border-line-strong lg:hidden" />}
                  <span
                    className={cn(
                      "relative hidden w-7 font-serif text-lg tabular-nums transition-colors duration-300 lg:inline",
                      on ? "text-accent" : "text-muted/80 group-hover:text-fg"
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative text-sm font-medium lg:text-[15px]">{c.title}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "relative ml-auto hidden h-1.5 w-1.5 rounded-full bg-accent transition-all duration-300 lg:block",
                      on ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    )}
                  />
                  {on && n > 1 && !reduced && (
                    <span aria-hidden className="absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full lg:inset-x-5 lg:bottom-1.5">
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

        <div id="skill-panel" role="tabpanel" aria-labelledby={`skill-tab-${cat.id}`} className="min-w-0 lg:col-span-8" aria-live="polite">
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
      </div>
    </section>
  );
}

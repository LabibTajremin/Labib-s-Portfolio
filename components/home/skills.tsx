"use client";

import { useEffect, useRef, useState } from "react";
import type { SkillCategory } from "@/types";
import { cn } from "@/lib/utils";

const CYCLE = 6000;

/**
 * Capabilities band under the hero: categories as an index on the left,
 * the active one's groups on the right. It steps through the categories on
 * its own while on screen (a thin line shows the time left) and stops for
 * hover, focus or reduced motion.
 */
export function Skills({ skills }: { skills: SkillCategory[] }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const n = skills.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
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
  }, [running, active, n]);

  if (!n) return null;
  const cat = skills[active]!;
  let k = 0;

  return (
    <section
      ref={ref}
      aria-labelledby="skills-title"
      className="border-y border-line bg-surface"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
    >
      <div className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-4">
          <h2 id="skills-title" className="eyebrow">
            Capabilities
          </h2>
          <p className="display-m mt-3 max-w-[18ch]">One partner for the whole build.</p>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">From the first screen to the server it runs on, and the security around it.</p>

          <div
            role="tablist"
            aria-label="Skill categories"
            aria-orientation="vertical"
            className="-mx-5 mt-8 flex snap-x gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:block lg:space-y-0 lg:overflow-visible lg:px-0"
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                setActive((a) => (a + 1) % n);
              }
              if (["ArrowUp", "ArrowLeft"].includes(e.key)) {
                e.preventDefault();
                setActive((a) => (a - 1 + n) % n);
              }
            }}
          >
            {skills.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.id}
                  id={`skill-tab-${c.id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="skill-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    "group relative shrink-0 snap-start text-left transition-colors",
                    "rounded-full border px-4 py-2 lg:flex lg:w-full lg:items-baseline lg:gap-4 lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-4",
                    on ? "border-fg bg-fg text-bg lg:border-line lg:bg-transparent lg:text-fg" : "border-line-strong text-muted hover:border-fg hover:text-fg lg:border-line"
                  )}
                >
                  <span className={cn("hidden font-serif text-lg transition-colors lg:inline", on ? "text-accent" : "text-muted")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-medium lg:text-base">{c.title}</span>
                  <span className="ml-auto hidden text-[13px] text-muted xl:inline">{c.note}</span>
                  {on && (
                    <span aria-hidden className="absolute inset-x-0 -top-px hidden h-px overflow-hidden lg:block">
                      <span
                        key={`${active}-${running}`}
                        className="skill-progress block h-full bg-accent"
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
            <p className="skill-in flex items-baseline gap-3 text-sm text-muted">
              <span className="font-serif text-2xl text-accent">{String(active + 1).padStart(2, "0")}</span>
              {cat.note}
            </p>
            <dl className="mt-6 flex-1">
              {cat.groups.map((g) => (
                <div key={g.name} className="grid gap-3 border-t border-line py-5 md:grid-cols-[170px_1fr] md:gap-8">
                  <dt className="skill-in pt-1.5 text-[13px] font-medium uppercase tracking-[0.14em] text-muted" style={{ "--i": k++ } as React.CSSProperties}>
                    {g.name}
                  </dt>
                  <dd>
                    <ul className="flex flex-wrap gap-x-2 gap-y-2.5">
                      {g.items.map((item) => (
                        <li
                          key={item}
                          className="skill-in rounded-full border border-line bg-elevated px-3.5 py-1.5 font-serif text-lg leading-none transition-colors duration-300 hover:border-accent hover:text-accent md:text-xl"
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

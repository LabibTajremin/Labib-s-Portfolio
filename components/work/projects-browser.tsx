"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ProjectMedia } from "@/components/site/project-media";
import { ProjectDetails } from "@/components/site/project-details";
import { liveLinksOf } from "@/lib/project-links";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

const FILTERS: { id: "all" | "featured" | Project["context"]; label: string }[] = [
  { id: "all", label: "All" },
  { id: "featured", label: "Featured" },
  { id: "client", label: "Client work" },
  { id: "own", label: "Personal" },
  { id: "company", label: "Company work" }
];

export function ProjectsBrowser({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const list = useMemo(
    () =>
      projects.filter((p) => (filter === "all" ? true : filter === "featured" ? p.featured : p.context === filter)),
    [projects, filter]
  );

  return (
    <>
      <div className="rise-in sticky top-16 z-20 -mx-2 mt-10 flex gap-2 overflow-x-auto bg-bg/90 px-2 py-3 backdrop-blur-sm md:top-[72px]" role="tablist" aria-label="Filter projects" style={{ "--d": "0.16s" } as React.CSSProperties}>
        {FILTERS.map((f) => {
          const count = projects.filter((p) => (f.id === "all" ? true : f.id === "featured" ? p.featured : p.context === f.id)).length;
          if (!count) return null;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className={cn(
                "relative shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                active ? "border-fg text-bg" : "border-line-strong text-muted hover:border-fg/50 hover:text-fg"
              )}
            >
              {active && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">
                {f.label} <span className={active ? "text-bg" : "text-muted"}>{count}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="mt-8 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link href={`/work/${p.id}`} className="group block">
                <div className="transition-transform duration-500 group-hover:-translate-y-1.5">
                  <ProjectMedia project={p} compact />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">
                      {p.year} &middot; {p.kind}
                    </p>
                    <h2 className="display-s mt-2 flex items-center gap-2">
                      <span className="draw-line">{p.title}</span>
                      {p.featured && <Star className="h-4 w-4 fill-accent text-accent" aria-label="Featured" />}
                    </h2>
                  </div>
                  <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong transition duration-300 group-hover:rotate-45 group-hover:border-fg group-hover:bg-fg group-hover:text-bg">
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.summary}</p>
                <p className="mt-3 text-sm font-medium text-accent">{p.stack.slice(0, 3).join(" \u00b7 ")}</p>
              </Link>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ProjectDetails project={p} />
                {liveLinksOf(p).map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm text-muted transition-colors hover:text-fg"
                  >
                    {l.host}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                ))}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}

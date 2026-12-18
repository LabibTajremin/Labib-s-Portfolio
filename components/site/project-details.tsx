"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Plus, Star, X } from "lucide-react";
import type { Project } from "@/types";
import { liveLinksOf } from "@/lib/project-links";
import { ClientMark } from "@/components/site/testimonials";
import { cn } from "@/lib/utils";

const contextLabel: Record<Project["context"], string> = { client: "Client work", own: "Personal", company: "Company work" };

/** "Show more" button that opens a card with everything about the project. */
export function ProjectDetails({ project: p, className }: { project: Project; className?: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [open]);

  const links = liveLinksOf(p);
  const reviews = (p.testimonials ?? []).filter((t) => t.approved && t.quote);
  const built = p.caseStudy?.built ?? [];

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-haspopup="dialog"
        className={cn(
          "group/sm inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-fg",
          className
        )}
      >
        <Plus className="h-4 w-4 transition-transform duration-300 group-hover/sm:rotate-90" aria-hidden />
        Show more<span className="sr-only">: {p.title}</span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[90] flex items-end justify-center bg-scrim/60 backdrop-blur-sm sm:items-center sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={`pd-${p.id}`}
                  className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-line bg-bg p-6 shadow-[0_40px_80px_-30px_rgb(var(--shadow)/0.6)] sm:rounded-3xl md:p-9"
                  initial={{ y: 40, opacity: 0, scale: 0.98 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 30, opacity: 0, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                    className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-line-strong transition hover:rotate-90 hover:border-fg"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>

                  <p className="eyebrow pr-12">
                    {p.year} &middot; {p.kind} &middot; {contextLabel[p.context]}
                  </p>
                  <h2 id={`pd-${p.id}`} className="display-l mt-3 pr-10">
                    {p.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{p.summary}</p>

                  {links.length > 0 && (
                    <section className="mt-7">
                      <h3 className="eyebrow">{links.length > 1 ? "Live sites" : "Live"}</h3>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {links.map((l) => (
                          <li key={l.url}>
                            <a
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group/l flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 transition-colors hover:border-accent"
                            >
                              <span>
                                <span className="block text-sm font-medium">{l.label}</span>
                                <span className="block text-[13px] text-accent">{l.host}</span>
                              </span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" aria-hidden />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <dl className="mt-7 grid gap-x-6 border-t border-line sm:grid-cols-2">
                    <div className="py-4">
                      <dt className="eyebrow">Role</dt>
                      <dd className="mt-1.5 text-[15px]">{p.role}</dd>
                    </div>
                    <div className="py-4">
                      <dt className="eyebrow">Stack</dt>
                      <dd className="mt-1.5 text-[15px]">{p.stack.join(" \u00b7 ")}</dd>
                    </div>
                  </dl>

                  {built.length > 0 && (
                    <section className="border-t border-line pt-5">
                      <h3 className="eyebrow">{p.caseStudy?.builtTitle ?? "What I built"}</h3>
                      <ul className="mt-3 space-y-2.5">
                        {built.slice(0, 5).map((b) => (
                          <li key={b} className="grid grid-cols-[1.25rem_1fr] text-[15px] leading-relaxed text-muted">
                            <span aria-hidden>&mdash;</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {reviews.length > 0 && (
                    <section className="mt-7 space-y-3">
                      {reviews.map((t) => (
                        <figure key={t.company + t.quote.slice(0, 10)} className="rounded-2xl bg-surface p-5">
                          <span className="inline-flex gap-0.5" role="img" aria-label={`Rated ${t.rating} out of 5`}>
                            {[1, 2, 3, 4, 5].map((i) => (
                              <Star key={i} aria-hidden className={cn("h-3.5 w-3.5", i <= t.rating ? "fill-accent text-accent" : "text-line-strong")} />
                            ))}
                          </span>
                          <blockquote className="mt-3 font-serif text-lg leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                          <figcaption className="mt-4 flex items-center gap-3 text-sm text-muted">
                            <ClientMark t={t} size="sm" />
                            {[t.author, t.company].filter(Boolean).join(", ")}
                          </figcaption>
                        </figure>
                      ))}
                    </section>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                    <Link
                      href={`/work/${p.id}`}
                      onClick={() => setOpen(false)}
                      className="group/cs inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent"
                    >
                      Read the full case study
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/cs:translate-x-1" aria-hidden />
                    </Link>
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-muted hover:text-fg">
                        Source code &#8599;
                      </a>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

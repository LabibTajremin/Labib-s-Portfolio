import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { moreProjects, otherProjects } from "@/data/projects";

export function MoreWork() {
  return (
    <section aria-labelledby="more-title" className="container-page pb-20 md:pb-28">
      <h2 id="more-title" className="eyebrow">
        More work
      </h2>
      <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {moreProjects.map((p) => (
          <li key={p.id} className="border-t border-line py-6">
            <Link href={`/work/${p.id}`} className="group block">
              <h3 className="display-s group-hover:text-accent">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.summary}</p>
              <p className="mt-3 text-sm font-medium text-accent">{p.stack.slice(0, 2).join(" \u00b7 ")}</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="eyebrow mt-16">Other work</h2>
      <ul className="mt-4">
        {otherProjects.map((p) => {
          const href = p.liveUrl ?? p.repoUrl;
          return (
            <li
              key={p.id}
              className="grid gap-1 border-t border-line py-4 text-[15px] md:grid-cols-[260px_minmax(0,1fr)_240px] md:items-baseline md:gap-8"
            >
              <span className="font-medium">
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-accent">
                    {p.title}
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden />
                  </a>
                ) : (
                  p.title
                )}
              </span>
              <span className="text-muted">{p.summary}</span>
              <span className="text-sm text-muted md:text-right">{p.stack.join(" \u00b7 ")}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

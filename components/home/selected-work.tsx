import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FadeUp } from "@/components/site/fade-up";
import { ButtonLink, Tag } from "@/components/site/button";
import { ProjectMedia } from "@/components/site/project-media";
import { contextLabel, featuredProjects, projects } from "@/lib/content";
import { cn } from "@/lib/utils";

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="container-page py-20 md:py-28">
      <FadeUp className="mb-6 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Featured work</p>
          <h2 id="work-title" className="display-l mt-3 max-w-[20ch]">
            Products I designed and built end to end.
          </h2>
        </div>
        <ButtonLink href="/work" variant="secondary" arrow>
          All {projects.length} projects
        </ButtonLink>
      </FadeUp>

      <ol>
        {featuredProjects.map((p, i) => (
          <li key={p.id} className="border-t border-line py-12 md:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <FadeUp variant={i % 2 ? "right" : "left"} className={cn("group lg:col-span-7", i % 2 === 1 && "lg:order-2")}>
                <ProjectMedia project={p} priority={i === 0} />
              </FadeUp>
              <FadeUp delay={0.12} className="lg:col-span-5">
                <p className="eyebrow">
                  <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> &mdash; {p.year} &middot; {p.kind} &middot;{" "}
                  {contextLabel[p.context]}
                </p>
                <h3 className="display-l mt-4">
                  <Link href={`/work/${p.id}`} className="draw-line transition-colors hover:text-accent">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{p.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={`/work/${p.id}`} className="group/l inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                    Read case study<span className="sr-only">: {p.title}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/l:translate-x-1" aria-hidden />
                  </Link>
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="group/l inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-fg">
                      Live demo
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" aria-hidden />
                    </a>
                  )}
                </div>
              </FadeUp>
            </div>
          </li>
        ))}
      </ol>

      <FadeUp className="border-t border-line pt-12 text-center">
        <p className="display-m">There&rsquo;s more where these came from.</p>
        <p className="mt-3 text-muted">
          {projects.length - featuredProjects.length} more projects: SaaS platforms, APIs, mobile apps, design systems and older experiments.
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/work" arrow>
            Show all projects
          </ButtonLink>
        </div>
      </FadeUp>
    </section>
  );
}

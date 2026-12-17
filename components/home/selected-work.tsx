import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeUp } from "@/components/site/fade-up";
import { Tag } from "@/components/site/button";
import { ProjectCover } from "@/components/site/project-media";
import { selectedProjects } from "@/data/projects";
import { cn } from "@/lib/utils";

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="container-page py-20 md:py-28">
      <div className="mb-10 md:mb-14">
        <p className="eyebrow">Selected work</p>
        <h2 id="work-title" className="display-l mt-3 max-w-[20ch]">
          Four products I designed and built end to end.
        </h2>
      </div>

      <ol>
        {selectedProjects.map((p, i) => (
          <li key={p.id} className="border-t border-line py-12 md:py-16">
            <FadeUp className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className={cn("lg:col-span-7", i % 2 === 1 && "lg:order-2")}>
                <ProjectCover project={p} priority={i === 0} />
              </div>
              <div className="lg:col-span-5">
                <p className="eyebrow">
                  {String(i + 1).padStart(2, "0")} &mdash; {p.year} &middot; {p.kind}
                </p>
                <h3 className="display-l mt-4">
                  <Link href={`/work/${p.id}`} className="hover:text-accent">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{p.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </ul>
                <Link
                  href={`/work/${p.id}`}
                  className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline hover:underline-offset-4"
                >
                  Read case study<span className="sr-only">: {p.title}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </FadeUp>
          </li>
        ))}
      </ol>
    </section>
  );
}

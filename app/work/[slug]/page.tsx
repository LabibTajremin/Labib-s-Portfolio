import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ButtonLink } from "@/components/site/button";
import { FadeUp } from "@/components/site/fade-up";
import { ProjectMedia } from "@/components/site/project-media";
import { Testimonials } from "@/components/site/testimonials";
import { liveLinksOf } from "@/lib/project-links";
import { contextLabel, getProject, nextProject, projects } from "@/lib/content";
import type { ArchitectureDiagram, Project } from "@/types";

type Params = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export function generateMetadata({ params }: Params): Metadata {
  const p = getProject(params.slug);
  if (!p) return {};
  const title = `${p.title} \u2014 case study`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/work/${p.id}` },
    openGraph: { title, description: p.summary, type: "article", url: `/work/${p.id}` },
    twitter: { card: "summary_large_image", title, description: p.summary }
  };
}

function Block({ label, title, children }: { label: string; title?: string; children?: React.ReactNode }) {
  return (
    <FadeUp as="section" className="grid gap-6 border-t border-line pt-8 lg:grid-cols-12 lg:gap-16">
      <h2 className="eyebrow lg:col-span-3">{label}</h2>
      <div className="max-w-[68ch] lg:col-span-9">
        {title && <p className="display-m">{title}</p>}
        <div className={title ? "mt-5" : undefined}>{children}</div>
      </div>
    </FadeUp>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-4">
      {items.map((b) => (
        <li key={b} className="grid grid-cols-[1.5rem_1fr] text-base leading-relaxed text-muted md:text-lg">
          <span aria-hidden>&mdash;</span>
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

function Diagram({ d }: { d: ArchitectureDiagram }) {
  const Box = ({ name, note }: { name: string; note: string }) => (
    <div className="rounded-lg border border-line bg-elevated px-4 py-3">
      <p className="text-sm font-medium">{name}</p>
      <p className="text-[13px] text-muted">{note}</p>
    </div>
  );
  return (
    <figure className="rounded-2xl bg-surface p-5 md:p-8">
      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className="space-y-2">{d.clients.map((c) => <Box key={c.name} {...c} />)}</div>
        <span className="text-center text-muted" aria-hidden>
          <span className="md:hidden">&darr;</span>
          <span className="hidden md:inline">&rarr;</span>
        </span>
        <Box {...d.core} />
        <span className="text-center text-muted" aria-hidden>
          <span className="md:hidden">&darr;</span>
          <span className="hidden md:inline">&rarr;</span>
        </span>
        <div className="space-y-2">{d.data.map((c) => <Box key={c.name} {...c} />)}</div>
      </div>
      <figcaption className="sr-only">
        {`Clients (${d.clients.map((c) => c.name).join(", ")}) call ${d.core.name}, which uses ${d.data.map((c) => c.name).join(", ")}.`}
      </figcaption>
    </figure>
  );
}

function MetaRow({ p }: { p: Project }) {
  const links = [
    ...liveLinksOf(p).map((l) => ({ label: p.liveLinks?.length ? `${l.label} \u00b7 ${l.host}` : l.label, href: l.url })),
    p.repoUrl && { label: "Source code", href: p.repoUrl }
  ].filter(Boolean) as { label: string; href: string }[];
  const items: [string, React.ReactNode][] = [
    ["Role", p.role],
    ["Stack", p.stack.join(" \u00b7 ")],
    ["Year", p.year],
    [
      "Links",
      links.length ? (
        <span className="flex flex-col gap-1">
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link-accent">
              {l.label} &#8599;
            </a>
          ))}
        </span>
      ) : (
        <span className="text-muted">{p.context === "company" ? "Built at a company \u2014 private" : "Private repository"}</span>
      )
    ]
  ];
  return (
    <dl className="mt-12 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k} className="border-t border-line py-4">
          <dt className="eyebrow">{k}</dt>
          <dd className="mt-2 text-[15px]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function CaseStudyPage({ params }: Params) {
  const p = getProject(params.slug);
  if (!p) notFound();
  const cs = p.caseStudy ?? {};
  const next = nextProject(p.id);

  return (
    <>
      <Header />
      <main id="main">
        <article>
          <header className="container-page pb-12 pt-12 md:pb-16 md:pt-20">
            <Link href="/work" className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden /> All projects
            </Link>
            <p className="eyebrow rise-in mt-10">
              {p.kind} &middot; {contextLabel[p.context]}
            </p>
            <h1 className="display-xl rise-in mt-3" style={{ "--d": "0.08s" } as React.CSSProperties}>
              {p.title}
            </h1>
            <p className="rise-in mt-6 max-w-[40ch] font-serif text-xl leading-snug text-muted md:text-2xl" style={{ "--d": "0.16s" } as React.CSSProperties}>
              {p.summary}
            </p>
            <MetaRow p={p} />
          </header>

          <div className="container-page">
            <FadeUp variant="scale" className="group">
              <ProjectMedia project={p} priority />
            </FadeUp>
          </div>

          <Testimonials items={p.testimonials} />

          <div className="container-page space-y-16 py-16 md:space-y-24 md:py-24">
            {cs.problem && (
              <Block label="The problem">
                <p className="text-lg leading-relaxed text-muted md:text-xl">{cs.problem}</p>
              </Block>
            )}
            {cs.built && (
              <Block label="What I built" title={cs.builtTitle}>
                <Bullets items={cs.built} />
              </Block>
            )}
            {cs.architecture && (
              <Block label="How it works" title="Architecture">
                <Diagram d={cs.architecture} />
              </Block>
            )}
            {cs.decisions && (
              <Block label="Key decisions">
                <Bullets items={cs.decisions} />
              </Block>
            )}
            {(cs.status || cs.statusTitle) && (
              <Block label="Status" title={cs.statusTitle}>
                {cs.status && <p className="text-base leading-relaxed text-muted md:text-lg">{cs.status}</p>}
              </Block>
            )}
          </div>
        </article>

        <nav aria-label="Next project" className="container-page pb-20 md:pb-28">
          <div className="flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
            <Link href={`/work/${next.id}`} className="group">
              <span className="eyebrow">Next project</span>
              <span className="display-l mt-2 flex items-center gap-3 transition-colors group-hover:text-accent">
                {next.title}
                <ArrowRight className="h-7 w-7 transition-transform duration-300 group-hover:translate-x-2" aria-hidden />
              </span>
            </Link>
            <ButtonLink href="/#contact" arrow>
              Get in touch
            </ButtonLink>
          </div>
        </nav>
      </main>
      <Footer />
    </>
  );
}

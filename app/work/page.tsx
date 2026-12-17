import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ProjectsBrowser } from "@/components/work/projects-browser";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "All projects",
  description: "Every project: client work, SaaS platforms, APIs, mobile apps and personal builds.",
  alternates: { canonical: "/work" }
};

export default function WorkIndexPage() {
  return (
    <>
      <Header />
      <main id="main" className="container-page pb-24 pt-14 md:pt-20">
        <p className="eyebrow rise-in">All work</p>
        <h1 className="display-xl rise-in mt-3 max-w-[16ch]" style={{ "--d": "0.08s" } as React.CSSProperties}>
          {projects.length} projects, from client platforms to weekend builds.
        </h1>
        <ProjectsBrowser projects={projects} />
      </main>
      <Footer />
    </>
  );
}

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { About } from "@/components/home/about";
import { Services } from "@/components/home/services";
import { Experience } from "@/components/home/experience";
import { Contact } from "@/components/home/contact";
import { ClientVoices, type Voice } from "@/components/home/client-voices";
import { shownTestimonials } from "@/components/site/testimonials";
import { projects, site } from "@/lib/content";
import { intervals } from "@/lib/settings";

export default function HomePage() {
  const voices: Voice[] = projects.flatMap((p) =>
    shownTestimonials(p.testimonials).map((t) => ({ ...t, projectId: p.id, projectTitle: p.title }))
  );
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <SelectedWork />
        <About />
        <Services />
        <Experience />
        <ClientVoices items={voices} interval={intervals(site).testimonials} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

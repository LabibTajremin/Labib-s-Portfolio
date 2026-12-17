import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { About } from "@/components/home/about";
import { Services } from "@/components/home/services";
import { Experience } from "@/components/home/experience";
import { Contact } from "@/components/home/contact";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <SelectedWork />
        <About />
        <Services />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ButtonLink } from "@/components/site/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="container-page flex min-h-[60vh] flex-col justify-center py-24 md:py-32">
        <p className="eyebrow">404</p>
        <h1 className="display-l mt-3 max-w-[18ch]">This page isn&rsquo;t here.</h1>
        <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted">The link may be old, or the page has moved. The work and the contact details are one click away.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" arrow>
            Back to home
          </ButtonLink>
          <ButtonLink href="/work" variant="secondary">
            All projects
          </ButtonLink>
        </div>
      </main>
      <Footer />
    </>
  );
}

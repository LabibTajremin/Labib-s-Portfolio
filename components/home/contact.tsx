import { ContactForm } from "@/components/home/contact-form";
import { SocialCards } from "@/components/site/socials";
import { profile, visibleSocials } from "@/lib/content";

export function Contact() {
  return <ContactForm profile={profile} socials={visibleSocials} cards={<SocialCards links={visibleSocials} />} />;
}

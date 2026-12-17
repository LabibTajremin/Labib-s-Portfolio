"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { FadeUp } from "@/components/site/fade-up";
import type { Profile, SocialLink } from "@/types";

const BUDGETS = ["Under $1k", "$1k \u2013 $5k", "$5k \u2013 $15k", "$15k+", "Not sure yet"];

const field =
  "mt-2 w-full rounded-lg border border-field bg-elevated px-3.5 py-3 text-[15px] text-fg placeholder:text-muted focus:border-accent focus:outline-none";

export function ContactForm({ profile, socials, cards }: { profile: Profile; socials: SocialLink[]; cards: React.ReactNode }) {
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const project = String(data.get("project") ?? "");
    const budget = String(data.get("budget") ?? "");
    const subject = encodeURIComponent(`Project enquiry from ${name}`);
    const body = encodeURIComponent(`${project}\n\nBudget: ${budget}\n\n\u2014 ${name} <${email}>`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line">
      <div className="container-page grid gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
        <FadeUp variant="left" className="lg:col-span-6">
          <h2 id="contact-title" className="display-xl max-w-[12ch]">
            Tell me what you&rsquo;re building.
          </h2>
          <p className="mt-6 text-lg text-muted">{profile.availability}. I usually reply within a day.</p>
          <div className="mt-8 flex flex-col gap-2 text-[15px]">
            <a href={`mailto:${profile.email}`} className="group inline-flex items-center gap-2 font-medium text-accent">
              <Mail className="h-4 w-4" aria-hidden />
              <span className="draw-line">{profile.email}</span>
            </a>
            {profile.phone && (
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="group inline-flex items-center gap-2 text-muted hover:text-fg">
                <Phone className="h-4 w-4" aria-hidden />
                <span className="draw-line">{profile.phone}</span>
              </a>
            )}
          </div>
          {socials.length > 0 && <div className="mt-10">{cards}</div>}
        </FadeUp>

        <FadeUp variant="right" delay={0.1} className="lg:col-span-6">
        <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-line bg-surface p-6 md:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Name
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required autoComplete="email" className={field} />
            </label>
          </div>
          <label className="block text-sm font-medium">
            What are you building?
            <textarea name="project" required rows={5} className={field} />
          </label>
          <label className="block text-sm font-medium">
            Budget range
            <select name="budget" defaultValue="" className={field}>
              <option value="" disabled>
                Choose one
              </option>
              {BUDGETS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition duration-300 hover:-translate-y-0.5 hover:bg-accent active:scale-[0.97]">
            Send message
          </button>
          <p role="status" className="text-sm text-muted">
            {sent ? `Your email app should open now. If it doesn\u2019t, write to ${profile.email}.` : ""}
          </p>
        </form>
        </FadeUp>
      </div>
    </section>
  );
}

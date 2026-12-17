"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { personalInfo } from "@/data/personalInfo";
import { visibleSocialLinks } from "@/data/socialLinks";

const BUDGETS = ["Under $1k", "$1k \u2013 $5k", "$5k \u2013 $15k", "$15k+", "Not sure yet"];

const field =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3.5 py-3 text-[15px] text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none";

export function Contact() {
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
    window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line">
      <div className="container-page grid gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <h2 id="contact-title" className="display-xl max-w-[12ch]">
            Tell me what you&rsquo;re building.
          </h2>
          <p className="mt-6 text-lg text-muted">{personalInfo.availability}. I usually reply within a day.</p>
          <ul className="mt-10 space-y-3">
            {visibleSocialLinks.map((l) => (
              <li key={l.name}>
                <a
                  href={l.url}
                  target={l.url.startsWith("http") ? "_blank" : undefined}
                  rel={l.url.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 text-[15px] font-medium hover:text-accent"
                >
                  <span className={l.name === "Email" ? "text-accent" : undefined}>
                    {l.name === "Email" ? l.username : l.name}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 lg:col-span-6">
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
          <button type="submit" className="rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg hover:bg-fg/85">
            Send message
          </button>
          <p role="status" className="text-sm text-muted">
            {sent ? `Your email app should open now. If it doesn\u2019t, write to ${personalInfo.email}.` : ""}
          </p>
        </form>
      </div>
    </section>
  );
}

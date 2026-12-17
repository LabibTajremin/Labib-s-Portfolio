import type { ProcessStep, Service } from "@/types";

export const services: Service[] = [
  {
    id: "saas",
    title: "Multi-tenant SaaS",
    description:
      "One codebase, many customers. Each customer\u2019s data is kept apart in the database, not just in the code."
    // TODO(Labib): startingPrice: "From $…"
  },
  {
    id: "marketplace",
    title: "Marketplace and delivery apps",
    description:
      "Customer, provider and admin apps on one API, with nearby search and a clear job flow."
    // TODO(Labib): startingPrice
  },
  {
    id: "ecommerce",
    title: "E-commerce stores",
    description:
      "Fast mobile-first shops with local payments, couriers and an admin your staff can use on a phone."
    // TODO(Labib): startingPrice
  },
  {
    id: "ai",
    title: "AI chatbots and automation",
    description:
      "Assistants that answer from your own documents, and small tools that remove repetitive work."
    // TODO(Labib): startingPrice
  }
];

export const process: ProcessStep[] = [
  { title: "Scope in plain language", description: "We agree on what \u201cdone\u201d means before any code is written." },
  { title: "Build in small steps you can test", description: "You get a working preview early and often, not one big reveal." },
  { title: "Tests and a handover note", description: "Automated tests, plus a written guide for running and changing it." },
  { title: "Support after launch", description: "I stay around to fix issues and build the next part." }
];

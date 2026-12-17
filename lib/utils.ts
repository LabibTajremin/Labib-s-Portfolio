import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const siteConfig = {
  name: "Labib Tajremin",
  title: "Labib Tajremin \u2014 Software engineer for SaaS and marketplace apps",
  description:
    "Software engineer in Dhaka. I build multi-tenant SaaS products, marketplace apps and .NET backends that keep each customer\u2019s data safe and separate.",
  url: "https://labib-portfolio.vercel.app",
  keywords: [
    "Labib Tajremin",
    "Software Engineer",
    ".NET Developer",
    "Multi-tenant SaaS",
    "Marketplace app developer",
    "Flutter",
    "Next.js",
    "Dhaka",
    "Bangladesh",
    "Freelance"
  ]
};

import type { SocialLink } from "@/types";

export const socialLinks: SocialLink[] = [
  { name: "Email", url: "mailto:ltajremin@gmail.com", username: "ltajremin@gmail.com" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/labib-tajremin", username: "labib-tajremin" },
  { name: "GitHub", url: "https://github.com/LabibTajremin", username: "LabibTajremin" },
  // TODO(Labib): paste your Upwork profile URL. Hidden on the site while empty.
  { name: "Upwork", url: "", username: "" },
  // TODO(Labib): paste your Fiverr profile URL. Hidden on the site while empty.
  { name: "Fiverr", url: "", username: "" }
];

export const visibleSocialLinks = socialLinks.filter((l) => l.url);

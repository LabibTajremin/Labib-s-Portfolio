import type { ExperienceItem } from "@/types";

export const experience: ExperienceItem[] = [
  {
    id: "vivasoft",
    role: "Software Engineer L-II",
    company: "VivaSoft Ltd",
    period: "2023 \u2014 now",
    summary: "Multi-tenant, multi-database SaaS in .NET and Azure, with scheduled and on-demand data sync.",
    stack: [".NET (C#)", "React", "Azure Functions", "Azure DevOps", "SQL Server"]
  },
  {
    id: "relisource",
    role: "Software Engineer",
    company: "ReliSource",
    period: "2021 \u2014 2023",
    summary: "Enterprise apps in OutSystems and ASP.NET: lease origination, document sharing, clinical trials.",
    stack: ["OutSystems", "ASP.NET Core", "Angular", "SQL Server"]
  },
  {
    id: "adipster",
    role: "Software Engineer",
    company: "Adipster Tech",
    period: "2020 \u2014 2021",
    summary: ".NET web applications and database work.",
    stack: [".NET", "C#", "SQL Server"]
  }
];

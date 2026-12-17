import type { Project } from "@/types";

// Order is intentional: Selected work first (best client-facing products),
// then More work, then the small "Other work" list. Each Selected/More project
// gets a case study page at /work/<id>. Real screenshots, when allowed, go in
// /public/projects/<id>/ — until then the site shows an illustrative preview
// with a note that it is not an actual screenshot.
export const projects: Project[] = [
  // ---------------------------------------------------------------- Selected
  {
    id: "pao",
    title: "PAO",
    summary:
      "Home-services marketplace for Bangladesh. One .NET 10 API, three Flutter apps (customer, provider, admin), PostGIS nearby search.",
    kind: "Marketplace",
    year: "2026",
    role: "Sole engineer \u2014 API, apps, infrastructure",
    stack: [".NET 10", "Flutter", "PostgreSQL + PostGIS", "Redis"],
    tier: "selected",
    context: "client",
        repoUrl: "https://github.com/LabibTajremin/PAO",
    screenshots: [
      { src: "/projects/pao/admin-dashboard.png", alt: "PAO Admin dashboard: pending verifications, open complaints, bookings per day and providers by level", width: 1280, height: 800, device: "browser" },
      { src: "/projects/pao/customer-home.png", alt: "PAO customer app home: saved address, service search, an active fan-repair booking and service categories", width: 393, height: 852, device: "phone" },
      { src: "/projects/pao/customer-booking.png", alt: "PAO booking details: provider, address, timeline and a cash-on-delivery bill", width: 393, height: 852, device: "phone" },
      { src: "/projects/pao/partner-job.png", alt: "PAO Partner job details: items, items added during the job, total and timeline", width: 393, height: 852, device: "phone" },
      { src: "/projects/pao/partner-home-bangla-dark.png", alt: "PAO Partner home in Bangla, dark mode: online toggle, today\u2019s earnings and the ongoing job", width: 393, height: 852, device: "phone" }
    ],
    screenshotNote:
      "Real screens from the apps\u2019 automated UI tests. Names, amounts and counts are sample test data.",
    caseStudy: {
      problem:
        "Booking an electrician, plumber or AC technician in Dhaka still runs on phone numbers and word of mouth. Prices are agreed at the door, there is no record of who came, and good providers have no steady way to find work nearby. PAO sets fixed, platform-set prices, verifies every provider, and only shows customers the providers close to them. The provider starts the job with the customer\u2019s 4-digit code and is paid in cash.",
      builtTitle: "One API, three apps.",
      built: [
        "A .NET 10 (C#) modular monolith with twelve modules \u2014 identity, customer, provider, verification, catalog, booking, rating, notification, media, admin, audit and billing. Each owns one Postgres schema and talks to the others only through a shared service and outbox events.",
        "PAO for customers and PAO Partner for providers, both in Flutter for Android and iOS, and PAO Admin for operations staff in Flutter Web.",
        "An OpenAPI 3.1 contract that drives request validation, per-endpoint permissions and the generated Dart client used by all three apps.",
        "Every main screen in English and Bangla, light and dark. Screen-tour tests render all four looks and fail on any overflow or clipped text.",
        "Provider verification in levels (registered, verified, PAO Verified Pro), with a review queue, complaints and an audit log in the admin console.",
        "A single ./pao command for setup, the local stack, seeding and the full CI gate: lint, generated-code drift, unit, integration and end-to-end tests, 100% coverage and a security scan."
      ],
      architecture: {
        clients: [
          { name: "PAO", note: "Customer app \u00b7 Flutter" },
          { name: "PAO Partner", note: "Provider app \u00b7 Flutter" },
          { name: "PAO Admin", note: "Operations \u00b7 Flutter Web" }
        ],
        core: { name: ".NET 10 API + worker", note: "12 modules \u00b7 outbox events" },
        data: [
          { name: "PostgreSQL 16", note: "PostGIS \u00b7 one schema per module" },
          { name: "Redis 7", note: "Sessions, locks, presence" },
          { name: "S3 storage", note: "Private, signed URLs" }
        ]
      },
      decisions: [
        "Modular monolith first. Any module can later become its own service without changing its callers: the seams (shared services, per-module outbox, one schema each) already exist.",
        "No cross-schema joins and no transaction across modules. Bookings copy price, service and provider snapshots instead of reading live data.",
        "Every third party \u2014 SMS, push, maps, storage \u2014 sits behind a port with a local fake. Production refuses to start with the fakes switched on.",
        "A small, cash-only launch: five services, Dhaka only, a 5 km radius and free cancellation until the start code."
      ],
      statusTitle: "MVP built; preparing a closed test with real providers.",
      status:
        "Nearby search is load-tested at 50 requests per second with p95 under 300 ms. Before launch: store accounts, an SMS gateway, push credentials and legal review of the terms and privacy text."
    }
  },
  {
    id: "root-logic-commerce",
    title: "Root Logic Commerce",
    summary:
      "Online shop platform for small businesses. Many shops from one codebase, mobile-first admin in English and Bangla, local payments and couriers.",
    kind: "E-commerce platform",
    year: "2026",
    role: "Full-stack engineer",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "Playwright"],
    tier: "selected",
    context: "client",
    previewUrl: "shop.rootlogic.example",
    repoUrl: "https://github.com/LabibTajremin/Root-Logic-Commerce",
    caseStudy: {
      problem:
        "Small shops in Bangladesh sell mostly through Facebook pages and phone calls. They need a real store with cash on delivery, local payment methods and courier booking, and an admin they can run from a phone \u2014 in Bangla.",
      builtTitle: "One codebase, one store per domain.",
      built: [
        "A storefront with 5 themes, a home-page builder, typo-tolerant search, variants, reviews, combos, flash sales, landing pages and an installable app (PWA).",
        "Checkout with district-based delivery zones, coupons, gift cards and reward points; online payment through bKash, Nagad and SSLCommerz, in full or as an advance with the rest on delivery.",
        "A mobile-first admin in English and Bangla: orders, returns, counter sales, couriers (Steadfast, Pathao, RedX) with tracking sync, stock, suppliers, expenses, reports and staff.",
        "An optional AI shop assistant that answers and takes orders in chat. Every change it suggests is shown for a yes before it happens."
      ],
      // TODO(Labib): key decisions and current status (which shops are live?).
      statusTitle: "Built test-first.",
      status:
        "100% merged test coverage across unit, integration, browser and server tests; zero console errors and zero axe violations in end-to-end tests; Lighthouse 95+ on mobile."
    }
  },
  {
    id: "maapkathi",
    title: "Maapkathi",
    summary:
      "Portfolio platform for architecture and interior studios. Studios edit projects, theme and SEO themselves. SaaS or self-hosted licence.",
    kind: "White-label SaaS",
    year: "2026",
    role: "Full-stack engineer",
    stack: ["Next.js 15", "Drizzle", "PostgreSQL", "Auth.js"],
    tier: "selected",
    context: "client",
    previewUrl: "maapkathi.vercel.app",
    repoUrl: "https://github.com/LabibTajremin/Root_logic_Arciteture_studio_profile",
    liveUrl: "https://maapkathi.vercel.app",
    caseStudy: {
      problem:
        "Design studios want a site that shows their projects beautifully, but they also want to change it themselves without calling a developer \u2014 and some want to own the copy outright on their own hosting.",
      builtTitle: "One codebase, two ways to sell it.",
      built: [
        "SaaS mode: many studios, each on a subdomain or custom domain. Self-hosted mode: a single-studio copy on the client\u2019s own hosting, with an offline-tolerant Ed25519 licence key.",
        "An admin panel for projects, media, branding, theme, motion, SEO, contact details and navigation, with an approvals queue and audit log.",
        "Six pluggable storage adapters (S3, R2, Supabase, Google Drive, Bunny, local) behind one contract test suite.",
        "Clean architecture with an enforced layer rule; 88 unit, 18 integration and 8 end-to-end tests green in CI."
      ]
      // TODO(Labib): key decisions and status.
    }
  },
  {
    id: "academic-lab-platform",
    title: "Research Lab Platform",
    summary:
      "Multi-tenant websites for university labs, data isolated with Postgres row-level security.",
    kind: "Multi-tenant SaaS",
    year: "2026",
    role: "Full-stack engineer",
    stack: ["Next.js", "TypeScript", "PostgreSQL RLS", "Auth.js", "S3"],
    tier: "selected",
    context: "own",
    previewUrl: "lab-platform-chi.vercel.app",
    repoUrl: "https://github.com/LabibTajremin/Multi_Tenant_Lab_Platform",
    liveUrl: "https://lab-platform-chi.vercel.app",
    caseStudy: {
      problem:
        "Research labs need a professional site \u2014 research, people, publications, news, funding, gallery \u2014 that non-technical members can keep up to date, without each lab paying for its own custom build.",
      builtTitle: "One codebase, one deployment per lab, one shared database.",
      built: [
        "Every lab runs its own deployment of the same Next.js codebase; every row in the shared Postgres database is scoped by tenant.",
        "Tenant resolved from the deployment\u2019s TENANT_ID, with Postgres row-level security as a second line of defence.",
        "Clean architecture: the domain layer has zero framework imports; every route calls a use case, never the database directly.",
        "A simple admin panel with Admin and Editor roles and a review workflow."
      ]
      // TODO(Labib): key decisions and status.
    }
  },

  // -------------------------------------------------------------------- More
  {
    id: "decentralized-delivery",
    title: "Decentralized Delivery",
    summary:
      "Food, grocery and pharmacy delivery with radius-scoped discovery. Go API with 14 modules, three Flutter apps.",
    kind: "Delivery marketplace",
    year: "2026",
    role: "Full-stack engineer",
    stack: ["Go", "Flutter", "PostgreSQL + PostGIS", "Redis"],
    tier: "more",
    context: "own",
    previewUrl: "rider.delivery.example",
    repoUrl: "https://github.com/LabibTajremin/Decentralized_delivary",
    caseStudy: {
      problem:
        "Customers should only see shops that can actually deliver to them. Here \u201cdecentralized\u201d means radius-scoped discovery: you see merchants inside a radius of your address, can widen it for a higher delivery fee, and the widening stops at your division boundary.",
      builtTitle: "Four roles, one Go API.",
      built: [
        "A Go API with 14 modules, each split into domain, application, infrastructure and transport layers.",
        "Customer, merchant and rider apps in Flutter from one shared package, with no business rules on the client.",
        "Offline support: every read is cached and served stale with a banner; only the rider\u2019s job screen queues writes, so \u201ccollected\u201d and \u201cdelivered\u201d arrive in order.",
        "SMS and payment gateways behind ports whose stand-ins refuse to start in production."
      ],
      statusTitle: "Gated by tests and size budgets.",
      status:
        "100% backend coverage, 100% coverage on all four Dart packages, and three release APKs held under a 20 MB ceiling."
    }
  },
  {
    id: "ecommerce-saas",
    title: "Multi-tenant E-commerce SaaS",
    summary:
      "Many independent storefronts from one deployment, each on its own subdomain, isolated with Postgres row-level security.",
    kind: "Multi-tenant SaaS",
    year: "2026",
    role: "Full-stack engineer",
    stack: ["FastAPI", "Next.js", "PostgreSQL RLS", "Redis", "Stripe"],
    tier: "more",
    context: "own",
    previewUrl: "shop-alpha.myshop.example",
    repoUrl: "https://github.com/LabibTajremin/E_Commerce",
    caseStudy: {
      problem:
        "Running many shops from one deployment is cheap, but only if one shop can never see another shop\u2019s customers or orders.",
      builtTitle: "Isolation in the database, not just the code.",
      built: [
        "A FastAPI backend in clean architecture, plus two Next.js apps: an admin dashboard for shop owners and one storefront for every tenant.",
        "Tenant onboarding, theme and branding, a product catalog with full-text search, a public storefront API, cart, checkout and Stripe payments.",
        "Plan-tier limits and a superadmin console. Custom domains were scoped as a stretch goal and left out on purpose."
      ]
      // TODO(Labib): key decisions and status.
    }
  },
  {
    id: "hr-solution",
    title: "HR Solution Platform",
    summary:
      "Leave, attendance, employees, salary and tax for several client companies, each with its data kept apart. Built at a company.",
    kind: "Enterprise SaaS",
    year: "2023",
    role: "Developer",
    stack: [".NET 7", "React", "C#"],
    tier: "more",
    context: "company",
    previewUrl: "hr.example.com",
    caseStudy: {
      problem:
        "One HR system had to serve several client companies with their own users, while keeping each company\u2019s employee and salary data separate.",
      builtTitle: "Multi-client HR in .NET and React.",
      built: [
        "Leave management, attendance tracking, employee records, salary administration and tax management.",
        "Data isolation per client company, with role-based access for admins and employees."
      ]
      // Company work: no repository link. TODO(Labib): status, if you can share it.
    }
  },
  {
    id: "ai-automation",
    title: "AI automation tools",
    summary:
      "FAQ chatbot, invoice extractor, review summariser and transcript-to-follow-up \u2014 small tools that remove repetitive work.",
    kind: "AI tools",
    year: "2026",
    role: "Developer",
    stack: ["Node.js", "Gemini API"],
    tier: "more",
    context: "own",
    previewUrl: "localhost:3000/faq",
    repoUrl: "https://github.com/LabibTajremin/AI_Automation",
    caseStudy: {
      problem:
        "Small businesses lose hours to the same tasks: answering the same customer questions, typing invoices into a spreadsheet, reading reviews, writing follow-up emails after calls.",
      builtTitle: "Four focused tools.",
      built: [
        "FAQ chatbot: paste a business\u2019s FAQ once, and it answers only from that text \u2014 and says so when it doesn\u2019t know.",
        "Invoice extractor: raw invoice text in, structured JSON out (vendor, line items, totals, dates).",
        "Review summariser: a batch of reviews in, sentiment breakdown, top praise and complaints, and suggested actions out.",
        "Transcript to follow-up: a call transcript in, a drafted follow-up email with summary and next steps out."
      ],
      statusTitle: "Demoed live, not deployed publicly.",
      status:
        "Each tool\u2019s server holds an API key, so the tools are shown on a call or a screen recording rather than left open on the internet."
    }
  },

  // ------------------------------------------------------------------- Other
  {
    id: "momentum-productivity",
    title: "Momentum",
    summary: "Habit tracker and productivity dashboard.",
    kind: "Web app",
    year: "2026",
    role: "Full-stack",
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    tier: "other",
    context: "own",
    liveUrl: "https://productive-calender.vercel.app/dashboard"
  },
  {
    id: "khoroch-expense-tracker",
    title: "Khoroch",
    summary: "Expense tracker that understands Bangla and English sentences.",
    kind: "PWA",
    year: "2026",
    role: "Full-stack",
    stack: ["Next.js", "Supabase"],
    tier: "other",
    context: "own"
  },
  {
    id: "study-abroad-hub",
    title: "Study Abroad Hub",
    summary: "Compare universities for studying abroad.",
    kind: "Website",
    year: "2024",
    role: "Frontend",
    stack: ["TypeScript", "SCSS"],
    tier: "other",
    context: "own",
    repoUrl: "https://github.com/LabibTajremin/Study-Abroad-University-Hub",
    liveUrl: "https://labibtajremin.github.io/Study-Abroad-University-Hub/"
  },
  {
    id: "structural-design",
    title: "Civil measurement calculator",
    summary: "Structural measurement calculations with Excel export.",
    kind: "Web app",
    year: "2022",
    role: "Full-stack",
    stack: ["Java Spring", "JavaScript"],
    tier: "other",
    context: "own",
    repoUrl: "https://github.com/raseldc/civil/tree/dev"
  },
  {
    id: "intelligent-chessboard",
    title: "Intelligent Chess Board",
    summary: "Arduino chess board that detects moves and lights up a reply.",
    kind: "Hardware",
    year: "2019",
    role: "Hardware and software",
    stack: ["Arduino", "C++"],
    tier: "other",
    context: "own",
    repoUrl: "https://github.com/LabibTajremin/Intelligent_chessboard",
    liveUrl: "https://www.youtube.com/watch?v=XdiYR49XbgI"
  },
  {
    id: "data-sync",
    title: "Multi-tenant data sync",
    summary: "Per-tenant databases kept in sync with third-party sources. Built at VivaSoft.",
    kind: "Company work",
    year: "2024",
    role: "Developer, system design",
    stack: [".NET", "SQL Server", "Angular"],
    tier: "other",
    context: "company"
  },
  {
    id: "document-portal",
    title: "Document sharing portal",
    summary: "Role-based document sharing across client entities, with Okta. Built at a company.",
    kind: "Company work",
    year: "2023",
    role: "Developer",
    stack: ["ASP.NET Core", "Angular", "Okta"],
    tier: "other",
    context: "company"
  },
  {
    id: "lease-management",
    title: "Lease management",
    summary: "Lease origination, from application to pricing, in OutSystems. Built at ReliSource.",
    kind: "Company work",
    year: "2022",
    role: "Developer",
    stack: ["OutSystems", "SQL Server"],
    tier: "other",
    context: "company"
  }
];

export const selectedProjects = projects.filter((p) => p.tier === "selected");
export const moreProjects = projects.filter((p) => p.tier === "more");
export const otherProjects = projects.filter((p) => p.tier === "other");
/** Projects that get a /work/<id> case study page. */
export const caseStudyProjects = projects.filter((p) => p.tier !== "other");

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

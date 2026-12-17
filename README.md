# Labib Tajremin — Portfolio

Personal site of Labib Tajremin, software engineer (multi-tenant SaaS, marketplace apps, .NET).
Live: https://labib-portfolio.vercel.app

Next.js 14 (App Router), TypeScript, Tailwind CSS. Quiet, editorial design: warm off-white,
near-black, one deep-teal accent; Newsreader for headings, Inter for text; light and dark themes.

## Where things live

| Path | What |
|---|---|
| `content/site.json` | Profile, socials, skills (category → groups → items), services, process, experience, education. Projects also hold testimonials, live links and video slides. Edited from `/admin`. |
| `content/projects.json` | Projects, in display order. `featured: true` puts one on Home (3–4 is ideal); every project is on `/work`. |
| `app/work/page.tsx` | All projects, with filters. `app/work/[slug]/` is each project's page and OG image. |
| `app/admin/`, `components/admin/` | The admin panel. `app/api/admin/*` saves through `lib/admin/storage.ts`. |
| `components/home/` | Home page sections. |
| `components/site/` | Header, footer, buttons, reveals, socials, coverflow `gallery.tsx`, project media. |
| `components/project-previews.tsx` | Illustrative previews for client work whose real screens can't be shown. |
| `public/projects/<slug>/` | Screenshots (uploaded from the admin panel, or added by hand + listed in `screenshots`). |

Every illustrative preview carries a caption saying it is not an actual screenshot.

## Develop

```bash
npm install
npm run dev
npm run lint && npx tsc --noEmit && npm run build
```

## Admin panel (`/admin`)

Edit everything on the site, add projects, choose which ones are featured, upload
gallery images, profile photo and social profile pictures, and turn social links on/off.

**How saving works:** "Save & publish" makes one commit to this repo (the JSON files plus
any new images, and removes images you deleted). Vercel sees the commit and redeploys, so
changes are live in about 1–2 minutes. Images are resized and compressed in the browser first.

**Setup (Vercel → Project → Settings → Environment Variables, Production):**

| Variable | Value |
|---|---|
| `ADMIN_USERNAME` | Login username (case-insensitive). |
| `ADMIN_PASSWORD` | Login password. Without it the admin panel is disabled. |
| `SESSION_SECRET` | Any long random string (signs the login cookie). |
| `GITHUB_TOKEN` | Fine-grained token: this repository only, **Contents: Read and write**. |
| `GITHUB_BRANCH` | Optional, default `main`. |
| `GITHUB_REPO` | Optional, default `LabibTajremin/Labib-s-Portfolio`. |

Redeploy once after adding them. Sign in at `/admin/login`. Locally, `ADMIN_USERNAME=… ADMIN_PASSWORD=… npm run dev` without a
`GITHUB_TOKEN` saves straight to the files on disk.

## Open TODOs

- Upwork, Fiverr and Facebook URLs, and profile pictures for the social cards (admin → Social links).
- Starting prices (admin → Services; shows "Price on request" until filled in).
- Key decisions and status for the case studies other than PAO.

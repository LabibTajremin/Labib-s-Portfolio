# Labib Tajremin — Portfolio

Personal site of Labib Tajremin, software engineer (multi-tenant SaaS, marketplace apps, .NET).
Live: https://labib-portfolio.vercel.app

Next.js 14 (App Router), TypeScript, Tailwind CSS. Quiet, editorial design: warm off-white,
near-black, one deep-teal accent; Newsreader for headings, Inter for text; light and dark themes.

## Where things live

| Path | What |
|---|---|
| `data/` | All content — the single source of truth. Components only render it. |
| `data/projects.ts` | Projects. `tier`: `selected` (big rows + case study), `more` (cards + case study), `other` (small list). |
| `app/work/[slug]/` | Case study page and its Open Graph image, one per Selected/More project. |
| `components/home/` | Home page sections. |
| `components/site/` | Header, footer, buttons, fade-up, project media (screenshots or illustrative preview). |
| `components/project-previews.tsx` | Illustrative previews for client work whose real screens can't be shown. |
| `public/projects/<slug>/` | Real screenshots, when they can be shown. Add them to the project's `screenshots` in `data/projects.ts`. |

Every illustrative preview carries a caption saying it is not an actual screenshot.

## Develop

```bash
npm install
npm run dev
npm run lint && npx tsc --noEmit && npm run build
```

## Open TODOs (search the code for `TODO(Labib)`)

- Upwork and Fiverr URLs in `data/socialLinks.ts` (hidden until filled in).
- Starting prices in `data/services.ts` (shows "Price on request" until filled in).
- Key decisions and status for the case studies other than PAO.

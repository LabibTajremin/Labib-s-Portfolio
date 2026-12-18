# Working with Labib on this repo

## How to behave
Labib asked (2026-07-23) that I be proactive and opinionated, not just a literal
task-executor: point out better approaches when I see one, flag tradeoffs he
didn't ask about but should know, and push back or ask before doing something
that's likely wrong — rather than silently complying with an instruction that
looks off. Default to giving a recommendation, not an exhaustive options list.

This file is the durable memory Claude Code actually reloads at the start of
every session in *this* repo, so this preference will carry forward here
automatically. It does not carry over to other repos/sessions on its own —
if he wants the same behavior elsewhere, it needs to be noted there too (or
he can just remind me).

## Environment constraint (important)
This sandbox's network egress is allowlisted (npm/pip/github API/anthropic.com
etc.) and blocks arbitrary outbound HTTPS — live demo URLs (Vercel apps,
GitHub Pages, etc.) return a 403 at the proxy and are NOT reachable from here,
regardless of credentials. When "real" screenshots of a live deployed project
are needed (e.g. to make a preview animation match the actual UI), the
practical path is: ask Labib to paste/attach screenshots directly in chat,
then rebuild the component from those images. Don't re-attempt raw network
fetches to prove this — it's a policy block, not a flaky failure.

## Project facts worth remembering
- Live portfolio: https://labib-portfolio.vercel.app/
- Deploy path: push to the feature branch; Vercel's GitHub integration
  auto-builds a preview. No Vercel CLI/account link is set up in this repo
  (attempts to connect the Vercel MCP tool were declined) — don't re-prompt
  for that unless Labib brings it up again.
- Dec 2026 redesign: quiet editorial look (#F6F4EF / #141413 / teal #0E5E5E,
  Newsreader + Inter). No gradients, glows, glassmorphism, emoji, skill
  levels or unprovable numbers. Case studies live at /work/<slug>.
- `components/project-previews.tsx` holds illustrative "screenshot-style"
  previews. Labib can't share real client dashboards (security), so these
  stay, and every one is captioned "Illustrative preview, not an actual
  screenshot" (`components/site/project-media.tsx`). Real screenshots go in
  `public/projects/<slug>/` + the project's `screenshots` field — PAO's come
  from its repo's docs/screenshots (UI-test fixtures, sample data).
- Figma: the design file is a generic "John Doe" portfolio on purpose — Labib
  doesn't want his details in Figma. Put real details only in code.
- Content lives in `content/site.json` + `content/projects.json` (not `data/`),
  edited by Labib through `/admin`, which commits to `main` via the GitHub API
  (env: ADMIN_USERNAME, ADMIN_PASSWORD, SESSION_SECRET, GITHUB_TOKEN — never
  commit the credentials; the repo is public). Expect commits to `main`
  titled "Update site content from the admin panel" — pull before editing content.
- `featured: true` = shown on Home (Labib picks 3–4 in admin); all projects
  are on `/work`. GitHub auto-import of repos was deferred by Labib — later.
- `content/projects.json` order is intentional: client-appeal first (live demo,
  high polish SaaS work), then production systems by complexity, then
  archived/older projects last. Keep new entries consistent with that.
- Phase C (Dec 2026): hero marquee replaced by a categorized `skills` band
  (site.json `skills`: category → groups → items, names only, no versions).
  Maapkathi + Bhumimatra are one project, `studio-profile` (old /work/maapkathi
  redirects). Projects can have `testimonials` (rating 1–5, `approved` toggle),
  `liveLinks` (several live sites) and video slides (`kind: "video"`, mp4/webm
  ≤3 MB, slide advances when the clip ends). Testimonial wording was drafted
  for Labib at his request — he should confirm it with each client.
- Avatar: Labib makes an illustrated avatar himself in Gemini (prompt in
  avatar-prompt.md, untracked) and uploads it as the profile photo. He did
  not want a hand-drawn SVG avatar — don't rebuild one.

- Experience/education logos (Dec 2026): shown small, in colour, right after
  the name's last word on row hover (always faint on touch; light tile in dark
  mode) — `components/home/experience.tsx`. Admin logo uploads go through
  `prepareLogo` (`lib/logo-cutout.ts`): edge-connected background removed,
  cropped to the mark, saved as transparent WebP. Don't go back to the big
  grayscale watermark behind the row.
- Testimonials can have a `logo` (same `prepareLogo` cut-out), shown via
  `ClientMark` (`components/site/testimonials.tsx`) on the project page, the
  Home carousel and the project details panel; letter circle is the fallback.
  Reviews are added/edited ONLY on admin's "Testimonials" tab (Project
  picker per review, project chosen next to Add); the Projects tab just shows
  a count + link. Data still lives in each project's `testimonials`, so a
  review shows on the details of the project it's assigned to.

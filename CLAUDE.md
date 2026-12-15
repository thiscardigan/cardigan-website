# Cardigan Portfolio Site

Static portfolio site for design studio Cardigan. Plain HTML + CSS + vanilla JS, content from Sanity, hosted on GitHub Pages.

## Structure

- `web/` — the site. `index.html` (work page), `project.html` (`?slug=`), `about.html` and `contact.html` (hand-written, not in the CMS), `style.css`, `assets/js/`.
- `web/build.mjs` — pre-renders work + project pages from Sanity into `web/dist/`. Deployed URLs: `/` (work page from the hero), `/work/` (same page, opens at the grid; nav Work link), `/work/<slug>` (project).
- `cardigan-cms/` — Sanity Studio and schemas (`schemaTypes/`).

## Commands

```bash
cd web && npx serve .                      # local preview, http://localhost:3000
cd web && npm run build && npm run preview # production build preview
cd cardigan-cms && npm run dev             # local Studio, http://localhost:3333
cd cardigan-cms && npx sanity deploy       # hosted Studio (only after schema/code changes)
```

Hosted Studio: https://cardigan-studio.sanity.studio. Invite editors at sanity.io/manage → project → Members.

## Deploy

`.github/workflows/deploy.yml` builds `web/` and deploys to GitHub Pages on push to `main`, manual run, or a Sanity publish webhook (`repository_dispatch` type `sanity-publish`). The webhook's GitHub token never goes in the repo.

## Conventions

- Header and footer are duplicated in every HTML page; change them together.
- Layout: max 1600px content, 60px side padding (30px mobile), 12-column grid, 18px gap. Mobile breakpoint 600px (in `style.css`, `transition.js`, `media.js`).
- Font: Saans only. Keep it simple; short comments on functions and non-obvious CSS.
- No secrets or large videos in git.

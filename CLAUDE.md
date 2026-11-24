# Cardigan Portfolio Site

Portfolio site for design studio Cardigan. Content will be managed in Sanity; the site will be a static site hosted on GitHub Pages.

The content model in `cardigan-cms/` is built. The website in `web/` is plain HTML + vanilla JS. A small build script (`web/build.mjs`) pre-renders the work page and every project page from Sanity into `web/dist/`, which a GitHub Action deploys to GitHub Pages. Publishing in the Studio triggers that Action through a Sanity webhook.

## Current repo structure

```
cardigan/
├── cardigan-cms/            # Sanity Studio
├── web/                     # static site
│   ├── index.html           # work page: hero scroll transition + CMS grid
│   ├── project.html         # project page, chosen by ?slug=<project slug>
│   ├── about.html           # empty for now
│   ├── contact.html         # empty for now
│   ├── style.css
│   ├── serve.json           # local preview config (keeps ?slug= on .html URLs)
│   ├── build.mjs            # pre-renders the site into dist/ (npm run build)
│   ├── package.json         # "type": "module" + build/preview scripts; no dependencies
│   ├── dist/                # build output (gitignored)
│   └── assets/
│       ├── js/
│       │   ├── transition.js  # header scroll transition, mobile menu, hero button
│       │   ├── sanity.js      # GROQ query helper + shared projections
│       │   ├── media.js       # image/video/portable-text rendering (mobile alternatives)
│       │   ├── views.js       # queries + page rendering, shared by browser and build (no window/document)
│       │   ├── work.js        # browser: fills the work grid (skipped when pre-rendered)
│       │   └── project.js     # browser: fills a project page (skipped when pre-rendered)
│       └── fonts, svgs
├── .gitignore
└── CLAUDE.md
```

- Keep the HTML pages, `style.css`, and `assets/` side by side so relative paths keep working.
- Header and footer markup is duplicated in each HTML page; change all four together.
- **Local preview (no build):** `cd web && npx serve .` (http://localhost:3000). Pages fetch content in the browser; project pages are `project.html?slug=<slug>`. This needs the origin in Sanity's CORS list (`http://localhost:3000` is added; add others with `cd cardigan-cms && npx sanity cors add <origin> --no-credentials`).
- **Production build:** `cd web && npm run build && npm run preview`. Content is baked into the HTML; project pages live at `work/<slug>/` (they use `<base href="../../">` so relative paths still work). The deployed site doesn't call Sanity for content, so it needs no CORS entry.
- Layout: content max 1600px wide with 60px side padding (30px on mobile), 12-column grid with an 18px gap. Mobile breakpoint is 600px (same value in `style.css`, `transition.js`, and `media.js`).

## Sanity setup

- Project created with `npm create sanity@latest`, clean template (no predefined schema)
- Dataset: `production` (public — published content readable without a token; drafts are private)
- Plan: Free
- Organization: Li's own organization for now; the project will be transferred to the eventual owner's organization later (project ID, dataset, and Studio URL stay the same)

### Commands

```bash
cd cardigan-cms
npm run dev            # local Studio at http://localhost:3333
npx sanity deploy      # publish Studio to *.sanity.studio (only after code/schema changes)
```

Hosted Studio: https://cardigan-studio.sanity.studio (host name and app ID are set in `sanity.cli.ts`). Editors are invited at sanity.io/manage → project → Members.

## Sanity folder structure

```
cardigan-cms/
├── schemaTypes/
│   ├── index.ts                 # imports and exports every schema type
│   ├── documents/
│   │   ├── project.ts
│   │   └── workPage.ts          # singleton
│   └── objects/
│       ├── responsiveImage.ts   # image + alt + optional mobile image
│       ├── responsiveVideo.ts   # video + optional mobile video + playback flags
│       ├── media.ts             # image OR video (kind radio); used by project preview and duo
│       ├── columns.ts           # GRID_COLUMNS (12) + shared leftColumns field
│       ├── textBlock.ts
│       ├── imageBlock.ts
│       ├── videoBlock.ts
│       ├── duoBlock.ts
│       └── workRow.ts           # one row of the work page grid
├── structure.ts                 # sidebar: Work page singleton pinned, then Projects
└── sanity.config.ts             # registers structure; hides singletons from "+ Create", limits their actions
```

- **Documents** are things editors create and list (a project). **Objects** are reusable field groups that live inside documents (a duo block). **Singletons** are documents that should exist exactly once (the work page).
- The about page is **not** in the CMS; it stays hand-written HTML.

## Content model

### The 12-column split rule

Work-page rows and duo blocks share one rule: a `left` item, a `right` item, and `leftColumns` (integer 1–11). The right side always gets `12 − leftColumns`, so the two always add up to 12. A work row with no `right` is full width (12 columns) and hides `leftColumns`.

### Documents

**project** — one per project
| Field | Type | Notes |
|---|---|---|
| `title` | string | required |
| `slug` | slug | generated from title; becomes the project URL |
| `subtitle` | string | short line shown under the title |
| `preview` | `media` | required; thumbnail on the work page |
| `content` | array of `textBlock`, `imageBlock`, `videoBlock`, `duoBlock` | the project page, top to bottom |

**workPage** (singleton, document ID `workPage`) — controls the work page grid
| Field | Type | Notes |
|---|---|---|
| `rows` | array of `workRow` | array order = display order; drag to reorder |

### Objects

**responsiveImage** — `image` (hotspot, required), `alt` (optional), `mobileImage` (optional; falls back to `image`)

**responsiveVideo** — `video` (file, `video/*`, required), `mobileVideo` (optional; falls back to `video`), `autoplay` / `loop` / `muted` (booleans, default true)

**media** — `kind` (radio `image` / `video`), `image` (`responsiveImage`, shown when kind = image), `video` (`responsiveVideo`, shown when kind = video)

**textBlock** — `body`: portable text (paragraphs, bold, italic, links)

**imageBlock** — full-width image: `image` (`responsiveImage`), `caption`

**videoBlock** — full-width video: `video` (`responsiveVideo`), `caption`

**duoBlock** — two media side by side: `left` (`media`), `right` (`media`), `leftColumns` (default 6)

**workRow** — one work page row: `left` (reference → project, required), `right` (reference → project, optional), `leftColumns` (default 8)

### Querying the work page (GROQ)

```groq
*[_id == "workPage"][0]{
  rows[]{ leftColumns, left->{title, slug, preview}, right->{title, slug, preview} }
}
```

## Build status

Schema built and validated. Next:
1. `npm run dev`, create 1–2 real projects, then build the Work page rows and test reordering/splits
2. `npx sanity deploy` so others can log in from the browser

After each step, run `npm run dev` and check the Studio before moving on.

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` runs `npm run build` in `web/` and deploys `web/dist`. It runs on pushes to `main` that touch `web/`, on manual "Run workflow", and on a `repository_dispatch` event of type `sanity-publish`.

One-time setup:
1. GitHub repo → Settings → Pages → Source: **GitHub Actions**.
2. GitHub → Settings → Developer settings → Fine-grained personal access token: only this repo, permission **Contents: Read and write**. (It expires; renew it and update the webhook header.)
3. sanity.io/manage → project → API → Webhooks → Create:
   - URL: `https://api.github.com/repos/<owner>/<repo>/dispatches`, method POST
   - Dataset `production`; trigger on Create, Update, Delete; filter `_type in ["project", "workPage"]`; drafts off
   - Projection: `{"event_type": "sanity-publish"}`
   - Headers: `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`
   - Never commit the token.

## Media notes

- Images: Sanity's image CDN resizes and converts formats on request; no manual export of multiple sizes needed.
- Videos: Sanity stores files as uploaded, with no compression. Upload pre-compressed H.264 MP4s. No poster field; the site shows a plain placeholder box until a video's size is known.
- Do not commit large video files to git (GitHub rejects files over 100 MB).

## Code conventions

- Write one concise but thorough description comment before each schema, function, and important variable.
- Keep files small and modular: one schema type per file.
- The whole site uses Saans (`assets/Saans-Regular.otf`, `Saans-Medium.otf`); keep `div` styling minimal.
- No secrets in the repo; tokens go in `.env` (gitignored).

## Later (not now)

- Possibly convert `web/` to Astro if templating gets heavier (shared header/footer partials): `assets/` → `public/`, HTML pages → `.astro` pages
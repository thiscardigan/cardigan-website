# Cardigan Portfolio Site

Portfolio site for design studio Cardigan. Content will be managed in Sanity; the site will be a static site hosted on GitHub Pages.

**Current focus: building the Sanity backend (content model) in `cardigan-cms/`.** The website in `web/` stays as plain HTML for now and is not connected to Sanity yet.

## Current repo structure

```
cardigan/
├── cardigan-cms/        # Sanity Studio — current focus
├── web/                 # existing static site, unchanged
│   ├── index.html       # work page
│   ├── about.html       # about page
│   └── assets/          # css, js, images, videos, fonts
├── .gitignore
└── CLAUDE.md
```

- Do not restructure `web/` yet. Keep `index.html`, `about.html`, and `assets/` side by side so relative paths keep working.
- Preview the site with `cd web && npx serve .`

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

## Sanity folder structure (to build)

```
cardigan-cms/
├── schemaTypes/
│   ├── index.ts              # imports and exports every schema type
│   ├── documents/
│   │   ├── project.ts
│   │   ├── workPage.ts       # singleton
│   │   └── about.ts          # singleton
│   └── objects/
│       ├── media.ts          # image OR video, shared by blocks and cover
│       ├── imageBlock.ts
│       ├── videoBlock.ts
│       └── duoBlock.ts
├── structure.ts              # sidebar layout; pins singletons as single items
└── sanity.config.ts          # existing file — register structure.ts here
```

- `sanity.config.ts`, `schemaTypes/index.ts`, and `package.json` already exist from setup. Edit them; do not replace them.
- **Documents** are things editors create and list (a project). **Objects** are reusable field groups that live inside documents (a duo block). **Singletons** are documents that should exist exactly once (the work page, the about page).

## Content model

### Documents

**project** — one per project
| Field | Type | Notes |
|---|---|---|
| `title` | string | required |
| `slug` | slug | generated from title; becomes the project URL |
| `client` | string | |
| `year` | number | |
| `tags` | array of strings | |
| `summary` | text | short description |
| `cover` | `media` | thumbnail on the work page |
| `content` | array of `imageBlock`, `videoBlock`, `duoBlock` | the project page, top to bottom |

**workPage** (singleton) — controls the work page
| Field | Type | Notes |
|---|---|---|
| `projects` | array of references to `project` | array order = display order; drag to reorder |

**about** (singleton) — the about page
| Field | Type | Notes |
|---|---|---|
| `body` | portable text | main about copy |
| `image` | image | optional portrait/studio photo |
| `contact` | email / links | |

### Objects

**media** — one image or one video
| Field | Type | Notes |
|---|---|---|
| `type` | string, radio `image` / `video` | controls which field shows |
| `image` | image | hotspot on; shown when type = image |
| `alt` | string | for images |
| `video` | file (accept `video/*`) | shown when type = video |
| `poster` | image | still frame shown before video loads |

**imageBlock** — full-width image: `image`, `alt`, `caption`

**videoBlock** — full-width video: `video`, `poster`, `autoplay`, `loop`, `muted` (booleans, default true for short loops)

**duoBlock** — two items side by side
| Field | Type | Notes |
|---|---|---|
| `left` | `media` | |
| `right` | `media` | |
| `ratio` | string, radio `50/50` / `60/40` / `40/60` | |

## Build order

1. `media` object (everything else reuses it)
2. `imageBlock`, `videoBlock`, `duoBlock`
3. `project` document — test by creating 1–2 real projects in the Studio
4. `workPage` singleton + `structure.ts` — test reordering
5. `about` singleton
6. `npx sanity deploy` so others can log in from the browser

After each step, run `npm run dev` and check the Studio before moving on.

## Media notes

- Images: Sanity's image CDN resizes and converts formats on request; no manual export of multiple sizes needed.
- Videos: Sanity stores files as uploaded, with no compression. Upload pre-compressed H.264 MP4s. Every video should have a `poster`.
- Do not commit large video files to git (GitHub rejects files over 100 MB).

## Code conventions

- Write one concise but thorough description comment before each schema, function, and important variable.
- Keep files small and modular: one schema type per file.
- Default font for HTML is Arial; keep `div` styling minimal.
- No secrets in the repo; tokens go in `.env` (gitignored).

## Later (not now)

- Connect `web/` to Sanity (likely by converting it to Astro: `assets/` → `public/`, HTML pages → `.astro` pages)
- Sanity webhook → GitHub Action → GitHub Pages so publishing in the Studio rebuilds the site automaticallys
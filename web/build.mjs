/**
 * build.mjs — pre-renders the site from Sanity into web/dist/ for GitHub Pages.
 * Run with `npm run build` in web/ (Node 20+). Runs automatically in the GitHub Action
 * on every push to main and every time content is published in the Studio (Sanity webhook).
 *
 * Output:
 *   dist/index.html        work page with the grid filled in, starting at the hero
 *   dist/work/index.html   the same page at /work/, starting scrolled to the grid
 *   dist/work/<slug>.html  one page per published project, served at /work/<slug>
 *   dist/about.html, contact.html, style.css, assets/
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from './assets/js/sanity.js';
import {
  ALL_PROJECTS_QUERY, WORK_QUERY, projectTitle, renderProject, renderWorkGrid,
} from './assets/js/views.js';

/** Source folder (web/) and output folder (web/dist/). */
const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, 'dist');

/** Site address written into the HTML source (link preview image). */
const SOURCE_URL = 'https://thiscardigan.github.io/cardigan-website/';

/**
 * Address of the site being built, so link previews load the image from the same deploy.
 * SITE_URL can be set in the host's build settings; Cloudflare Pages sets CF_PAGES_URL itself.
 */
const SITE_URL = (process.env.SITE_URL || process.env.CF_PAGES_URL || SOURCE_URL).replace(/\/?$/, '/');

/** Files copied to the output unchanged. */
const STATIC_FILES = ['style.css', 'assets'];

/** Hand-written pages copied with their links cleaned (see cleanLinks). */
const STATIC_PAGES = ['about.html', 'contact.html'];

/** Source files left out of the output (unused or too large to deploy). */
const EXCLUDE = new Set(['Home Page.png']);

/**
 * Path of a project page, relative to the site root. Slugs are URL-encoded (spaces → %20).
 * GitHub Pages serves work/<slug>.html at /work/<slug>.
 */
const projectPath = (slug) => `work/${encodeURIComponent(slug)}`;

/**
 * Swaps the local-preview links for the deployed URLs: the Work link goes to /work/ (which opens
 * at the grid), the logo to the site root, About to /about (no .html), and absolute links to the
 * site being built.
 */
const cleanLinks = (html) => html
  .replaceAll(SOURCE_URL, SITE_URL)
  .replaceAll('href="index.html#work"', 'href="work/"')
  .replaceAll('href="index.html"', 'href="./"')
  .replaceAll('href="about.html"', 'href="about"');

/** Adds a <base> so the page's relative links and assets resolve from the site root. */
const withBase = (html, href) => html.replace('<head>', `<head>\n  <base href="${href}">`);

/**
 * Replaces the empty CMS placeholder `<tag ... id="id" ...></tag>` with pre-rendered HTML,
 * marking it data-prerendered so the browser script doesn't fetch it again.
 */
function fill(html, id, content) {
  const pattern = new RegExp(`(<(\\w+)[^>]*id="${id}"[^>]*)>\\s*</\\2>`);
  if (!pattern.test(html)) throw new Error(`Placeholder #${id} not found`);
  return html.replace(pattern, (_, open, tag) => `${open} data-prerendered>${content}</${tag}>`);
}

async function build() {
  // Fresh (non-CDN) content, fetched in parallel.
  const [workPage, projects] = await Promise.all([
    query(WORK_QUERY, {}, { cdn: false }),
    query(ALL_PROJECTS_QUERY, {}, { cdn: false }),
  ]);

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  // Static files.
  for (const file of STATIC_FILES) {
    await cp(join(SRC, file), join(OUT, file), {
      recursive: true,
      filter: (path) => !EXCLUDE.has(path.split('/').pop()),
    });
  }

  for (const page of STATIC_PAGES) {
    await writeFile(join(OUT, page), cleanLinks(await readFile(join(SRC, page), 'utf8')));
  }

  // Work page, at the root and at /work/ (transition.js starts the latter at the grid).
  const indexHtml = cleanLinks(await readFile(join(SRC, 'index.html'), 'utf8'));
  const workHtml = fill(indexHtml, 'workGrid', renderWorkGrid(workPage, projectPath));
  await mkdir(join(OUT, 'work'), { recursive: true });
  await writeFile(join(OUT, 'index.html'), workHtml);
  await writeFile(join(OUT, 'work', 'index.html'), withBase(workHtml, '../'));

  // Project pages, all in work/, so <base> points one level up.
  const projectHtml = withBase(cleanLinks(await readFile(join(SRC, 'project.html'), 'utf8')), '../');
  for (const project of projects) {
    const html = fill(projectHtml, 'project', renderProject(project))
      .replace(/<title>.*?<\/title>/, `<title>${projectTitle(project).replace(/</g, '&lt;')}</title>`);
    await writeFile(join(OUT, 'work', `${project.slug}.html`), html);
  }

  // Tells GitHub Pages to serve files as-is (no Jekyll processing).
  await writeFile(join(OUT, '.nojekyll'), '');

  console.log(`Built ${projects.length} project pages + work page → ${OUT}`);
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});

/**
 * build.mjs — pre-renders the site from Sanity into web/dist/ for GitHub Pages.
 * Run with `npm run build` in web/ (Node 20+). Runs automatically in the GitHub Action
 * on every push to main and every time content is published in the Studio (Sanity webhook).
 *
 * Output:
 *   dist/index.html             work page with the grid filled in
 *   dist/work/<slug>/index.html one page per published project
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

/** Files copied to the output unchanged. */
const STATIC_FILES = ['about.html', 'contact.html', 'style.css', 'assets'];

/** Source files left out of the output (unused or too large to deploy). */
const EXCLUDE = new Set(['Home Page.png']);

/** Path of a project page, relative to the site root. Slugs are URL-encoded (spaces → %20). */
const projectPath = (slug) => `work/${encodeURIComponent(slug)}/`;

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

  // Work page.
  const indexHtml = await readFile(join(SRC, 'index.html'), 'utf8');
  await writeFile(join(OUT, 'index.html'), fill(indexHtml, 'workGrid', renderWorkGrid(workPage, projectPath)));

  // Project pages. <base> points two levels up so the template's relative links and assets
  // (style.css, assets/..., index.html) still resolve from work/<slug>/.
  const projectHtml = (await readFile(join(SRC, 'project.html'), 'utf8'))
    .replace('<head>', '<head>\n  <base href="../../">');
  for (const project of projects) {
    const html = fill(projectHtml, 'project', renderProject(project))
      .replace(/<title>.*?<\/title>/, `<title>${projectTitle(project).replace(/</g, '&lt;')}</title>`);
    const dir = join(OUT, 'work', project.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), html);
  }

  // Tells GitHub Pages to serve files as-is (no Jekyll processing).
  await writeFile(join(OUT, '.nojekyll'), '');

  console.log(`Built ${projects.length} project pages + work page → ${OUT}`);
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});

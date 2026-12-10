/**
 * views.js — CMS queries and HTML rendering for the work grid and project pages.
 * Shared by the browser (work.js / project.js, used in local preview) and by build.mjs,
 * which pre-renders the same HTML into static pages for GitHub Pages.
 * Must not touch `window` or `document`, so it also runs in Node.
 */
import { MEDIA, RESPONSIVE_IMAGE, RESPONSIVE_VIDEO } from './sanity.js';
import { escapeHtml, renderImage, renderMedia, renderPortableText, renderVideo } from './media.js';

/** Grid width in columns; matches GRID_COLUMNS in cardigan-cms. */
const COLUMNS = 12;

/**
 * `sizes` hint for an image spanning `span` of the 12 columns. Below `stackWidth` (px) items
 * stack full width: 600 for project blocks, 800 for work page previews (see style.css).
 */
const sizesFor = (span, stackWidth = 600) =>
  `(max-width: ${stackWidth}px) 100vw, ${Math.round((span / COLUMNS) * 100)}vw`;

/* ---------- Work page ---------- */

/** Fields needed to show a project in the grid. The subhead falls back to the project subtitle. */
const CARD = `{ title, "subhead": coalesce(listingSubhead, subtitle), "slug": slug.current, preview${MEDIA} }`;

/** The work page's rows, in display order, with both projects expanded. */
export const WORK_QUERY = `*[_id == "workPage"][0]{
  rows[]{ _key, leftColumns, "left": left->${CARD}, "right": right->${CARD} }
}`;

/** Renders one project card spanning `span` columns. `projectHref(slug)` builds its link. */
function renderCard(project, span, projectHref) {
  return `<a class="work-card" href="${escapeHtml(projectHref(project.slug))}" style="--span: ${span}">
    ${renderMedia(project.preview, sizesFor(span, 800))}
    <p class="work-title">${escapeHtml(project.title)}</p>
    ${project.subhead ? `<p class="work-subtitle">${escapeHtml(project.subhead)}</p>` : ''}
  </a>`;
}

/** Renders one row. Unpublished/missing projects are skipped; a lone project goes full width. */
function renderRow(row, projectHref) {
  const projects = [row.left, row.right].filter((p) => p?.slug);
  if (projects.length === 0) return '';
  const left = row.leftColumns || COLUMNS / 2;
  const spans = projects.length === 2 ? [left, COLUMNS - left] : [COLUMNS];
  return `<div class="grid work-row">${projects.map((p, i) => renderCard(p, spans[i], projectHref)).join('')}</div>`;
}

/** Renders every row of the work page (result of WORK_QUERY). */
export function renderWorkGrid(page, projectHref) {
  return (page?.rows || []).map((row) => renderRow(row, projectHref)).join('');
}

/* ---------- Project page ---------- */

/** One side of a duo: media fields plus the heading and text used when `kind` is "text". */
const DUO_SIDE = MEDIA.replace(/ }$/, ', heading, text }');

/** Project fields for a full project page. */
const PROJECT = `{
  title, subtitle, "slug": slug.current, "cover": cover${MEDIA},
  content[]{
    _type, _key,
    _type == "textBlock" => { body },
    _type == "imageBlock" => { caption, "image": image${RESPONSIVE_IMAGE} },
    _type == "videoBlock" => { caption, "video": video${RESPONSIVE_VIDEO} },
    _type == "duoBlock" => { leftColumns, "left": left${DUO_SIDE}, "right": right${DUO_SIDE} }
  }
}`;

/** One project by slug (browser preview). */
export const PROJECT_QUERY = `*[_type == "project" && slug.current == $slug][0]${PROJECT}`;

/** Every published project with a slug (build). */
export const ALL_PROJECTS_QUERY = `*[_type == "project" && defined(slug.current)]${PROJECT}`;

/** Optional caption under a full-width block. */
const caption = (text) => (text ? `<p class="caption">${escapeHtml(text)}</p>` : '');

/** Text side of a duo: optional brown underlined heading, then the text. */
const renderDuoText = (side) =>
  `${side.heading ? `<h2 class="duo-heading">${escapeHtml(side.heading)}</h2>` : ''}
   <div class="duo-body">${renderPortableText(side.text)}</div>`;

/** Renders one content block by its type. Unknown types are skipped. */
function renderBlock(block) {
  switch (block._type) {
    case 'textBlock':
      return `<div class="grid block-text"><div class="block-text-body">${renderPortableText(block.body)}</div></div>`;
    case 'imageBlock':
      return `<figure class="block">${renderImage(block.image, '100vw')}${caption(block.caption)}</figure>`;
    case 'videoBlock':
      return `<figure class="block">${renderVideo(block.video)}${caption(block.caption)}</figure>`;
    case 'duoBlock': {
      const left = block.leftColumns || COLUMNS / 2;
      const side = (media, span) =>
        media?.kind === 'text'
          ? `<div class="duo-item duo-text" style="--span: ${span}">${renderDuoText(media)}</div>`
          : `<div class="duo-item" style="--span: ${span}">${renderMedia(media, sizesFor(span))}</div>`;
      return `<div class="grid block duo">${side(block.left, left)}${side(block.right, COLUMNS - left)}</div>`;
    }
    default:
      return '';
  }
}

/** Renders a project page body: title and subtitle on top, then the optional cover, then the content blocks. */
export function renderProject(project) {
  return `
    <header class="grid project-head">
      <h1 class="project-title">${escapeHtml(project.title)}</h1>
      ${project.subtitle ? `<p class="project-subtitle">${escapeHtml(project.subtitle.trim())}</p>` : ''}
    </header>
    <div class="project-blocks">
      ${project.cover ? `<figure class="block project-cover">${renderMedia(project.cover, '100vw')}</figure>` : ''}
      ${(project.content || []).map(renderBlock).join('')}
    </div>`;
}

/** Browser tab title for a project page. */
export const projectTitle = (project) => `${project.title} — Cardigan`;

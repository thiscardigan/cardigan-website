/**
 * work.js — builds the work page grid from the CMS `workPage` singleton.
 * Each row is a 12-column grid: one full-width project, or two projects split by `leftColumns`.
 */
import { query, MEDIA } from './sanity.js';
import { escapeHtml, initVideos, renderMedia } from './media.js';

/** Fields needed to show a project in the grid. */
const CARD = `{ title, subtitle, "slug": slug.current, preview${MEDIA} }`;

/** The work page's rows, in display order, with both projects expanded. */
const WORK_QUERY = `*[_id == "workPage"][0]{
  rows[]{ _key, leftColumns, "left": left->${CARD}, "right": right->${CARD} }
}`;

/** Grid width in columns; matches GRID_COLUMNS in cardigan-cms. */
const COLUMNS = 12;

/** Renders one project card spanning `span` columns. */
function renderCard(project, span) {
  const href = `project.html?slug=${encodeURIComponent(project.slug)}`;
  const sizes = `(max-width: 600px) 100vw, ${Math.round((span / COLUMNS) * 100)}vw`;
  return `<a class="work-card" href="${href}" style="--span: ${span}">
    ${renderMedia(project.preview, sizes)}
    <p class="work-title">${escapeHtml(project.title)}</p>
    ${project.subtitle ? `<p class="work-subtitle">${escapeHtml(project.subtitle)}</p>` : ''}
  </a>`;
}

/** Renders one row. Unpublished/missing projects are skipped; a lone project goes full width. */
function renderRow(row) {
  const projects = [row.left, row.right].filter((p) => p?.slug);
  if (projects.length === 0) return '';
  const left = row.leftColumns || COLUMNS / 2;
  const spans = projects.length === 2 ? [left, COLUMNS - left] : [COLUMNS];
  return `<div class="grid work-row">${projects.map((p, i) => renderCard(p, spans[i])).join('')}</div>`;
}

/** Fetches the work page and fills #workGrid. */
async function init() {
  const grid = document.getElementById('workGrid');
  try {
    const page = await query(WORK_QUERY);
    grid.innerHTML = (page?.rows || []).map(renderRow).join('');
    initVideos(grid);
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="status">Work could not be loaded.</p>';
  }
  window.dispatchEvent(new Event('content-rendered'));
}

init();

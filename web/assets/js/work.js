/**
 * work.js — fills the work page grid in the browser.
 * On the deployed site the grid is already pre-rendered by build.mjs (data-prerendered), so this
 * only starts the videos. In local preview (`npx serve web`) it fetches the grid from the CMS.
 */
import { query } from './sanity.js';
import { initVideos } from './media.js';
import { WORK_QUERY, renderWorkGrid } from './views.js';

/** Project links in local preview; the build uses work/<slug>/ instead. */
const previewHref = (slug) => `project.html?slug=${encodeURIComponent(slug)}`;

async function init() {
  const grid = document.getElementById('workGrid');
  if (!grid.hasAttribute('data-prerendered')) {
    try {
      grid.innerHTML = renderWorkGrid(await query(WORK_QUERY), previewHref);
    } catch (error) {
      console.error(error);
      grid.innerHTML = '<p class="status">Work could not be loaded.</p>';
    }
  }
  initVideos(grid);
  window.dispatchEvent(new Event('content-rendered'));
}

init();

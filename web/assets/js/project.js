/**
 * project.js — fills a project page in the browser.
 * On the deployed site each project page is pre-rendered by build.mjs (data-prerendered), so this
 * only starts the videos. In local preview it reads ?slug= from the URL and fetches from the CMS.
 */
import { query } from './sanity.js';
import { initVideos } from './media.js';
import { PROJECT_QUERY, projectTitle, renderProject } from './views.js';

async function init() {
  const root = document.getElementById('project');
  if (!root.hasAttribute('data-prerendered')) {
    const slug = new URLSearchParams(window.location.search).get('slug');
    try {
      const project = slug ? await query(PROJECT_QUERY, { slug }) : null;
      if (project) {
        document.title = projectTitle(project);
        root.innerHTML = renderProject(project);
      } else {
        root.innerHTML = '<p class="status">Project not found. <a href="index.html">Back to work</a></p>';
      }
    } catch (error) {
      console.error(error);
      root.innerHTML = '<p class="status">Project could not be loaded.</p>';
    }
  }
  initVideos(root);
  window.dispatchEvent(new Event('content-rendered'));
}

init();

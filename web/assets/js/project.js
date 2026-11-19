/**
 * project.js — builds a project page from the CMS. The project is chosen by the URL,
 * e.g. project.html?slug=las-vegas-museum-of-art.
 * Layout: title (left) and subtitle (right) on top, then the content blocks in order.
 */
import { query, MEDIA, RESPONSIVE_IMAGE, RESPONSIVE_VIDEO } from './sanity.js';
import {
  escapeHtml, initVideos, renderImage, renderMedia, renderPortableText, renderVideo,
} from './media.js';

/** One project with every content block expanded by type. */
const PROJECT_QUERY = `*[_type == "project" && slug.current == $slug][0]{
  title, subtitle,
  content[]{
    _type, _key,
    _type == "textBlock" => { body },
    _type == "imageBlock" => { caption, "image": image${RESPONSIVE_IMAGE} },
    _type == "videoBlock" => { caption, "video": video${RESPONSIVE_VIDEO} },
    _type == "duoBlock" => { leftColumns, "left": left${MEDIA}, "right": right${MEDIA} }
  }
}`;

/** Grid width in columns; matches GRID_COLUMNS in cardigan-cms. */
const COLUMNS = 12;

/** Optional caption under a full-width block. */
const caption = (text) => (text ? `<p class="caption">${escapeHtml(text)}</p>` : '');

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
      const side = (media, span) => `<div class="duo-item" style="--span: ${span}">
        ${renderMedia(media, `(max-width: 600px) 100vw, ${Math.round((span / COLUMNS) * 100)}vw`)}
      </div>`;
      return `<div class="grid block duo">${side(block.left, left)}${side(block.right, COLUMNS - left)}</div>`;
    }
    default:
      return '';
  }
}

/** Reads the slug from the URL, fetches the project, and fills #project. */
async function init() {
  const root = document.getElementById('project');
  const slug = new URLSearchParams(window.location.search).get('slug');
  try {
    const project = slug ? await query(PROJECT_QUERY, { slug }) : null;
    if (!project) {
      root.innerHTML = '<p class="status">Project not found. <a href="index.html">Back to work</a></p>';
    } else {
      document.title = `${project.title} — Cardigan`;
      root.innerHTML = `
        <header class="grid project-head">
          <h1 class="project-title">${escapeHtml(project.title)}</h1>
          ${project.subtitle ? `<p class="project-subtitle">${escapeHtml(project.subtitle.trim())}</p>` : ''}
        </header>
        <div class="project-blocks">${(project.content || []).map(renderBlock).join('')}</div>`;
      initVideos(root);
    }
  } catch (error) {
    console.error(error);
    root.innerHTML = '<p class="status">Project could not be loaded.</p>';
  }
  window.dispatchEvent(new Event('content-rendered'));
}

init();

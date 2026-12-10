/**
 * media.js — turns CMS image/video/media/text data into HTML strings.
 * Images use Sanity's image CDN for resizing and format conversion (`auto=format` serves WebP/AVIF).
 * Mobile alternatives: images switch via <picture>; videos pick their source when rendered.
 */

/** Same breakpoint as style.css and transition.js. */
export const MOBILE_QUERY = '(max-width: 600px)';

/** Widths requested from the image CDN for srcset. */
const IMAGE_WIDTHS = [480, 800, 1200, 1600, 2400];

/** Escapes text for safe insertion into HTML. */
export function escapeHtml(text = '') {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Builds a srcset string for a Sanity image URL, skipping widths larger than the original. */
function srcset(image) {
  const widths = IMAGE_WIDTHS.filter((w) => w < image.width).concat(image.width);
  return widths.map((w) => `${image.url}?w=${w}&auto=format&q=80 ${w}w`).join(', ');
}

/**
 * Renders a responsiveImage as <picture>. `sizes` is the rendered width hint, e.g. "66vw".
 * The mobile image (if any) is used at the mobile breakpoint.
 */
export function renderImage(data, sizes = '100vw') {
  if (!data?.image?.url) return '';
  const { image, mobileImage, alt } = data;
  const mobileSource = mobileImage?.url
    ? `<source media="${MOBILE_QUERY}" srcset="${srcset(mobileImage)}" sizes="100vw"
         width="${mobileImage.width}" height="${mobileImage.height}">`
    : '';
  return `<picture class="media">
    ${mobileSource}
    <img src="${image.url}?w=1600&auto=format&q=80" srcset="${srcset(image)}" sizes="${sizes}"
      width="${image.width}" height="${image.height}" alt="${escapeHtml(alt)}" loading="lazy">
  </picture>`;
}

/**
 * Renders a responsiveVideo as <video>. The file URLs go in data attributes; initVideos picks
 * the mobile or desktop one in the browser (this function also runs at build time, in Node).
 * Shows a placeholder box until the video's size is known.
 */
export function renderVideo(data) {
  if (!data?.src) return '';
  const attrs = [
    data.autoplay !== false ? 'autoplay' : 'controls',
    data.loop !== false ? 'loop' : '',
    data.muted !== false ? 'muted' : '',
  ].join(' ');
  const mobile = data.mobileSrc ? ` data-mobile-src="${data.mobileSrc}"` : '';
  return `<video class="media is-loading" data-src="${data.src}"${mobile} ${attrs} playsinline preload="metadata"></video>`;
}

/** Renders a media object (image or video, depending on `kind`). */
export function renderMedia(media, sizes) {
  if (!media) return '';
  return media.kind === 'video' ? renderVideo(media.video) : renderImage(media.image, sizes);
}

/** Renders portable text (paragraphs, bold, italic, highlight, links) as HTML. */
export function renderPortableText(blocks = []) {
  return blocks
    .filter((block) => block._type === 'block')
    .map((block) => {
      const links = Object.fromEntries((block.markDefs || []).map((d) => [d._key, d]));
      const html = (block.children || [])
        .map((span) => {
          let text = escapeHtml(span.text).replace(/\n/g, '<br>');
          for (const mark of span.marks || []) {
            if (mark === 'strong') text = `<strong>${text}</strong>`;
            else if (mark === 'em') text = `<em>${text}</em>`;
            else if (mark === 'highlight') text = `<span class="highlight">${text}</span>`;
            else if (links[mark]?.href) text = `<a href="${escapeHtml(links[mark].href)}">${text}</a>`;
          }
          return text;
        })
        .join('');
      return `<p>${html}</p>`;
    })
    .join('');
}

/**
 * Starts rendered videos in the browser: sets the source (mobile file on small screens, if set),
 * forces `muted` (needed for autoplay in some browsers), and removes the loading placeholder
 * once the video's dimensions are known.
 */
export function initVideos(root) {
  const isMobile = window.matchMedia(MOBILE_QUERY).matches;
  root.querySelectorAll('video[data-src]').forEach((video) => {
    video.src = (isMobile && video.dataset.mobileSrc) || video.dataset.src;
    if (video.hasAttribute('muted')) video.muted = true;
    const ready = () => video.classList.remove('is-loading');
    if (video.readyState >= 1) ready();
    else video.addEventListener('loadedmetadata', ready, { once: true });
    if (video.autoplay) video.play().catch(() => {});
  });
}

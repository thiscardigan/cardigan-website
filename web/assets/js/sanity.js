/**
 * sanity.js — reads published content from the Cardigan Sanity dataset.
 * The dataset is public, so no token is needed. The browser's origin must be listed in the
 * project's CORS origins (`npx sanity cors add <origin> --no-credentials` in cardigan-cms/).
 */

/** Sanity project settings; must match cardigan-cms/sanity.config.ts. */
const SANITY = {
  projectId: 'dblsb3nj',
  dataset: 'production',
  apiVersion: '2025-02-19',
};

/**
 * Runs a GROQ query and returns its `result`.
 * `params` become GROQ variables (e.g. {slug: 'lvma'} → $slug).
 * The browser uses the cached CDN (`apicdn`); the build passes {cdn: false} for the freshest
 * content right after a publish.
 */
export async function query(groq, params = {}, { cdn = true } = {}) {
  const host = cdn ? 'apicdn' : 'api';
  const url = new URL(
    `https://${SANITY.projectId}.${host}.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}`,
  );
  url.searchParams.set('query', groq);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sanity query failed: ${response.status}`);
  return (await response.json()).result;
}

/* GROQ projections, shared by the page queries. Each mirrors one schema type in cardigan-cms. */

/** An image asset: CDN URL plus pixel size (for width/height attributes, avoiding layout shift). */
const IMAGE = `{
  "url": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

/** responsiveImage → {alt, image, mobileImage}. */
export const RESPONSIVE_IMAGE = `{ alt, "image": image${IMAGE}, "mobileImage": mobileImage${IMAGE} }`;

/** responsiveVideo → {src, mobileSrc, autoplay, loop, muted}. */
export const RESPONSIVE_VIDEO = `{
  autoplay, loop, muted,
  "src": video.asset->url,
  "mobileSrc": mobileVideo.asset->url
}`;

/** media → {kind, image, video}. */
export const MEDIA = `{ kind, "image": image${RESPONSIVE_IMAGE}, "video": video${RESPONSIVE_VIDEO} }`;

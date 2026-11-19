import {defineField, defineType} from 'sanity'

/**
 * Checks that a responsiveImage value has its desktop image (alt text is optional).
 * Returns an error message, or true when valid. Containers (`media`, `imageBlock`) call this
 * instead of marking the inner fields required, because Sanity would otherwise demand them
 * even when the image section is hidden (e.g. a media set to "video").
 */
export function validateResponsiveImage(value: {image?: {asset?: unknown}} | undefined) {
  return value?.image?.asset ? true : 'Add an image'
}

/**
 * responsiveImage — one image with an optional mobile-specific version.
 * The site shows `mobileImage` on small screens when set, otherwise falls back to `image`.
 * Reused by `media` and `imageBlock` so every image on the site behaves the same way.
 */
export const responsiveImage = defineType({
  name: 'responsiveImage',
  title: 'Image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Image (desktop)',
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      description: 'Optional. Describe the image for screen readers and search engines.',
    }),
    defineField({
      name: 'mobileImage',
      title: 'Image (mobile)',
      type: 'image',
      options: {hotspot: true},
      description: 'Optional. Leave empty to use the desktop image on mobile too.',
    }),
  ],
  preview: {
    select: {title: 'alt', media: 'image'},
  },
})

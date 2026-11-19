import {defineField, defineType} from 'sanity'

/**
 * Checks that a responsiveVideo value has its desktop video file.
 * Returns an error message, or true when valid. Containers (`media`, `videoBlock`) call this
 * instead of marking the inner field required, so a hidden video section is never demanded.
 */
export function validateResponsiveVideo(value: {video?: {asset?: unknown}} | undefined) {
  return value?.video?.asset ? true : 'Add a video'
}

/**
 * responsiveVideo —one video with an optional mobile-specific version and playback settings.
 * The site uses `mobileVideo` on small screens when set, otherwise the desktop video.
 * No poster field: the site shows an automatic placeholder while the video loads.
 * Upload pre-compressed H.264 MP4s: Sanity stores files as-is with no compression.
 * Reused by `media` and `videoBlock` so every video on the site behaves the same way.
 */
export const responsiveVideo = defineType({
  name: 'responsiveVideo',
  title: 'Video',
  type: 'object',
  fields: [
    defineField({
      name: 'video',
      title: 'Video (desktop)',
      type: 'file',
      options: {accept: 'video/*'},
    }),
    defineField({
      name: 'mobileVideo',
      title: 'Video (mobile)',
      type: 'file',
      options: {accept: 'video/*'},
      description: 'Optional. Leave empty to use the desktop video on mobile too.',
    }),
    defineField({name: 'autoplay', type: 'boolean', initialValue: true}),
    defineField({name: 'loop', type: 'boolean', initialValue: true}),
    defineField({
      name: 'muted',
      type: 'boolean',
      initialValue: true,
      description: 'Browsers only autoplay videos that are muted.',
    }),
  ],
  preview: {
    select: {filename: 'video.asset.originalFilename'},
    prepare: ({filename}) => ({title: filename || 'Video'}),
  },
})

import {defineField, defineType} from 'sanity'
import {validateResponsiveVideo} from './responsiveVideo'

/**
 * videoBlock — a full-width video in a project's content list, with optional caption.
 */
export const videoBlock = defineType({
  name: 'videoBlock',
  title: 'Video',
  type: 'object',
  fields: [
    defineField({
      name: 'video',
      type: 'responsiveVideo',
      validation: (rule) => rule.custom((value) => validateResponsiveVideo(value as never)),
    }),
    defineField({name: 'caption', type: 'string'}),
  ],
  preview: {
    select: {caption: 'caption', filename: 'video.video.asset.originalFilename'},
    prepare: ({caption, filename}) => ({title: caption || filename || 'Video', subtitle: 'Video'}),
  },
})

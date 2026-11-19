import {defineField, defineType} from 'sanity'
import {validateResponsiveImage} from './responsiveImage'
import {validateResponsiveVideo} from './responsiveVideo'

/**
 * media — either one image or one video, picked with the `kind` radio.
 * Only the field matching `kind` is shown and required.
 * Used for a project's preview and for each side of a duo block.
 */
export const media = defineType({
  name: 'media',
  title: 'Media',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          {title: 'Image', value: 'image'},
          {title: 'Video', value: 'video'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      type: 'responsiveImage',
      hidden: ({parent}) => parent?.kind !== 'image',
      // Only checked when this media is set to "image".
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as {kind?: string} | undefined
          return parent?.kind === 'image' ? validateResponsiveImage(value as never) : true
        }),
    }),
    defineField({
      name: 'video',
      type: 'responsiveVideo',
      hidden: ({parent}) => parent?.kind !== 'video',
      // Only checked when this media is set to "video".
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as {kind?: string} | undefined
          return parent?.kind === 'video' ? validateResponsiveVideo(value as never) : true
        }),
    }),
  ],
  preview: {
    select: {kind: 'kind', image: 'image.image', alt: 'image.alt'},
    prepare: ({kind, image, alt}) => ({
      title: kind === 'video' ? 'Video' : alt || 'Image',
      media: kind === 'video' ? undefined : image,
    }),
  },
})

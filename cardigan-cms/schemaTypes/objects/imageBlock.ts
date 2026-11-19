import {defineField, defineType} from 'sanity'
import {validateResponsiveImage} from './responsiveImage'

/**
 * imageBlock — a full-width image in a project's content list, with optional caption.
 */
export const imageBlock = defineType({
  name: 'imageBlock',
  title: 'Image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      type: 'responsiveImage',
      validation: (rule) => rule.custom((value) => validateResponsiveImage(value as never)),
    }),
    defineField({name: 'caption', type: 'string'}),
  ],
  preview: {
    select: {alt: 'image.alt', caption: 'caption', media: 'image.image'},
    prepare: ({alt, caption, media}) => ({title: caption || alt || 'Image', subtitle: 'Image', media}),
  },
})

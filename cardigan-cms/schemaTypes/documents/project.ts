import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * project — one portfolio project.
 * `preview` is the work page thumbnail; `cover` opens the project page; `content` follows, top to bottom.
 */
export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Becomes the project URL. Click "Generate" to create it from the title.',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      type: 'string',
      description: 'Shown to the right of the title on the project page.',
    }),
    defineField({
      name: 'listingSubhead',
      title: 'Listing subhead',
      type: 'string',
      description: 'Small text under the project title on the work page. Leave empty to use the subtitle.',
    }),
    defineField({
      name: 'cover',
      title: 'Cover',
      type: 'media',
      description: 'Optional. Full-width image or video on the project page, right after the title and subtitle.',
    }),
    defineField({
      name: 'preview',
      type: 'media',
      description: 'Thumbnail shown on the work page.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'content',
      type: 'array',
      description: 'The project page, top to bottom. Drag to reorder.',
      of: [
        defineArrayMember({type: 'textBlock'}),
        defineArrayMember({type: 'imageBlock'}),
        defineArrayMember({type: 'videoBlock'}),
        defineArrayMember({type: 'duoBlock'}),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'subtitle',
      kind: 'preview.kind',
      image: 'preview.image.image',
    },
    prepare: ({title, subtitle, kind, image}) => ({
      title,
      subtitle,
      media: kind === 'video' ? undefined : image,
    }),
  },
})

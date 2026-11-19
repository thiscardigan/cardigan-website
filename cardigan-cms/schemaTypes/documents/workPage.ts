import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * workPage — singleton that controls the work page grid.
 * Each row holds one full-width project or two projects split across 12 columns.
 * Row order here is the display order on the site.
 */
export const workPage = defineType({
  name: 'workPage',
  title: 'Work page',
  type: 'document',
  fields: [
    defineField({
      name: 'rows',
      type: 'array',
      description: 'Drag to reorder rows.',
      of: [defineArrayMember({type: 'workRow'})],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Work page'}),
  },
})

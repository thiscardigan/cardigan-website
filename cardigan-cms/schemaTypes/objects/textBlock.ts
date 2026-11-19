import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * textBlock — a section of rich text in a project's content list.
 * Kept to paragraphs, bold/italic and links so the site's typography stays consistent.
 */
export const textBlock = defineType({
  name: 'textBlock',
  title: 'Text',
  type: 'object',
  fields: [
    defineField({
      name: 'body',
      title: 'Text',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Bold', value: 'strong'},
              {title: 'Italic', value: 'em'},
            ],
            annotations: [
              defineArrayMember({
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule.uri({scheme: ['http', 'https', 'mailto'], allowRelative: true}),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {body: 'body'},
    prepare: ({body}) => {
      // First paragraph's plain text, used as the block's title in the list.
      const firstBlock = (body || []).find((b: {_type: string}) => b._type === 'block')
      const text = firstBlock?.children?.map((c: {text?: string}) => c.text).join('') || ''
      return {title: text || 'Empty text', subtitle: 'Text'}
    },
  },
})

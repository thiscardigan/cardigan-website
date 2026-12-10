import {defineField, defineType} from 'sanity'
import {GRID_COLUMNS, leftColumnsField} from './columns'

/**
 * duoBlock — two sides (image, video or text each) side by side in a project's content list.
 * `leftColumns` sets the split of the 12-column grid; the right side gets the remainder.
 */
export const duoBlock = defineType({
  name: 'duoBlock',
  title: 'Duo',
  type: 'object',
  fields: [
    defineField({name: 'left', type: 'media', validation: (rule) => rule.required()}),
    defineField({name: 'right', type: 'media', validation: (rule) => rule.required()}),
    leftColumnsField({initialValue: 6}),
  ],
  preview: {
    select: {
      leftColumns: 'leftColumns',
      leftKind: 'left.kind',
      leftImage: 'left.image.image',
    },
    prepare: ({leftColumns, leftKind, leftImage}) => ({
      title: `Duo ${leftColumns ?? '?'} / ${leftColumns ? GRID_COLUMNS - leftColumns : '?'}`,
      subtitle: 'Duo',
      media: leftKind === 'image' ? leftImage : undefined,
    }),
  },
})

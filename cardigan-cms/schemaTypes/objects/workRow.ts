import {defineField, defineType} from 'sanity'
import {GRID_COLUMNS, leftColumnsField} from './columns'

/**
 * workRow — one row of the work page grid.
 * With only `left`, the project spans the full 12 columns.
 * With `left` and `right`, `leftColumns` sets the split (e.g. 8 / 4).
 */
export const workRow = defineType({
  name: 'workRow',
  title: 'Row',
  type: 'object',
  fields: [
    defineField({
      name: 'left',
      title: 'Left project',
      type: 'reference',
      to: [{type: 'project'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'right',
      title: 'Right project',
      type: 'reference',
      to: [{type: 'project'}],
      description: 'Optional. Leave empty for a full-width row.',
    }),
    leftColumnsField({initialValue: 8, hidden: ({parent}) => !parent?.right}),
  ],
  preview: {
    select: {
      leftTitle: 'left.title',
      rightTitle: 'right.title',
      leftColumns: 'leftColumns',
      leftKind: 'left.preview.kind',
      leftImage: 'left.preview.image.image',
    },
    prepare: ({leftTitle, rightTitle, leftColumns, leftKind, leftImage}) => {
      // Row label, e.g. "LVMA 8 · Betterment 4" or "LVMA (full width)".
      const cols = leftColumns ?? 8
      const title = rightTitle
        ? `${leftTitle ?? '?'} ${cols} · ${rightTitle} ${GRID_COLUMNS - cols}`
        : `${leftTitle ?? '?'} (full width)`
      return {title, media: leftKind === 'video' ? undefined : leftImage}
    },
  },
})

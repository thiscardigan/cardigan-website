import {defineField} from 'sanity'

/**
 * Number of columns in the site's grid. A two-item row or duo splits these between left and right.
 */
export const GRID_COLUMNS = 12

/**
 * leftColumnsField — shared "split" field for duo blocks and work-page rows.
 * Stores how many of the 12 columns the left item takes; the right item gets the rest,
 * so the two sides always add up to 12.
 */
export function leftColumnsField(options: {initialValue: number; hidden?: (ctx: {parent?: {right?: unknown}}) => boolean}) {
  return defineField({
    name: 'leftColumns',
    title: 'Left width (columns)',
    type: 'number',
    description: `Out of ${GRID_COLUMNS}. The right side gets the remaining columns (e.g. 8 → right gets 4).`,
    initialValue: options.initialValue,
    hidden: options.hidden,
    validation: (rule) => rule.required().integer().min(1).max(GRID_COLUMNS - 1),
  })
}

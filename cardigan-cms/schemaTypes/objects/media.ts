import {createElement} from 'react'
import {defineArrayMember, defineField, defineType, type StringInputProps} from 'sanity'
import {validateResponsiveImage} from './responsiveImage'
import {validateResponsiveVideo} from './responsiveVideo'
import {linkAnnotation} from './textBlock'

/** True when this media is one side of a duo block (inside a project's `content`), the only place text is allowed. */
const inDuo = (path: readonly unknown[] = []) => path[0] === 'content'

/** Custom validator that runs `check` only when the media is set to `kind`. */
const onlyFor = (kind: string, check: (value: unknown) => true | string) =>
  (value: unknown, context: {parent?: unknown}) =>
    (context.parent as {kind?: string} | undefined)?.kind === kind ? check(value) : true

/** Kind picker that drops the "Text" choice outside duo blocks (cover and preview are image or video only). */
function KindInput(props: StringInputProps) {
  if (inDuo(props.path)) return props.renderDefault(props)
  const list = (props.schemaType.options?.list || []).filter(
    (item) => typeof item === 'string' || item.value !== 'text',
  )
  return props.renderDefault({...props, schemaType: {...props.schemaType, options: {...props.schemaType.options, list}}})
}

/** Highlighted words show in the site's brown, in the editor as on the page. */
const Highlight = (props: {children?: unknown}) =>
  createElement('span', {style: {color: '#A05F3D'}}, props.children as never)

/**
 * media — one image, one video, or (on a duo side only) a heading and text, picked with the `kind` radio.
 * Only the fields matching `kind` are shown and checked.
 * Used for a project's preview and cover and for each side of a duo block.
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
          {title: 'Text', value: 'text'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      components: {input: KindInput},
      initialValue: 'image',
      validation: (rule) =>
        rule.required().custom((value, context) =>
          value === 'text' && !inDuo(context.path) ? 'Text is only available in a duo.' : true,
        ),
    }),
    defineField({
      name: 'image',
      type: 'responsiveImage',
      hidden: ({parent}) => parent?.kind !== 'image',
      validation: (rule) => rule.custom(onlyFor('image', (value) => validateResponsiveImage(value as never))),
    }),
    defineField({
      name: 'video',
      type: 'responsiveVideo',
      hidden: ({parent}) => parent?.kind !== 'video',
      validation: (rule) => rule.custom(onlyFor('video', (value) => validateResponsiveVideo(value as never))),
    }),
    defineField({
      name: 'heading',
      type: 'string',
      description: 'Optional. Shown in brown, underlined, above the text.',
      hidden: ({parent}) => parent?.kind !== 'text',
    }),
    defineField({
      name: 'text',
      type: 'array',
      description: 'Select words and click the highlighter to make them brown.',
      hidden: ({parent}) => parent?.kind !== 'text',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [{title: 'Highlight', value: 'highlight', icon: () => '🖍', component: Highlight}],
            annotations: [linkAnnotation],
          },
        }),
      ],
      validation: (rule) =>
        rule.custom(onlyFor('text', (value) => (Array.isArray(value) && value.length ? true : 'Add some text.'))),
    }),
  ],
  preview: {
    select: {kind: 'kind', image: 'image.image', alt: 'image.alt', heading: 'heading'},
    prepare: ({kind, image, alt, heading}) => ({
      title: kind === 'video' ? 'Video' : kind === 'text' ? heading || 'Text' : alt || 'Image',
      media: kind === 'image' ? image : undefined,
    }),
  },
})

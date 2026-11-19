import type {StructureResolver} from 'sanity/structure'

/**
 * Singleton document types: each exists exactly once, with its document ID equal to its type name.
 */
export const singletonTypes = new Set(['workPage'])

/**
 * Studio sidebar: the Work page singleton pinned at the top, then the list of projects.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Work page')
        .id('workPage')
        .schemaType('workPage')
        .child(S.document().schemaType('workPage').documentId('workPage').title('Work page')),
      S.divider(),
      S.documentTypeListItem('project').title('Projects'),
    ])

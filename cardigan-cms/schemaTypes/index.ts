import {project} from './documents/project'
import {workPage} from './documents/workPage'
import {responsiveImage} from './objects/responsiveImage'
import {responsiveVideo} from './objects/responsiveVideo'
import {media} from './objects/media'
import {textBlock} from './objects/textBlock'
import {imageBlock} from './objects/imageBlock'
import {videoBlock} from './objects/videoBlock'
import {duoBlock} from './objects/duoBlock'
import {workRow} from './objects/workRow'

/**
 * Every schema type registered with the Studio: documents first, then reusable objects.
 */
export const schemaTypes = [
  project,
  workPage,
  responsiveImage,
  responsiveVideo,
  media,
  textBlock,
  imageBlock,
  videoBlock,
  duoBlock,
  workRow,
]

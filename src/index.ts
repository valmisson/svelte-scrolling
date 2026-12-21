export { default as scrollRef } from './actions/ScrollRef.js'
export { default as scrollTo } from './actions/ScrollTo.js'
export {
  scrollBottom,
  scrollElement,
  scrollLeft,
  scrollPosition,
  scrollRight,
  scrollTop
} from './functions/scrolling.js'
export { default as setGlobalOptions } from './internal/globalOptions.js'
export type {
  Coord,
  GlobalOptions,
  HooksOptions,
  ScrollToOptions
} from './types/options.js'

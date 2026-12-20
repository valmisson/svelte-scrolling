import { get } from 'svelte/store'
import { getGlobalOptions } from '#internal/globalOptions'
import scrolling from '#shared/scrolling'
import {
  assignDefined,
  getElement,
  getPosition,
  normalizeReference,
  sanitize
} from '#shared/utils'
import { elements } from '#store/index'
import type { ScrollToOptions } from '#types/options'

// handle with scrolling
const handle = async (
  event: Event,
  options: ScrollToOptions
): Promise<void> => {
  if (!options.passive) event.preventDefault()

  const { ref, onDone, onStart } = options

  const duration = options.duration!
  const offset = options.offset!
  const easing = options.easing!

  const element = getElement(get(elements), ref)

  if (!element) {
    throw new Error(`Element reference '${ref}' not found`)
  }

  const endPosition = getPosition(element)

  onStart?.({ element, offset, duration, endPosition })

  const completed = await scrolling(endPosition, { duration, offset, easing })

  if (completed) {
    onDone?.({ element, offset, duration, endPosition })
  }
}

/**
 * Listens for click events and scrolls to elements with smooth animation
 *
 * @param options - The element reference or global options
 */

const scrollTo = (node: HTMLElement, options: string | ScrollToOptions) => {
  if (!options) {
    throw new Error('scrollTo require a options')
  }

  let opts: ScrollToOptions = {
    ref: '',
    ...getGlobalOptions()
  }

  if (typeof options === 'string') {
    opts.ref = options
  } else {
    opts = assignDefined(opts, options)
  }

  if (!opts.ref || !sanitize(opts.ref)) {
    throw new Error('scrollTo require a reference')
  }

  if (node instanceof HTMLAnchorElement) {
    node.href = `#${normalizeReference(opts.ref)}`
  }

  if (node instanceof HTMLAnchorElement === false) {
    node.style.cursor = 'pointer'
  }

  const _handler = (event: MouseEvent) => handle(event, opts)

  node.addEventListener('click', _handler, { passive: opts.passive })

  return {
    destroy() {
      node.removeEventListener('click', _handler)
    }
  }
}

export default scrollTo

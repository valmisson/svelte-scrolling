import { get } from 'svelte/store'
import scrolling from '#shared/scrolling'
import {
  assignDefined,
  getElement,
  getPosition,
  normalizeReference
} from '#shared/utils'
import { elements, globalOptions } from '#store/index'
import type { GlobalOptions, ScrollToOptions } from '#types/options'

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

const parseActionOptions = (
  options: string | ScrollToOptions
): { actionOptions: ScrollToOptions; normalizedRef: string } => {
  if (!options) {
    throw new Error('scrollTo require a options')
  }

  const actionOptions: ScrollToOptions =
    typeof options === 'string' ? { ref: options } : { ...options }
  const normalizedRef = actionOptions.ref
    ? normalizeReference(actionOptions.ref)
    : ''

  if (!normalizedRef) {
    throw new Error('scrollTo require a reference')
  }

  return { actionOptions, normalizedRef }
}

/**
 * Listens for click events and scrolls to elements with smooth animation
 *
 * @param options - The element reference or global options
 */

const scrollTo = (node: HTMLElement, options: string | ScrollToOptions) => {
  const initial = parseActionOptions(options)
  let actionOptions = initial.actionOptions

  if (node instanceof HTMLAnchorElement) {
    node.href = `#${initial.normalizedRef}`
  } else {
    node.style.cursor = 'pointer'
  }

  let opts: ScrollToOptions
  let listenerPassive: boolean | undefined

  const _handler = (event: MouseEvent) => handle(event, opts)

  const applyOptions = (current: GlobalOptions) => {
    opts = assignDefined({ ...current, ref: actionOptions.ref }, actionOptions)

    const nextPassive = Boolean(opts.passive)

    if (listenerPassive !== nextPassive) {
      if (listenerPassive !== undefined) {
        node.removeEventListener('click', _handler)
      }

      node.addEventListener('click', _handler, { passive: nextPassive })
      listenerPassive = nextPassive
    }
  }

  const unsubscribe = globalOptions.subscribe(applyOptions)

  return {
    update(newOptions: string | ScrollToOptions) {
      const parsed = parseActionOptions(newOptions)

      actionOptions = parsed.actionOptions

      if (node instanceof HTMLAnchorElement) {
        node.href = `#${parsed.normalizedRef}`
      }

      applyOptions(get(globalOptions))
    },
    destroy() {
      unsubscribe()
      node.removeEventListener('click', _handler)
    }
  }
}

export default scrollTo

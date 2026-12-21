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

const isModifiedClick = (event: MouseEvent): boolean =>
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey ||
  event.button !== 0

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
 * Listens for click events and scrolls to the referenced element with smooth animation.
 *
 * @param node - The trigger element
 * @param options - The target element reference or scroll options (`{ ref, ... }`)
 */
const scrollTo = (node: HTMLElement, options: string | ScrollToOptions) => {
  const initial = parseActionOptions(options)
  const isAnchor = node instanceof HTMLAnchorElement
  let actionOptions = initial.actionOptions

  if (isAnchor) {
    node.href = `#${initial.normalizedRef}`
  } else {
    node.style.cursor = 'pointer'
  }

  let opts: ScrollToOptions
  let listenerPassive: boolean | undefined

  const _handler = (event: MouseEvent) => {
    if (isAnchor && isModifiedClick(event)) return

    return handle(event, opts)
  }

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

      if (isAnchor) {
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

import { get } from 'svelte/store'
import { mergeGlobalOptions } from '#internal/globalOptions'
import scrolling from '#shared/scrolling'
import { getElement, getPosition, normalizeReference } from '#shared/utils'
import { elements } from '#store/index'
import type { Coord, GlobalOptions, ScrollAxis } from '#types/options'

// Scroll to coordinates, optionally restricting the offset to a single axis.
const scrollToPosition = async (
  endPosition: Coord,
  options?: Partial<GlobalOptions>,
  axis?: ScrollAxis
): Promise<void> => {
  const _options = mergeGlobalOptions(options)
  const { duration, offset, onStart, onDone } = _options

  onStart?.({ offset, duration, endPosition })

  const completed = await scrolling(endPosition, _options, axis)

  if (completed) {
    onDone?.({ offset, duration, endPosition })
  }
}

/**
 * Scroll to a position on the page.
 *
 * @param position - Target vertical `y` offset (scrolls to `{ x: 0, y }`) or `{ x, y }` coordinates
 * @param options - Optional overrides for global options
 */
export const scrollPosition = async (
  position: Coord | number,
  options?: Partial<GlobalOptions>
): Promise<void> => {
  if (typeof position === 'number') {
    if (!Number.isFinite(position)) {
      throw new Error('scrollPosition require a position value valid')
    }

    await scrollToPosition({ x: 0, y: position }, options, 'y')
    return
  }

  if (
    !position ||
    typeof position !== 'object' ||
    !Number.isFinite(position.x) ||
    !Number.isFinite(position.y)
  ) {
    throw new Error('scrollPosition require a position value valid')
  }

  await scrollToPosition(position, options)
}

/**
 * Scroll to an element registered with `scrollRef` or matched by `id`.
 *
 * @param reference - The element reference or `id` (with or without a leading `#`)
 * @param options - Optional overrides for global options
 */
export const scrollElement = async (
  reference: string,
  options?: Partial<GlobalOptions>
): Promise<void> => {
  if (
    !reference ||
    typeof reference !== 'string' ||
    !normalizeReference(reference)
  ) {
    throw new Error('scrollElement require a reference valid')
  }

  const elementsList = get(elements)
  const element = getElement(elementsList, reference)

  if (!element) {
    throw new Error(`Element reference '${reference}' not found`)
  }

  const endPosition = getPosition(element)
  const { onStart, onDone } = mergeGlobalOptions(options)

  await scrollPosition(endPosition, {
    ...options,
    onStart: hookOptions => onStart?.({ ...hookOptions, element }),
    onDone: hookOptions => onDone?.({ ...hookOptions, element })
  })
}

/**
 * Scroll to the top of the page, preserving the horizontal scroll position.
 *
 * @param options - Optional overrides for global options
 */
export const scrollTop = async (
  options?: Partial<GlobalOptions>
): Promise<void> => {
  await scrollToPosition({ x: window.scrollX, y: 0 }, options, 'y')
}

/**
 * Scroll to the bottom of the page, preserving the horizontal scroll position.
 *
 * @param options - Optional overrides for global options
 */
export const scrollBottom = async (
  options?: Partial<GlobalOptions>
): Promise<void> => {
  const body = document.body
  const html = document.documentElement

  const documentHeight = Math.max(
    body.scrollHeight,
    body.offsetHeight,
    html.scrollHeight,
    html.clientHeight,
    html.offsetHeight
  )

  const endPosition = {
    x: window.scrollX,
    y: Math.max(0, documentHeight - html.clientHeight)
  }

  await scrollToPosition(endPosition, options, 'y')
}

/**
 * Scroll to the left edge of the page, preserving the vertical scroll position.
 *
 * @param options - Optional overrides for global options
 */
export const scrollLeft = async (
  options?: Partial<GlobalOptions>
): Promise<void> => {
  await scrollToPosition({ x: 0, y: window.scrollY }, options, 'x')
}

/**
 * Scroll to the right edge of the page, preserving the vertical scroll position.
 *
 * @param options - Optional overrides for global options
 */
export const scrollRight = async (
  options?: Partial<GlobalOptions>
): Promise<void> => {
  const body = document.body
  const html = document.documentElement

  const documentWidth = Math.max(
    body.scrollWidth,
    body.offsetWidth,
    html.scrollWidth,
    html.clientWidth,
    html.offsetWidth
  )

  const endPosition = {
    x: Math.max(0, documentWidth - html.clientWidth),
    y: window.scrollY
  }

  await scrollToPosition(endPosition, options, 'x')
}

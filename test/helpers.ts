import { vi } from 'vitest'
import setGlobalOptions, { getGlobalOptions } from '#internal/globalOptions'

const defaultOptions = { ...getGlobalOptions() }

export const linear = (t: number): number => t

// Replaces `requestAnimationFrame`, `cancelAnimationFrame` and `performance`
// with fake timers, so the tests control the animation clock instead of
// waiting for real frames.
export const useFakeClock = (): void => {
  vi.useFakeTimers({
    toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance']
  })
}

// Runs every pending animation frame, until the animation ends.
export const runAnimation = async (): Promise<void> => {
  await vi.runAllTimersAsync()
}

// Makes the page scrollable on both axes, with no body margin, so element
// positions match page coordinates.
export const createPage = (): void => {
  document.body.style.margin = '0'

  const spacer = document.createElement('div')
  spacer.style.width = '5000px'
  spacer.style.height = '5000px'

  document.body.append(spacer)
}

export const createTarget = (
  top: number,
  left = 0,
  id?: string
): HTMLElement => {
  const element = document.createElement('div')

  element.style.position = 'absolute'
  element.style.top = `${top}px`
  element.style.left = `${left}px`
  element.style.width = '10px'
  element.style.height = '10px'

  if (id) element.id = id

  document.body.append(element)

  return element
}

export const createNestedTarget = (
  containerTop: number,
  containerLeft = 0,
  targetTop = 0,
  targetLeft = 0,
  id?: string
): HTMLElement => {
  const container = document.createElement('div')

  container.style.position = 'relative'
  container.style.top = `${containerTop}px`
  container.style.left = `${containerLeft}px`
  container.style.width = '100px'
  container.style.height = '100px'

  const element = document.createElement('div')

  element.style.position = 'absolute'
  element.style.top = `${targetTop}px`
  element.style.left = `${targetLeft}px`
  element.style.width = '10px'
  element.style.height = '10px'

  if (id) element.id = id

  container.append(element)
  document.body.prepend(container)

  return element
}

export const resetPage = (): void => {
  document.body.replaceChildren()
  document.documentElement.style.scrollBehavior = ''
  window.scroll(0, 0)
}

export const maxScroll = () => {
  const html = document.documentElement

  return {
    x: html.scrollWidth - html.clientWidth,
    y: html.scrollHeight - html.clientHeight
  }
}

// Global options are shared by every test in a file: restore the defaults
// after a test changes them.
export const resetGlobalOptions = (): void => {
  setGlobalOptions({ ...defaultOptions })
}

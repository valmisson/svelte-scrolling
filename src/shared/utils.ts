import type { Coord } from '#types/options'
import type { ElementReference } from '#types/reference'

export const sanitize = (hash: string): string => {
  return hash.replace(/[^A-Z0-9]/gi, '').toLowerCase()
}

export const normalizeReference = (reference: string): string => {
  return reference.replace(/^#/, '')
}

export const getElement = (
  elementsList: Array<ElementReference>,
  reference: string
): HTMLElement | null => {
  const sanitizedReference = sanitize(reference)
  const element = elementsList.find(el => {
    return el.reference === sanitizedReference
  })

  if (element) {
    return element.node
  }

  const rawReference = normalizeReference(reference)

  return (
    document.getElementById(rawReference) ??
    document.getElementById(sanitizedReference)
  )
}

export const getPosition = (element: HTMLElement): Coord => {
  return { y: element.offsetTop, x: element.offsetLeft }
}

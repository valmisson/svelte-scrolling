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
  const { left, top } = element.getBoundingClientRect()

  return {
    x: left + window.scrollX,
    y: top + window.scrollY
  }
}

// Copy the keys a caller actually set, so an explicit `undefined` from a
// forwarded optional prop does not overwrite a default or global value.
export const assignDefined = <T extends object>(
  target: T,
  source?: Partial<T>
): T => {
  if (!source) return target

  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      ;(target as Record<string, unknown>)[key] = value
    }
  }

  return target
}

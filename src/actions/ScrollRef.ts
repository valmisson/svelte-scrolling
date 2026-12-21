import { normalizeReference, sanitize } from '#shared/utils'
import { elements } from '#store/index'

const parseReference = (reference: string): string => {
  const normalizedReference = reference ? normalizeReference(reference) : ''

  if (!normalizedReference) {
    throw new Error('scrollRef require a reference')
  }

  return sanitize(normalizedReference) || normalizedReference
}

/**
 * Registers an element reference so `scrollTo` and `scrollElement` can scroll to it.
 *
 * @param node - The DOM element to reference
 * @param reference - The reference name (with or without a leading `#`)
 */
const scrollRef = (node: HTMLElement, reference: string) => {
  let entry = {
    node,
    reference: parseReference(reference)
  }

  elements.update(list => [...list, entry])

  return {
    update(newReference: string) {
      const nextReference = parseReference(newReference)

      if (nextReference === entry.reference) {
        return
      }

      const previousEntry = entry
      entry = { node, reference: nextReference }

      elements.update(list =>
        list.map(item => (item === previousEntry ? entry : item))
      )
    },
    destroy() {
      elements.update(list => list.filter(item => item !== entry))
    }
  }
}

export default scrollRef

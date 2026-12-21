import { normalizeReference, sanitize } from '#shared/utils'
import { elements } from '#store/index'

/**
 * Adds a reference to the elements that `scrollTo` should scroll
 *
 * @param reference - The reference element
 */

const scrollRef = (node: HTMLElement, reference: string) => {
  const normalizedReference = reference ? normalizeReference(reference) : ''

  if (!normalizedReference) {
    throw new Error('scrollRef require a reference')
  }

  const entry = {
    node,
    reference: sanitize(normalizedReference) || normalizedReference
  }

  elements.update(list => [...list, entry])

  return {
    destroy() {
      elements.update(list => list.filter(item => item !== entry))
    }
  }
}

export default scrollRef

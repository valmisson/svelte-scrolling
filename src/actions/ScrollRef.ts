import { sanitize } from '#shared/utils'
import { elements } from '#store/index'

/**
 * Adds a reference to the elements that `scrollTo` should scroll
 *
 * @param reference - The reference element
 */

const scrollRef = (node: HTMLElement, reference: string) => {
  if (!reference) {
    throw new Error('scrollRef require a reference')
  }

  const entry = {
    node,
    reference: sanitize(reference)
  }

  elements.update(list => [...list, entry])

  return {
    destroy() {
      elements.update(list => list.filter(item => item !== entry))
    }
  }
}

export default scrollRef

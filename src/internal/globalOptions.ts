import { get } from 'svelte/store'
import { assignDefined } from '#shared/utils'
import { globalOptions } from '#store/index'
import type { GlobalOptions } from '#types/options'

export const getGlobalOptions = (): GlobalOptions => {
  return { ...get(globalOptions) }
}

export const mergeGlobalOptions = (
  options?: Partial<GlobalOptions>
): GlobalOptions => {
  return assignDefined(getGlobalOptions(), options)
}

/**
 * Override global options
 *
 * @param options - The global options
 */

const setGlobalOptions = (options: Partial<GlobalOptions>): void => {
  globalOptions.update(current => assignDefined({ ...current }, options))
}

export default setGlobalOptions

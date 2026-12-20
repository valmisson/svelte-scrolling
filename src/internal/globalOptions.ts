import { get } from 'svelte/store'
import { assignDefined } from '#shared/utils'
import { globalOptions } from '#store/index'
import type { GlobalOptions } from '#types/options'

const globalOpts = get(globalOptions)

export const getGlobalOptions = (): GlobalOptions => {
  return globalOpts
}

export const mergeGlobalOptions = (options?: Partial<GlobalOptions>) => {
  return assignDefined({ ...globalOpts }, options)
}

/**
 * Override global options
 *
 * @param options - The global options
 */

const setGlobalOptions = (options: Partial<GlobalOptions>): void => {
  globalOptions.update(() => assignDefined(globalOpts, options))
}

export default setGlobalOptions

import ansis from 'ansis'

import type {Validator} from './server-types'

export function formatBalance(luna: number) {
  return `${luna / 1e5} NIM`
}

/** Whether a validator is active, deactivating, inactive or retired at the given block */
export function formatValidatorState(validator: Validator, blockNumber: number): string {
  if (validator.retired) return ansis.red('retired')
  if (validator.inactivityFlag === undefined || validator.inactivityFlag === null) return ansis.green('active')
  return blockNumber < validator.inactivityFlag
    ? ansis.yellow(`deactivating (inactive from #${validator.inactivityFlag})`)
    : ansis.yellow(`inactive (since #${validator.inactivityFlag})`)
}

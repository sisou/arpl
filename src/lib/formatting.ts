import ansis from 'ansis'

import type {Validator} from './server-types.js'

export function formatBalance(luna: number) {
  return `${luna / 1e5} NIM`
}

/** Whether a validator is active, deactivating, inactive or retired at the given block */
export function validatorState(validator: Validator, blockNumber: number): string {
  if (validator.retired) return 'retired'
  if (validator.inactivityFlag === undefined || validator.inactivityFlag === null) return 'active'
  return blockNumber < validator.inactivityFlag
    ? `deactivating (inactive from #${validator.inactivityFlag})`
    : `inactive (since #${validator.inactivityFlag})`
}

/** Like validatorState, colored */
export function formatValidatorState(validator: Validator, blockNumber: number): string {
  const state = validatorState(validator, blockNumber)
  if (validator.retired) return ansis.red(state)
  if (state === 'active') return ansis.green(state)
  return ansis.yellow(state)
}

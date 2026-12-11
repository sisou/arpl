import ansis from 'ansis'

import type {Validator} from '../../lib/server-types'

import {formatBalance} from '../../lib/formatting'
import {RpcCommand} from '../../lib/rpc-command'

export default class ValidatorStatus extends RpcCommand {
  static description = 'Show the status of the validator run by the node'

  async run() {
    const {flags} = await this.parse(ValidatorStatus)

    let address: string
    try {
      const {data, metadata} = await this.call<string>('getAddress')
      address = data
      this.showMetadataIfRequested(metadata, flags, 'getAddress')
    } catch (error) {
      this.error(`Node does not run a validator: ${(error as Error).message}`)
    }

    const [
      {data: elected},
      {data: synced},
      {data: validator},
      {data: blockNumber},
    ] = await Promise.all([
      this.call<boolean>('isValidatorElected'),
      this.call<boolean>('isValidatorSynced'),
      this.call<Validator>('getValidatorByAddress', [address]).catch(() => ({data: null})),
      this.call<number>('getBlockNumber'),
    ])

    this.log(`Address: ${address}`)
    this.log(`Synced: ${synced ? ansis.green('yes') : ansis.yellow('no')}`)
    this.log(`Elected: ${elected ? ansis.green('yes') : ansis.yellow('no')}`)

    if (!validator) {
      this.log(`State: ${ansis.yellow('not registered')}`)
      return
    }

    this.log(`State: ${this.formatState(validator, blockNumber)}`)
    if (validator.jailedFrom !== undefined && validator.jailedFrom !== null) {
      const {data: releaseBlock} = await this.call<number>('getBlockAfterJail', [validator.jailedFrom])
      if (blockNumber < releaseBlock) {
        this.log(`Jailed: ${ansis.red(`yes, since #${validator.jailedFrom}, released at #${releaseBlock}`)}`)
      }
    }

    this.log(`Balance: ${formatBalance(validator.balance)}`)
    this.log(`Stakers: ${validator.numStakers}`)
  }

  private formatState(validator: Validator, blockNumber: number): string {
    if (validator.retired) return ansis.red('retired')
    if (validator.inactivityFlag === undefined || validator.inactivityFlag === null) return ansis.green('active')
    return blockNumber < validator.inactivityFlag
      ? ansis.yellow(`deactivating (inactive from #${validator.inactivityFlag})`)
      : ansis.yellow(`inactive (since #${validator.inactivityFlag})`)
  }
}

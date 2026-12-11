import type {RpcResponse, Validator} from '../../lib/server-types.js'

import {validatorState} from '../../lib/formatting.js'
import {RpcCommand} from '../../lib/rpc-command.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class ValidatorDangerouslyGetAll extends RpcCommand {
  static description = `List all validators in the staking contract (largest stake first)

This iterates over all validators on the node, which is very expensive and can take a while.
Use stake:list for only the currently active validators.`

  static flags = {
    ...tableFlags,
  }

  async run() {
    const {flags} = await this.parse(ValidatorDangerouslyGetAll)

    // Wait at least a minute for this expensive call (the timeout only applies in the REPL)
    const [{data: validators, metadata}, {data: blockNumber}] = await Promise.all([
      this.$rpc.call('getValidators', [], Math.max(flags.timeout, 60_000)) as Promise<RpcResponse<Validator[]>>,
      this.call<number>('getBlockNumber'),
    ])

    printTable(line => {
      this.log(line)
    }, validators.toSorted((a, b) => b.balance - a.balance), {
      address: {},
      balance: {
        get: validator => flags.output ? validator.balance / 1e5 : `${validator.balance / 1e5} NIM`,
      },
      numStakers: {
        header: 'Stakers',
      },
      state: {
        get: validator => validatorState(validator, blockNumber),
      },
      jailedFrom: {
        extended: true,
        get: validator => validator.jailedFrom ?? '',
        header: 'Jailed from',
      },
      rewardAddress: {
        extended: true,
        header: 'Reward address',
      },
      signalData: {
        extended: true,
        get: validator => validator.signalData ?? '',
        header: 'Signal data',
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

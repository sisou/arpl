import type {RpcResponse, Staker} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class ValidatorDangerouslyGetStakers extends RpcCommand {
  static args = {
    validator_address: stringArg({
      description: 'Address of the validator',
      required: true,
    }),
  }

  static description = `List the stakers delegating to a validator (largest stake first)

This iterates over all stakers on the node, which is very expensive and can take a while.`

  static flags = {
    ...tableFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorDangerouslyGetStakers)

    // Wait at least a minute for this expensive call (the timeout only applies in the REPL)
    const {data: stakers, metadata} = await this.$rpc.call('getStakersByValidatorAddress',
      [args.validator_address],
      Math.max(flags.timeout, 60_000),
    ) as RpcResponse<Staker[]>

    const nim = (luna: number) => flags.output ? luna / 1e5 : `${luna / 1e5} NIM`

    printTable(line => {
      this.log(line)
    }, stakers.toSorted((a, b) => b.balance - a.balance), {
      address: {},
      balance: {
        get: staker => nim(staker.balance),
        header: 'Active',
      },
      inactiveBalance: {
        get: staker => nim(staker.inactiveBalance),
        header: 'Inactive',
      },
      inactiveFrom: {
        extended: true,
        get: staker => staker.inactiveFrom ?? '',
        header: 'Inactive from',
      },
      retiredBalance: {
        get: staker => nim(staker.retiredBalance),
        header: 'Retired',
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

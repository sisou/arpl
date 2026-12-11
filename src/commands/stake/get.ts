import {Flags} from '@oclif/core'

// import {formatBalance} from '../../lib/formatting'
import type {BlockchainState, Staker} from '../../lib/server-types'

// import chalk from 'chalk'
import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class StakeGet extends RpcCommand {
  static aliases = ['staker:get']

  static args = {
    staker_address: stringArg({
      description: 'Address of staker to show information for',
      required: true,
    }),
  }

  static description = 'Show information for a staker'

  static flags = {
    plain: Flags.boolean({
      description: 'Display plain command output',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(StakeGet)

    const {data: staker, metadata} = await this.call<BlockchainState<Staker>>('getStakerByAddress',
      [args.staker_address],
    )

    // if (flags.plain) {
    console.dir(staker, {depth: Infinity, maxArrayLength: Infinity})
    //   return
    // }
    this.showMetadataIfRequested(metadata, flags)
  }
}

import type {BlockchainState, Staker} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class StakeGet extends RpcCommand {
  static args = {
    staker_address: stringArg({
      description: 'Address of staker to show information for',
      required: true,
    }),
  }

  static description = 'Show information for a staker'

  async run() {
    const {args, flags} = await this.parse(StakeGet)

    const {data: staker, metadata} = await this.call<BlockchainState<Staker>>('getStakerByAddress',
      [args.staker_address],
    )

    console.dir(staker, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

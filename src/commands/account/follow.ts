import {Args} from '@oclif/core'

import type {AppliedBlockLog, RevertedBlockLog} from '../../lib/server-types'

import {type Socket} from '../../lib/rpc'
import {RpcCommand} from '../../lib/rpc-command'

export default class AccountFollow extends RpcCommand {
  static args = {
    address: Args.string({
      description: 'Address of the account to follow',
      required: true,
    }),
  }

  static description = 'Stream account events live'

  async run() {
    const {args, flags} = await this.parse(AccountFollow)

    // Throws when not in REPL
    const {data: subscriptionId, metadata} = await this.call<number>('subscribeForLogsByAddressesAndTypes',
      [[args.address], []],
    )
    this.log('Subscribed to account events')
    this.showMetadataIfRequested(metadata, flags);

    (this.$rpc as Socket).onSubscription<AppliedBlockLog | RevertedBlockLog>(
      'subscribeForLogsByAddressesAndTypes',
      subscriptionId,
      ({data: blockLog, metadata: logMetadata}) => {
        console.dir(blockLog, {depth: Infinity})
        this.showMetadataIfRequested(logMetadata, flags, 'Account subscription')
      },
    )
  }
}

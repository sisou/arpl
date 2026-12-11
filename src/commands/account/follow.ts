import type {AppliedBlockLog, RevertedBlockLog} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountFollow extends RpcCommand {
  static args = {
    address: stringArg({
      description: 'Address of the account to follow',
      required: true,
    }),
  }

  static description = 'Stream account events live'

  async run() {
    const {args, flags} = await this.parse(AccountFollow)
    const socket = this.socket()

    const {data: subscriptionId, metadata} = await this.call<number>('subscribeForLogsByAddressesAndTypes',
      [[args.address], []],
    )
    this.log('Subscribed to account events')
    this.showMetadataIfRequested(metadata, flags);

    socket.onSubscription<AppliedBlockLog | RevertedBlockLog>(
      'subscribeForLogsByAddressesAndTypes',
      subscriptionId,
      ({data: blockLog, metadata: logMetadata}) => {
        console.dir(blockLog, {depth: Infinity})
        this.showMetadataIfRequested(logMetadata, flags, 'Account subscription')
      },
    )
  }
}

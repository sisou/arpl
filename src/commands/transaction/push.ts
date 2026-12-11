import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class TransactionPush extends RpcCommand {
  static aliases = ['tx:push']

  static args = {
    transaction: stringArg({
      description: 'Serialized transaction, hex-encoded (e.g. from a command run with --dry)',
      required: true,
    }),
  }

  static description = 'Send a serialized transaction to the network'

  static flags = {
    'high-priority': Flags.boolean({
      description: 'Push into the mempool with high priority (requires a node with a mempool)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(TransactionPush)

    const method = flags['high-priority'] ? 'pushHighPriorityTransaction' : 'sendRawTransaction'
    const {data: hash, metadata} = await this.call<string>(method, [args.transaction])

    this.log(`Transaction sent: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

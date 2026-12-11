import {Flags} from '@oclif/core'

import type {RpcResponse} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class TransactionPush extends RpcCommand {
  static aliases = ['tx:push']

  static args = {
    transaction: stringArg({
      description: 'Serialized transaction, hex-encoded (e.g. from a command run with --dry)',
      required: true,
    }),
  }

  static description = `Send a serialized transaction to the network

The node's mempool checks the transaction first, so invalid transactions are rejected right away.
Nodes without a mempool only broadcast it.`

  static flags = {
    'high-priority': Flags.boolean({
      description: 'Push into the mempool with high priority (requires a node with a mempool)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(TransactionPush)

    let response: RpcResponse<string>
    if (flags['high-priority']) {
      response = await this.call<string>('pushHighPriorityTransaction', [args.transaction])
    } else {
      try {
        response = await this.call<string>('pushTransaction', [args.transaction])
      } catch (error) {
        // Nodes without a mempool can only broadcast the transaction, without checking it
        if (!/Method not found|Method does not exist/v.test((error as Error).message)) throw error
        response = await this.call<string>('sendRawTransaction', [args.transaction])
      }
    }

    this.log(`Transaction sent: ${response.data}`)
    this.showMetadataIfRequested(response.metadata, flags)
  }
}

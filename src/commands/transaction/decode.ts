import {RpcCommand, stringArg} from '../../lib/rpc-command.js'
import {type Transaction} from '../../lib/server-types.js'

export default class TransactionDecode extends RpcCommand {
  static aliases = ['tx:decode']

  static args = {
    transaction: stringArg({
      description: 'Serialized transaction, hex-encoded (e.g. from a command run with --dry)',
      required: true,
    }),
  }

  static description = 'Show the contents of a serialized transaction'

  async run() {
    const {args, flags} = await this.parse(TransactionDecode)

    const {data: transaction, metadata} = await this.call<Transaction>('getRawTransactionInfo', [args.transaction])

    console.dir(transaction, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

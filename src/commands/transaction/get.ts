import {RpcCommand, stringArg} from '../../lib/rpc-command'
import {type Transaction} from '../../lib/server-types'

export default class TransactionGet extends RpcCommand {
  static aliases = ['tx:get']

  static args = {
    hash: stringArg({
      description: 'Transaction hash of the transaction to get',
      required: true,
    }),
  }

  static description = 'Show transaction information, also for transactions still in the mempool'

  async run() {
    const {args, flags} = await this.parse(TransactionGet)

    let response
    try {
      response = await this.call<Transaction>('getTransactionByHash', [args.hash])
    } catch (error) {
      // Not (yet) included in a block: look for it in the mempool
      response = await this.call<Transaction>('getTransactionFromMempool', [args.hash]).catch(() => {
        throw error
      })
      this.log('Pending in mempool')
    }

    const {data: transaction, metadata} = response
    console.dir(transaction, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

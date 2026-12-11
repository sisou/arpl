import {Args, Flags} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'
import {type ExecutedTransaction} from '../../lib/server-types.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class BlockTransactions extends RpcCommand {
  static aliases = ['block:txs']

  static args = {
    number: Args.integer({
      description: 'Block number (or batch number with --batch)',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = 'List the transactions of a block or batch, including reward transactions'

  static flags = {
    batch: Flags.boolean({
      description: 'List the transactions of a whole batch',
    }),
    ...tableFlags,
  }

  async run() {
    const {args, flags} = await this.parse(BlockTransactions)

    const method = flags.batch ? 'getTransactionsByBatchNumber' : 'getTransactionsByBlockNumber'
    const {data: transactions, metadata} = await this.call<ExecutedTransaction[]>(method, [args.number])

    printTable(line => {
      this.log(line)
    }, transactions, {
      blockNumber: {
        extended: !flags.batch,
        header: 'Block',
      },
      timestamp: {
        extended: true,
        get(tx) {
          const date = new Date(tx.timestamp)
          if (flags.output) return date.toJSON()
          return date.toLocaleString()
        },
        header: 'Date',
      },
      hash: {},
      from: {},
      to: {},
      value: {
        get(tx) {
          if (flags.output) return tx.value / 1e5
          return `${tx.value / 1e5} NIM`
        },
      },
      fee: {},
      executionResult: {
        get: tx => tx.executionResult ? 'ok' : 'failed',
        header: 'Result',
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

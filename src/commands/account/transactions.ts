import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'
import {type ExecutedTransaction} from '../../lib/server-types.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class AccountTransactions extends RpcCommand {
  static aliases = ['account:txs']

  static args = {
    address: stringArg({
      description: 'Address to display transactions for',
      required: true,
    }),
  }

  static description = 'List transactions for an address (newest first)'

  static flags = {
    max: Flags.integer({
      description: 'Max number of transactions to return',
      async parse(input) {
        const max = parseInt(input, 10)
        if (max < 1 || max > (2 ** 16) - 1) throw new Error('--max must be between 1 and 65535 (u16)')
        return max
      },
    }),
    startAt: Flags.string({
      description: 'Transaction hash to start at, used for paging',
    }),
    ...tableFlags,
  }

  async run() {
    const {args, flags} = await this.parse(AccountTransactions)

    const {data: transactions, metadata} = await this.call<ExecutedTransaction[]>(
      'getTransactionsByAddress',
      [
        args.address,
        flags.max || null,
        flags.startAt || null,
      ],
    )

    printTable(line => {
      this.log(line)
    }, transactions, {
      blockNumber: {
        header: 'Block',
        extended: true,
      },
      timestamp: {
        header: 'Date',
        get(tx) {
          const date = new Date(tx.timestamp)
          if (flags.output) return date.toJSON()
          return date.toLocaleString()
        },
      },
      // TODO: add timeAgo field when not --extended?
      hash: {
        extended: true,
      },
      from: {},
      to: {},
      value: {
        get(tx) {
          const nim = tx.value / 1e5 * (tx.from === args.address ? -1 : 1)
          if (flags.output) return nim
          return `${nim} NIM`
        },
      },
      fee: {
        extended: true,
      },
      confirmations: {
        extended: true,
      },
      data: {
        extended: true,
        get: tx => tx.recipientData,
        // TODO: Try to decode data into UTF8 message
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

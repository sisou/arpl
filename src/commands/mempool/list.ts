import {Flags} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'
import {type Transaction} from '../../lib/server-types.js'
import {printTable, tableFlags} from '../../lib/table.js'

type HashOrTx = {hash: string} | {tx: Transaction}

export default class MempoolList extends RpcCommand {
  static description = 'List the transactions in the mempool'

  static flags = {
    hashes: Flags.boolean({
      description: 'Only list transaction hashes',
    }),
    ...tableFlags,
  }

  async run() {
    const {flags} = await this.parse(MempoolList)

    const {data: content, metadata} = await this.call<HashOrTx[]>('mempoolContent', [!flags.hashes])

    if (flags.hashes) {
      for (const entry of content) {
        if ('hash' in entry) this.log(entry.hash)
      }
    } else {
      const transactions = content.flatMap(entry => 'tx' in entry ? [entry.tx] : [])
      printTable(line => {
        this.log(line)
      }, transactions, {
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
        validityStartHeight: {
          extended: true,
          header: 'Validity start',
        },
      }, {...flags})
    }

    this.showMetadataIfRequested(metadata, flags)
  }
}

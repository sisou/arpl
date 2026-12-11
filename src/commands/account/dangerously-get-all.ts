import type {Account, RpcResponse} from '../../lib/server-types.js'

import {RpcCommand} from '../../lib/rpc-command.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class AccountDangerouslyGetAll extends RpcCommand {
  static description = `List all accounts on the chain (largest balance first)

This iterates over all accounts on the node, which is extremely expensive and can take a long time.
Use account:list for the accounts stored in the node.`

  static flags = {
    ...tableFlags,
  }

  async run() {
    const {flags} = await this.parse(AccountDangerouslyGetAll)

    // Wait at least five minutes for this very expensive call (the timeout only applies in the REPL)
    const {data: accounts, metadata} = await this.$rpc.call('getAccounts', [], Math.max(flags.timeout, 300_000)) as
      RpcResponse<Account[]>

    printTable(line => {
      this.log(line)
    }, accounts.toSorted((a, b) => b.balance - a.balance), {
      address: {},
      type: {},
      balance: {
        get: account => flags.output ? account.balance / 1e5 : `${account.balance / 1e5} NIM`,
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

import {Args} from '@oclif/core'

import {formatBalance} from '../../lib/formatting'
import {RpcCommand} from '../../lib/rpc-command'
import {type Account, AccountType} from '../../lib/server-types'

export default class AccountGet extends RpcCommand {
  static args = {
    address: Args.string({
      description: 'Address of the account to display',
      required: true,
    }),
  }

  static description = 'Show account information'

  static flags = {}

  async run() {
    const {args, flags} = await this.parse(AccountGet)

    const {data: account, metadata} = await this.call<Account>('getAccountByAddress', [args.address])

    this.log(`Type: ${account.type}`)
    this.log(`Balance: ${formatBalance(account.balance)}`)
    if (account.type !== AccountType.BASIC) {
      console.dir(account, {depth: Infinity, maxArrayLength: Infinity})
    }

    this.showMetadataIfRequested(metadata, flags)
  }
}

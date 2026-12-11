import {Args} from '@oclif/core'
import {RpcCommand} from '../../lib/rpc-command'

export default class AccountLock extends RpcCommand {
  static description = 'Lock an account'

  static args = {
    address: Args.string({
      description: 'Address of the account to lock',
      required: true,
    }),
  }

  static flags = {
  }

  async run() {
    const {args, flags} = await this.parse(AccountLock)

    const {metadata} = await this.call('lockAccount', [args.address])

    this.log(`Account locked: ${args.address}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

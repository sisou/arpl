import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountRemove extends RpcCommand {
  static args = {
    address: stringArg({
      description: 'Address of the account to remove',
      required: true,
    }),
  }

  static description = `Remove an account from the node

This cannot be undone: the account can then only be recovered with its private key.`

  static flags = {
    yes: Flags.boolean({
      description: 'Confirm that the account should be removed',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(AccountRemove)

    if (!flags.yes) {
      this.error('Removing an account cannot be undone: it can then only be recovered with its private key. '
        + 'Run again with --yes to remove it.')
    }

    const {data: removed, metadata} = await this.call<boolean>('removeAccount', [args.address])

    this.log(removed ? `Account removed: ${args.address}` : `Account not found: ${args.address}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountUnlock extends RpcCommand {
  static args = {
    address: stringArg({
      description: 'Address of the account to unlock',
      required: true,
    }),
  }

  static description = 'Unlock an account'

  static flags = {
    password: Flags.string({
      default: '',
      description: 'Password to decrypt the key',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(AccountUnlock)

    const {metadata} = await this.call('unlockAccount',
      [args.address, flags.password || null, /* duration */ null],
    )

    this.log(`Account unlocked: ${args.address}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

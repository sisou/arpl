import {Args, Flags} from '@oclif/core'
import {RpcCommand} from '../../lib/rpc-command'

export default class AccountUnlock extends RpcCommand {
  static description = 'Unlock an account'

  static args = {
    address: Args.string({
      description: 'Address of the account to unlock',
      required: true,
    }),
  }

  static flags = {
    password: Flags.string({
      description: 'Password to decrypt the key',
      default: '',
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

import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountImport extends RpcCommand {
  static args = {
    privatekey: stringArg({
      description: 'Private key in HEX or Base64 format',
      required: true,
    }),
  }

  static description = 'Import an account by its private key'

  static flags = {
    password: Flags.string({
      default: '',
      description: 'Password to encrypt the key',
    }),
    unlock: Flags.boolean({
      description: 'Unlock the account after import',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(AccountImport)

    const {data: address, metadata: importMetadata} = await this.call<string>('importRawKey',
      [args.privatekey, flags.password || null],
    )

    let unlockMetadata
    if (flags.unlock) {
      this.log('Key imported, unlocking...');
      ({metadata: unlockMetadata} = await this.call('unlockAccount',
        [address, flags.password || null, /* duration */ null],
      ))
    }

    this.log(`Account imported: ${address} (${flags.unlock ? 'unlocked' : 'locked'})`)
    this.showMetadataIfRequested(importMetadata, flags, flags.unlock ? 'Import' : undefined)
    if (flags.unlock) {
      this.showMetadataIfRequested(unlockMetadata, flags, 'Unlock')
    }
  }
}

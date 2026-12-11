import {Flags} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class AccountCreate extends RpcCommand {
  static description = 'Create a new account in the node'

  static flags = {
    password: Flags.string({
      default: '',
      description: 'Password to encrypt the key',
    }),
    unlock: Flags.boolean({
      description: 'Unlock the account after creation',
    }),
  }

  async run() {
    const {flags} = await this.parse(AccountCreate)

    const {data: account, metadata: creationMetadata} = await this.call<{
      address: string;
      privateKey: string;
      publicKey: string;
    }>('createAccount', [flags.password || null])

    let unlockMetadata
    if (flags.unlock) {
      this.log('Account created, unlocking...');
      ({metadata: unlockMetadata} = await this.call('unlockAccount',
        [account.address, flags.password || null, /* duration */ null],
      ))
    }

    this.log(`Account created: ${account.address} (${flags.unlock ? 'unlocked' : 'locked'})`)
    this.log(`Private key: ${account.privateKey}`)
    this.showMetadataIfRequested(creationMetadata, flags, flags.unlock ? 'Creation' : undefined)
    if (flags.unlock) {
      this.showMetadataIfRequested(unlockMetadata, flags, 'Unlock')
    }
  }
}

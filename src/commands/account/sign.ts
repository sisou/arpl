import {Flags} from '@oclif/core'

import type {ReturnSignature} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountSign extends RpcCommand {
  static args = {
    address: stringArg({
      description: 'Address of the account to sign with',
      required: true,
    }),
    message: stringArg({
      description: 'Message to sign',
      required: true,
    }),
  }

  static description = 'Sign a message with an account stored in the node'

  static flags = {
    hex: Flags.boolean({
      default: false,
      description: 'Message is hex-encoded bytes instead of text',
    }),
    password: Flags.string({
      default: '',
      description: 'Password to decrypt the key (not needed for unlocked accounts)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(AccountSign)

    const {data: signature, metadata} = await this.call<ReturnSignature>('sign',
      [args.message, args.address, flags.password || null, flags.hex],
    )

    this.log(`Public key: ${signature.publicKey}`)
    this.log(`Signature: ${signature.signature}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

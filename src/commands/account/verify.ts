import {Flags} from '@oclif/core'
import ansis from 'ansis'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class AccountVerify extends RpcCommand {
  static args = {
    message: stringArg({
      description: 'Message that was signed',
      required: true,
    }),
    public_key: stringArg({
      description: 'Public key of the signer, hex-encoded',
      required: true,
    }),
    signature: stringArg({
      description: 'Signature, hex-encoded',
      required: true,
    }),
  }

  static description = 'Verify a message signature'

  static flags = {
    hex: Flags.boolean({
      default: false,
      description: 'Message is hex-encoded bytes instead of text',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(AccountVerify)

    const {data: valid, metadata} = await this.call<boolean>('verifySignature',
      [args.message, args.public_key, args.signature, flags.hex],
    )

    this.log(`Signature: ${valid ? ansis.green('valid') : ansis.red('invalid')}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class ValidatorDelete extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account that owns the validator',
      required: true,
    }),
  }

  static description = 'Delete a retired validator'

  static flags = {
    recipient: Flags.string({
      description: 'Address to receive validator deposit (default: sender address)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorDelete)

    const method = `${flags.dry ? 'create' : 'send'}DeleteValidatorTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags.recipient || args.wallet,
      flags.fee,
      100_000e5, // Value: the validator deposit
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

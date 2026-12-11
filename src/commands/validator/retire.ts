import {Args} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command'

export default class ValidatorRetire extends RpcCommand {
  static args = {
    wallet: Args.string({
      description: 'Address of unlocked account to send transaction from (fees are taken from this account)',
      required: true,
    }),
    validator_address: Args.string({
      description: 'Address of unlocked account that owns the validator',
      required: true,
    }),
  }

  static description = 'Retire an active or deactivated validator'

  static flags = {
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorRetire)

    const method = `${flags.dry ? 'create' : 'send'}RetireValidatorTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.validator_address,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

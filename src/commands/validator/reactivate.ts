import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class ValidatorReactivate extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to send transaction from (fees are taken from this account)',
      required: true,
    }),
    validator_address: stringArg({
      description: 'Address of the validator',
      required: true,
    }),
    signing_secret_key: stringArg({
      description: 'Secret key used to sign the reactivate transaction',
      required: true,
    }),
  }

  static description = 'Reactivate an inactive validator'

  static flags = {
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorReactivate)

    const method = `${flags.dry ? 'create' : 'send'}ReactivateValidatorTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.validator_address,
      args.signing_secret_key,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

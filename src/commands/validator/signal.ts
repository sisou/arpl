import {Args} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class ValidatorSignal extends RpcCommand {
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
      description: 'Secret key used to sign the signal transaction',
      required: true,
    }),
    version: Args.integer({
      description: 'Protocol version to signal support for',
      ignoreStdin: true,
      max: 65_535,
      min: 0,
      required: true,
    }),
  }

  static description = `Signal support for a protocol version

Only updates the protocol version in the validator's signal data, the rest of the field is kept.
Requires a protocol version with warm key signaling (v2).`

  static flags = {
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorSignal)

    const method = `${flags.dry ? 'create' : 'send'}SignalVersionTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.validator_address,
      args.signing_secret_key,
      args.version,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

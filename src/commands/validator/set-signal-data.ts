import {Args, Flags} from '@oclif/core'

import {parseHex, RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class ValidatorSetSignalData extends RpcCommand {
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
      description: 'Secret key used to sign the transaction',
      required: true,
    }),
    signal_data: Args.string({
      description: 'New 32-byte signal data, hex-encoded',
      ignoreStdin: true,
      parse: parseHex,
    }),
  }

  static description = `Replace the signal data of a validator

Replaces the whole signal data field, including any signaled protocol version.
Use validator:signal to only change the protocol version.
Requires a protocol version with warm key signaling (v2).`

  static flags = {
    clear: Flags.boolean({
      description: 'Clear the signal data instead of setting it',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorSetSignalData)

    if (!args.signal_data && !flags.clear) {
      this.error('Provide SIGNAL_DATA, or use --clear to clear the signal data')
    }

    if (args.signal_data && flags.clear) {
      this.error('SIGNAL_DATA cannot be used together with --clear')
    }

    const method = `${flags.dry ? 'create' : 'send'}SetSignalDataTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.validator_address,
      args.signing_secret_key,
      flags.clear ? null : args.signal_data,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

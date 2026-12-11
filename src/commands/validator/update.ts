import {Flags} from '@oclif/core'

import {parseHex, RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class ValidatorUpdate extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to send transaction from (fees are taken from this account)',
      required: true,
    }),
    validator_address: stringArg({
      description: 'Address of unlocked account that owns the validator',
      required: true,
    }),
  }

  static description = 'Update reward address or secret key of a validator'

  static flags = {
    'reward-address': Flags.string({
      description: 'New reward address for the validator (default: no change)',
    }),
    'signal-data': Flags.string({
      parse: parseHex,
      description: 'New 32-byte signal data, or "" to clear it (default: no change). Replaces the whole field, including any signaled protocol version',
    }),
    'signing-secret-key': Flags.string({
      description: 'New secret key used to sign Micro blocks and retire, reactivate & unpark transactions (default: no change)',
    }),
    'voting-secret-key': Flags.string({
      description: 'New BLS secret key used when signing votes (default: no change)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorUpdate)

    const method = `${flags.dry ? 'create' : 'send'}UpdateValidatorTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.validator_address,
      flags['signing-secret-key'] || null,
      flags['voting-secret-key'] || null,
      flags['reward-address'] || null,
      typeof flags['signal-data'] === 'string' ? flags['signal-data'] : null,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

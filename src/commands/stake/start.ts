import {Flags} from '@oclif/core'

import {nimArg, RpcCommand, stringArg} from '../../lib/rpc-command'

export default class StakeStart extends RpcCommand {
  static aliases = ['staker:new']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to start staking from',
      required: true,
    }),
    validator_address: stringArg({
      description: 'Address of the validator to stake with',
      required: true,
    }),
    value: nimArg({
      description: 'NIM amount to stake',
      required: true,
    }),
  }

  static description = 'Start staking with a validator (new staker)'

  static flags = {
    ...RpcCommand.txFlags,
    'staker-wallet': Flags.string({
      description: 'Address of unlocked staker account (default: WALLET)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(StakeStart)

    const method = `${flags.dry ? 'create' : 'send'}NewStakerTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags['staker-wallet'] || args.wallet,
      args.validator_address,
      args.value,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

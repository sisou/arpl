import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class StakeMove extends RpcCommand {
  static aliases = ['staker:update']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account that owns the stake',
      required: true,
    }),
    new_validator_address: stringArg({
      description: 'Address of the validator to move stake to',
      required: true,
    }),
  }

  static description = 'Move stake to another validator (update)'

  static flags = {
    'no-reactivate': Flags.boolean({
      description: 'Do not reactivate all stake after changing delegation',
    }),
    ...RpcCommand.stakingSignallingFlags,
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(StakeMove)

    let pay_fee_from_stake = true
    if (flags['fee-wallet']) {
      pay_fee_from_stake = false
    } else {
      await this.canPayFeeFromStake(args.wallet, flags)
    }

    const method = `${flags.dry ? 'create' : 'send'}UpdateStakerTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      pay_fee_from_stake ? null : flags['fee-wallet'],
      args.wallet,
      args.new_validator_address,
      !flags['no-reactivate'],
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

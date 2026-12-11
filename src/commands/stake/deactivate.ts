import {Flags} from '@oclif/core'

import {nimArg, RpcCommand, stringArg} from '../../lib/rpc-command'
import {type Staker} from '../../lib/server-types'

export default class StakeDeactivate extends RpcCommand {
  static aliases = ['staker:deactivate']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account that owns the stake',
      required: true,
    }),
    amount: nimArg({
      description: 'Amount of NIM that should be deactivated. Omit this argument and pass --all instead to deactivate all active stake.',
      required: false,
    }),
  }

  static description = 'Deactivate stake, for moving to another validator or retiring'

  static flags = {
    all: Flags.boolean({
      description: 'Deactivate all active stake',
    }),
    ...RpcCommand.stakingSignallingFlags,
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(StakeDeactivate)

    let pay_fee_from_stake = true
    let staker: Staker | undefined
    if (flags['fee-wallet']) {
      pay_fee_from_stake = false
    } else {
      staker = await this.canPayFeeFromStake(args.wallet, flags)
    }

    let new_active_balance: number
    if (flags.all) {
      new_active_balance = 0
    } else {
      if (args.amount === undefined) this.error('Pass an amount to deactivate, or --all to deactivate all active stake')
      staker ||= (await this.$rpc.call('getStakerByAddress', [args.wallet])).data as Staker
      new_active_balance = staker.balance - args.amount
    }

    const method = `${flags.dry ? 'create' : 'send'}SetActiveStakeTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      pay_fee_from_stake ? null : flags['fee-wallet'],
      args.wallet,
      new_active_balance,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

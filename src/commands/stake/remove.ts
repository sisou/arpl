import {Flags} from '@oclif/core'

import {nimArg, RpcCommand, stringArg} from '../../lib/rpc-command'

export default class StakeRemove extends RpcCommand {
  static aliases = ['staker:remove', 'stake:unstake', 'staker:unstake']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account that owns the stake',
      required: true,
    }),
    amount: nimArg({
      description: 'Amount of NIM that should be removed/unstaked. Omit this argument and pass --all instead to remove/unstake all retired stake.',
      required: false,
    }),
  }

  static description = 'Remove stake (unstake) back to your account'

  static flags = {
    all: Flags.boolean({
      description: 'Remove/unstake all retired stake',
    }),
    recipient: Flags.string({
      description: 'Address to receive stake (default: WALLET)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(StakeRemove)

    const staker = await this.canPayFeeFromStake(args.wallet, flags)

    const remove_amount = flags.all ? staker.retiredBalance : args.amount || 0

    const method = `${flags.dry ? 'create' : 'send'}RemoveStakeTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags.recipient || args.wallet,
      remove_amount,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

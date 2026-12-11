import {Flags} from '@oclif/core'

import {nimArg, RpcCommand, stringArg} from '../../lib/rpc-command'

export default class StakeAdd extends RpcCommand {
  static aliases = ['staker:stake']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to add stake from',
      required: true,
    }),
    value: nimArg({
      description: 'NIM amount to add',
      required: true,
    }),
  }

  static description = 'Add stake to a staker'

  static flags = {
    address: Flags.string({
      description: 'Staker address to add stake to (default: sender address)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(StakeAdd)

    const method = `${flags.dry ? 'create' : 'send'}StakeTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags.address || args.wallet,
      args.value,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

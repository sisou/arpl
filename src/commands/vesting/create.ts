import {Args} from '@oclif/core'

import {formatBalance} from '../../lib/formatting.js'
import {
  nimArg,
  parseDuration,
  parseTime,
  RpcCommand,
  stringArg,
} from '../../lib/rpc-command.js'

export default class VestingCreate extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to fund the contract from (fees are also taken from this account)',
      required: true,
    }),
    owner: stringArg({
      description: 'Address that can withdraw the vested funds',
      required: true,
    }),
    start: Args.string({
      description: 'Date or timestamp in milliseconds at which vesting starts',
      ignoreStdin: true,
      required: true,
    }),
    time_step: Args.string({
      description: 'Time between releases, e.g. 30d, 12h or milliseconds',
      ignoreStdin: true,
      required: true,
    }),
    num_steps: Args.integer({
      description: 'Number of releases, each releasing an equal part of the funds',
      ignoreStdin: true,
      min: 1,
      required: true,
    }),
    value: nimArg({
      description: 'Amount of NIM to lock in the contract',
      required: true,
    }),
  }

  static description = `Create a vesting contract

The funds are released in equal parts, the first one at start + time step.`

  static flags = {
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(VestingCreate)

    const start = await parseTime(args.start)
    const timeStep = await parseDuration(args.time_step)

    const method = `${flags.dry ? 'create' : 'send'}NewVestingTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.owner,
      start,
      timeStep,
      args.num_steps,
      args.value,
      flags.fee,
      flags['validity-start'],
    ])

    const end = new Date(start + (timeStep * args.num_steps))
    this.log(`Releases ${formatBalance(Math.floor(args.value / args.num_steps))} every ${args.time_step} until ${end.toLocaleString()}`)
    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

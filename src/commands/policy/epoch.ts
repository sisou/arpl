import {Args} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class PolicyEpoch extends RpcCommand {
  static args = {
    epoch: Args.integer({
      description: 'Epoch number',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = 'Show the first and last (election) block of an epoch'

  async run() {
    const {args} = await this.parse(PolicyEpoch)

    const [{data: firstBlock}, {data: electionBlock}] = await Promise.all([
      this.call<number>('getFirstBlockOf', [args.epoch]),
      this.call<number>('getElectionBlockOf', [args.epoch]),
    ])

    this.log(`Epoch: ${args.epoch}`)
    this.log(`First block: #${firstBlock}`)
    this.log(`Election block: #${electionBlock}`)
  }
}

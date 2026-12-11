import {Args} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class PolicyBatch extends RpcCommand {
  static args = {
    batch: Args.integer({
      description: 'Batch number',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = 'Show the first and last (macro) block of a batch'

  async run() {
    const {args} = await this.parse(PolicyBatch)

    const [{data: firstBlock}, {data: macroBlock}] = await Promise.all([
      this.call<number>('getFirstBlockOfBatch', [args.batch]),
      this.call<number>('getMacroBlockOf', [args.batch]),
    ])

    this.log(`Batch: ${args.batch}`)
    this.log(`First block: #${firstBlock}`)
    this.log(`Macro block: #${macroBlock}`)
  }
}

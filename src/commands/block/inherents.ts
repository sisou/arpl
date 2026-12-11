import {Args, Flags} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'
import {type Inherent} from '../../lib/server-types.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class BlockInherents extends RpcCommand {
  static args = {
    number: Args.integer({
      description: 'Block number (or batch number with --batch)',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = 'List the inherents (rewards, penalties and jailings) of a block or batch'

  static flags = {
    batch: Flags.boolean({
      description: 'List the inherents of a whole batch',
    }),
    ...tableFlags,
  }

  async run() {
    const {args, flags} = await this.parse(BlockInherents)

    const method = flags.batch ? 'getInherentsByBatchNumber' : 'getInherentsByBlockNumber'
    const {data: inherents, metadata} = await this.call<Inherent[]>(method, [args.number])

    printTable(line => {
      this.log(line)
    }, inherents, {
      blockNumber: {
        extended: !flags.batch,
        header: 'Block',
      },
      blockTime: {
        extended: true,
        get(inherent) {
          const date = new Date(inherent.blockTime)
          if (flags.output) return date.toJSON()
          return date.toLocaleString()
        },
        header: 'Date',
      },
      type: {},
      validatorAddress: {
        header: 'Validator',
      },
      target: {
        get: inherent => inherent.type === 'reward' ? inherent.target : '',
        header: 'Reward address',
      },
      value: {
        get(inherent) {
          if (inherent.type !== 'reward') return ''
          if (flags.output) return inherent.value / 1e5
          return `${inherent.value / 1e5} NIM`
        },
      },
      offenseEventBlock: {
        get: inherent => inherent.type === 'reward' ? '' : inherent.offenseEventBlock,
        header: 'Offense block',
      },
      hash: {
        extended: true,
        get: inherent => inherent.type === 'reward' ? inherent.hash : '',
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

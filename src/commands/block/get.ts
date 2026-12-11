import {Flags} from '@oclif/core'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class BlockGet extends RpcCommand {
  static args = {
    number_or_hash: stringArg({
      description: 'Block number or hash of the block to get',
      required: false,
      default: 'latest',
    }),
  }

  static description = 'Show block information'

  static flags = {
    full: Flags.boolean({
      default: false,
      description: 'Include block body (transactions, etc.)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(BlockGet)

    let method: string
    let params: unknown[]

    if (args.number_or_hash === 'latest') {
      method = 'getLatestBlock'
      params = [flags.full]
    } else {
      const isBlockNumber = parseInt(args.number_or_hash, 10).toString() === args.number_or_hash
      method = isBlockNumber ? 'getBlockByNumber' : 'getBlockByHash'
      params = [
        isBlockNumber ? parseInt(args.number_or_hash, 10) : args.number_or_hash,
        flags.full,
      ]
    }

    const {data: block, metadata} = await this.call<unknown>(method, params)

    console.dir(block, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

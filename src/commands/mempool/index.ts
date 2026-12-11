import type {MempoolInfo} from '../../lib/server-types.js'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class Mempool extends RpcCommand {
  static description = 'Show mempool size and transactions per fee range'

  async run() {
    const {flags} = await this.parse(Mempool)

    const [
      {data: info, metadata},
      {data: minFeePerByte},
    ] = await Promise.all([
      this.call<MempoolInfo>('mempool'),
      this.call<number>('getMinFeePerByte'),
    ])

    this.log(`Transactions: ${info.total}`)
    this.log(`Min fee: ${minFeePerByte} Luna/byte`)

    if (info.buckets.length > 0) {
      this.log('Transactions by fee (Luna/byte):')
      // Buckets are the lower bounds of the fee ranges, starting with the highest fees
      const bounds = info.buckets.toSorted((a, b) => b - a)
      const width = String(bounds[0]).length
      for (const bound of bounds) {
        this.log(`  ≥ ${String(bound).padStart(width)}: ${info[`_${bound}`] ?? 0}`)
      }
    }

    this.showMetadataIfRequested(metadata, flags)
  }
}

import {type Socket} from '../../lib/rpc'
import {RpcCommand} from '../../lib/rpc-command'
import {type Block, BlockType, type PolicyConstants} from '../../lib/server-types'

export default class BlockFollow extends RpcCommand {
  static description = 'Stream blocks live'

  async run() {
    const {flags} = await this.parse(BlockFollow)

    const {data: policyConstants} = await this.call<PolicyConstants>('getPolicyConstants')
    const {batchesPerEpoch} = policyConstants

    // Throws when not in REPL
    const {data: subscriptionId, metadata} = await this.call<number>('subscribeForHeadBlock', [true])
    this.log('Subscribed to blocks')
    this.showMetadataIfRequested(metadata, flags);

    (this.$rpc as Socket).onSubscription<Block>('subscribeForHeadBlock', subscriptionId, ({data: block, metadata: blockMetadata}) => {
      this.log([
        block.type,
        `#${block.number}`,
        block.hash,
        `${block.transactions!.length} tx`.padStart(6, ' '),
        block.type === BlockType.MACRO
          ? (block.isElectionBlock
            ? `election (epoch ${block.epoch} => ${block.epoch + 1})`
            : `checkpoint (batch ${block.batch % batchesPerEpoch}/${batchesPerEpoch})`)
          : '',
      ].join(' ｜'))

      this.showMetadataIfRequested(blockMetadata, flags, 'Block subscription')
    })
  }
}

import ansis from 'ansis'

import {RpcCommand} from '../lib/rpc-command'

export default class Status extends RpcCommand {
  static description = 'Show the current status of the node'

  async run() {
    const {flags} = await this.parse(Status)
    const [
      {data: established, metadata: establishedMetadata},
      {data: blockNumber, metadata: blockNumberMetadata},
      {data: epochNumber, metadata: epochNumberMetadata},
      {data: peerCount, metadata: peerCountMetadata},
    ] = await Promise.all([
      this.call<boolean>('isConsensusEstablished'),
      this.call<number>('getBlockNumber'),
      this.call<number>('getEpochNumber'),
      this.call<number>('getPeerCount'),
      // TODO: Get validator status
    ])

    const showMetadata = flags.metadata
    const metadataTemplate = showMetadata ? ansis.dim(' - Metadata: %O') : ''
    this.log(
      `Consensus: %s${metadataTemplate}`,
      established ? ansis.green('established') : ansis.yellow('syncing'),
      showMetadata ? establishedMetadata : '',
    )
    this.log(`Height: %d${metadataTemplate}`, blockNumber, showMetadata ? blockNumberMetadata : '')
    this.log(`Epoch: %d${metadataTemplate}`, epochNumber, showMetadata ? epochNumberMetadata : '')
    this.log(`Peers: %d${metadataTemplate}`, peerCount, showMetadata ? peerCountMetadata : '')
  }
}

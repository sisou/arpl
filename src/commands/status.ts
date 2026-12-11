import ansis from 'ansis'

import type {ConsensusSyncStatus, RpcResponse} from '../lib/server-types.js'

import {RpcCommand} from '../lib/rpc-command.js'

export default class Status extends RpcCommand {
  static description = 'Show the current status of the node'

  async run() {
    const {flags} = await this.parse(Status)

    // Older nodes may not support all methods: show what is available
    const optional = async <R>(promise: Promise<RpcResponse<R>>) =>
      promise.catch((): RpcResponse<null> => ({data: null, metadata: null}))

    const [
      {data: established, metadata: establishedMetadata},
      {data: syncStatus, metadata: syncStatusMetadata},
      {data: blockNumber, metadata: blockNumberMetadata},
      {data: epochNumber, metadata: epochNumberMetadata},
      {data: peerCount, metadata: peerCountMetadata},
      {data: networkId, metadata: networkIdMetadata},
      {data: clientVersion, metadata: clientVersionMetadata},
    ] = await Promise.all([
      this.call<boolean>('isConsensusEstablished'),
      optional(this.call<ConsensusSyncStatus>('getSyncStatus')),
      this.call<number>('getBlockNumber'),
      this.call<number>('getEpochNumber'),
      this.call<number>('getPeerCount'),
      optional(this.call<string>('getNetworkId')),
      optional(this.call<string>('getClientVersion')),
    ])

    const showMetadata = flags.metadata
    const metadataTemplate = showMetadata ? ansis.dim(' - Metadata: %O') : ''

    if (clientVersion !== null) {
      this.log(`Version: %s${metadataTemplate}`, clientVersion, showMetadata ? clientVersionMetadata : '')
    }

    if (networkId !== null) {
      this.log(`Network: %s${metadataTemplate}`, networkId, showMetadata ? networkIdMetadata : '')
    }

    this.log(
      `Consensus: %s${metadataTemplate}`,
      established ? ansis.green('established') : ansis.yellow(this.formatSyncing(syncStatus)),
      showMetadata ? establishedMetadata : '',
    )
    if (showMetadata && syncStatus) this.log(ansis.dim('Sync status: %O - Metadata: %O'), syncStatus, syncStatusMetadata)

    this.log(`Height: %d${metadataTemplate}`, blockNumber, showMetadata ? blockNumberMetadata : '')
    this.log(`Epoch: %d${metadataTemplate}`, epochNumber, showMetadata ? epochNumberMetadata : '')
    this.log(`Peers: %d${metadataTemplate}`, peerCount, showMetadata ? peerCountMetadata : '')
  }

  private formatSyncing(syncStatus: ConsensusSyncStatus | null): string {
    if (!syncStatus) return 'syncing'

    const details = [`${syncStatus.remainingBlocks} blocks remaining`]
    if (syncStatus.stateSyncProgress < 100) details.push(`state ${syncStatus.stateSyncProgress}%`)
    if (!syncStatus.syncedValidityWindow) details.push('validity window not synced')
    return `syncing (${details.join(', ')})`
  }
}

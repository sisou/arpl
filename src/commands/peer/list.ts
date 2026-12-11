import {RpcCommand} from '../../lib/rpc-command.js'

export default class PeerList extends RpcCommand {
  static description = 'List the peer IDs of the connected peers'

  async run() {
    const {flags} = await this.parse(PeerList)

    const {data: peerIds, metadata} = await this.call<string[]>('getPeerList')

    for (const peerId of peerIds) this.log(peerId)
    this.showMetadataIfRequested(metadata, flags)
  }
}

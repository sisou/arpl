import {RpcCommand} from '../../lib/rpc-command.js'

export default class PeerId extends RpcCommand {
  static description = 'Get the local peer ID of the node'

  async run() {
    const {flags} = await this.parse(PeerId)

    const {data: peerId, metadata} = await this.call<string>('getPeerId')

    this.log(`Peer ID: ${peerId}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

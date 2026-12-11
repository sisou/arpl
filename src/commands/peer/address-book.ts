import {RpcCommand} from '../../lib/rpc-command.js'
import {printTable, tableFlags} from '../../lib/table.js'

type AddressBookEntry = [peerId: string, type: 'Full' | 'History' | 'Light']

export default class PeerAddressBook extends RpcCommand {
  static description = 'List the peers known to the node and their node types'

  static flags = {
    ...tableFlags,
  }

  async run() {
    const {flags} = await this.parse(PeerAddressBook)

    const {data: addressBook, metadata} = await this.call<AddressBookEntry[]>('getAddressBook')

    printTable(line => {
      this.log(line)
    }, addressBook, {
      peer_id: {
        get: ([peerId]) => peerId,
        header: 'Peer ID',
      },
      type: {
        get: ([, type]) => type,
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

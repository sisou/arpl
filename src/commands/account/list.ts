import {RpcCommand} from '../../lib/rpc-command.js'

export default class AccountList extends RpcCommand {
  static description = 'List accounts available in node'

  async run() {
    const {flags} = await this.parse(AccountList)
    const {data: accounts, metadata} = await this.call('listAccounts')

    // TODO: Display accounts nicely
    console.dir(accounts, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

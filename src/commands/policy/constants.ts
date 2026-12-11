import type {PolicyConstants} from '../../lib/server-types.js'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class PolicyConstantsCommand extends RpcCommand {
  static description = 'Show the policy constants of the network'

  async run() {
    const {flags} = await this.parse(PolicyConstantsCommand)

    const {data: constants, metadata} = await this.call<PolicyConstants>('getPolicyConstants')

    console.dir(constants, {depth: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

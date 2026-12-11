import {RpcCommand} from '../../lib/rpc-command.js'
import {type Validator} from '../../lib/server-types.js'
import {printTable, tableFlags} from '../../lib/table.js'

export default class StakeList extends RpcCommand {
  static description = 'List the active validators and their stake (largest stake first)'

  static flags = {
    ...tableFlags,
  }

  async run() {
    const {flags} = await this.parse(StakeList)

    const {data: validators, metadata} = await this.call<Validator[]>('getActiveValidators')
    const total = validators.reduce((sum, validator) => sum + validator.balance, 0)

    printTable(line => {
      this.log(line)
    }, validators.toSorted((a, b) => b.balance - a.balance), {
      address: {},
      balance: {
        get: validator => flags.output ? validator.balance / 1e5 : `${validator.balance / 1e5} NIM`,
      },
      share: {
        get: validator => `${(validator.balance / total * 100).toFixed(2)}%`,
        header: 'Share',
      },
      numStakers: {
        header: 'Stakers',
      },
      rewardAddress: {
        extended: true,
        header: 'Reward address',
      },
    }, {...flags})

    this.showMetadataIfRequested(metadata, flags)
  }
}

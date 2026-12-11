import {Flags} from '@oclif/core'

import type {Block, PolicyConstants} from '../../lib/server-types.js'

import {formatBalance} from '../../lib/formatting.js'
import {parseTime, RpcCommand} from '../../lib/rpc-command.js'

/** From the mainnet genesis config of core-rs-albatross (genesis/src/genesis/main-albatross.toml) */
const MAINNET_GENESIS = {
  supply: 1_289_310_965_406_244,
  time: Date.parse('2024-11-19T16:45:20Z'),
}

export default class PolicySupply extends RpcCommand {
  static description = `Show the total supply of NIM at a point in time

The genesis supply and time default to the mainnet values on mainnet.
On other networks, the genesis supply must be given and the genesis time defaults to the genesis block's timestamp.`

  static flags = {
    at: Flags.string({
      description: 'Date or timestamp in milliseconds (default: now)',
    }),
    'genesis-supply': Flags.integer({
      description: 'Supply in Luna at the genesis of the proof-of-stake chain',
      min: 0,
    }),
    'genesis-time': Flags.string({
      description: 'Date or timestamp in milliseconds of the genesis of the proof-of-stake chain',
    }),
  }

  async run() {
    const {flags} = await this.parse(PolicySupply)

    const time = flags.at ? await parseTime(flags.at) : Date.now()

    let genesisSupply = flags['genesis-supply']
    let genesisTime = flags['genesis-time'] ? await parseTime(flags['genesis-time']) : undefined
    if (genesisSupply === undefined || genesisTime === undefined) {
      const {data: networkId} = await this.call<string>('getNetworkId')
      if (networkId === 'MainAlbatross') {
        genesisSupply ??= MAINNET_GENESIS.supply
        genesisTime ??= MAINNET_GENESIS.time
      }
    }

    if (genesisSupply === undefined) {
      this.error('The genesis supply of this network is unknown, provide it with --genesis-supply')
    }

    if (genesisTime === undefined) {
      const {data: {genesisBlockNumber}} = await this.call<PolicyConstants>('getPolicyConstants')
      const {data: genesisBlock} = await this.call<Block>('getBlockByNumber', [genesisBlockNumber, false])
      genesisTime = genesisBlock.timestamp
    }

    const {data: supply, metadata} = await this.call<number>('getSupplyAt', [genesisSupply, genesisTime, time])

    this.log(`Supply at ${new Date(time).toLocaleString()}: ${formatBalance(supply)}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

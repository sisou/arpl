import {Args} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class PolicyBlock extends RpcCommand {
  static args = {
    block_number: Args.integer({
      description: 'Block number',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = 'Show the batch, epoch and surrounding macro blocks of a block number'

  async run() {
    const {args} = await this.parse(PolicyBlock)
    const n = args.block_number

    const get = async (method: string) => (await this.call<number>(method, [n])).data
    const is = async (method: string) => (await this.call<boolean>(method, [n])).data

    const [
      epoch,
      epochIndex,
      batch,
      batchIndex,
      firstBatchOfEpoch,
      isMacro,
      isElection,
      macroBefore,
      macroAfter,
      electionBefore,
      electionAfter,
      afterJail,
      afterCollateralLockup,
    ] = await Promise.all([
      get('getEpochAt'),
      get('getEpochIndexAt'),
      get('getBatchAt'),
      get('getBatchIndexAt'),
      is('getFirstBatchOfEpoch'),
      is('isMacroBlockAt'),
      is('isElectionBlockAt'),
      get('getMacroBlockBefore'),
      get('getMacroBlockAfter'),
      get('getElectionBlockBefore'),
      get('getElectionBlockAfter'),
      get('getBlockAfterJail'),
      get('getBlockAfterCollateralLockup'),
    ])

    let type = 'micro block'
    if (isElection) type = 'election block'
    else if (isMacro) type = 'checkpoint block'

    this.log(`Block: #${n} (${type})`)
    this.log(`Epoch: ${epoch} (index ${epochIndex} in the epoch)`)
    this.log(`Batch: ${batch} (index ${batchIndex} in the batch${firstBatchOfEpoch ? ', first batch of the epoch' : ''})`)
    this.log(`Macro blocks: previous #${macroBefore}, next #${macroAfter}`)
    this.log(`Election blocks: previous #${electionBefore}, next #${electionAfter}`)
    this.log(`Jailed at this block: released at #${afterJail}`)
    this.log(`Deactivated at this block: collateral released at #${afterCollateralLockup}`)
  }
}

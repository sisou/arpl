import {Args, Flags} from '@oclif/core'

import type {Slot} from '../../lib/server-types.js'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class SlotGet extends RpcCommand {
  static args = {
    block_number: Args.integer({
      description: 'Block number',
      ignoreStdin: true,
      min: 0,
      required: true,
    }),
  }

  static description = `Show the proposer slot of a block

Only available for the last two batches.`

  static flags = {
    offset: Flags.integer({
      description: 'View number (offset) to get the slot for (default: the offset of the existing block)',
      min: 0,
    }),
  }

  async run() {
    const {args, flags} = await this.parse(SlotGet)

    const {data: slot, metadata} = await this.call<Slot>('getSlotAt', [args.block_number, flags.offset ?? null])

    this.log(`Slot: ${slot.slotNumber}`)
    this.log(`Validator: ${slot.validator}`)
    this.log(`Public key: ${slot.publicKey}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

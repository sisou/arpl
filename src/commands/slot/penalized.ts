import {Flags} from '@oclif/core'

import type {PenalizedSlots} from '../../lib/server-types.js'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class SlotPenalized extends RpcCommand {
  static description = 'Show the slots that are disabled due to penalties in the current batch'

  static flags = {
    previous: Flags.boolean({
      description: 'Show the penalized slots of the previous batch instead',
    }),
  }

  async run() {
    const {flags} = await this.parse(SlotPenalized)

    const method = flags.previous ? 'getPreviousPenalizedSlots' : 'getCurrentPenalizedSlots'
    const {data: penalized, metadata} = await this.call<PenalizedSlots>(method)

    this.log(`As of block: ${penalized.blockNumber}`)
    this.log(`Disabled slots: ${penalized.disabled.length > 0 ? penalized.disabled.join(', ') : 'none'}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

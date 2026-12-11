import {Args} from '@oclif/core'

import {RpcCommand} from '../../lib/rpc-command.js'

export default class ValidatorAutoReactivate extends RpcCommand {
  static args = {
    setting: Args.string({
      description: 'Whether the node should automatically reactivate its validator when it gets deactivated',
      ignoreStdin: true,
      options: ['on', 'off'],
      required: true,
    }),
  }

  static description = `Turn automatic reactivation of the node's validator on or off

The setting is not saved: after a restart, the node's config file applies again.`

  async run() {
    const {args, flags} = await this.parse(ValidatorAutoReactivate)

    const {metadata} = await this.call<null>('setAutomaticReactivation', [args.setting === 'on'])

    this.log(`Automatic reactivation turned ${args.setting}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

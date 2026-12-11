import {Args, Flags} from '@oclif/core'
// import cli from 'cli-ux'
// import chalk from 'chalk'
import {RpcCommand} from '../../lib/rpc-command'
// import {formatBalance} from '../../lib/formatting'
import type {BlockchainState, Validator} from '../../lib/server-types'

export default class ValidatorGet extends RpcCommand {
  static description = 'Show information for a validator'

  static args = {
    validator_address: Args.string({
      description: 'Address of validator to show information for',
      required: true,
    }),
  }

  static flags = {
    plain: Flags.boolean({
      description: 'Display plain command output',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorGet)

    const {data: validator, metadata} = await this.call<BlockchainState<Validator>>('getValidatorByAddress',
      [args.validator_address],
    )

    // if (flags.plain) {
    console.dir(validator, {depth: Infinity, maxArrayLength: Infinity}) // eslint-disable-line no-console
    //   return
    // }
    this.showMetadataIfRequested(metadata, flags)
  }
}

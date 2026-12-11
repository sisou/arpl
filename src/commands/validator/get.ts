import {Flags} from '@oclif/core'

// import {formatBalance} from '../../lib/formatting'
import type {BlockchainState, Validator} from '../../lib/server-types'

// import cli from 'cli-ux'
// import chalk from 'chalk'
import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class ValidatorGet extends RpcCommand {
  static args = {
    validator_address: stringArg({
      description: 'Address of validator to show information for',
      required: true,
    }),
  }

  static description = 'Show information for a validator'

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
    console.dir(validator, {depth: Infinity, maxArrayLength: Infinity})
    //   return
    // }
    this.showMetadataIfRequested(metadata, flags)
  }
}

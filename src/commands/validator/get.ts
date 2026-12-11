import type {BlockchainState, Validator} from '../../lib/server-types'

import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class ValidatorGet extends RpcCommand {
  static args = {
    validator_address: stringArg({
      description: 'Address of validator to show information for',
      required: true,
    }),
  }

  static description = 'Show information for a validator'

  async run() {
    const {args, flags} = await this.parse(ValidatorGet)

    const {data: validator, metadata} = await this.call<BlockchainState<Validator>>('getValidatorByAddress',
      [args.validator_address],
    )

    console.dir(validator, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

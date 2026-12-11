import type {BlockchainState, Validator} from '../../lib/server-types'

import {formatBalance, formatValidatorState} from '../../lib/formatting'
import {type Socket} from '../../lib/rpc'
import {RpcCommand, stringArg} from '../../lib/rpc-command'

export default class ValidatorFollow extends RpcCommand {
  static args = {
    validator_address: stringArg({
      description: 'Address of the validator to follow',
      required: true,
    }),
  }

  static description = 'Stream the state of a validator at every election block live'

  async run() {
    const {args, flags} = await this.parse(ValidatorFollow)

    // Throws when not in REPL
    const {data: subscriptionId, metadata} = await this.call<number>('subscribeForValidatorElectionByAddress',
      [args.validator_address],
    )
    this.log('Subscribed to validator elections')
    this.showMetadataIfRequested(metadata, flags);

    (this.$rpc as Socket).onSubscription<Validator>(
      'subscribeForValidatorElectionByAddress',
      subscriptionId,
      ({data: validator, metadata: electionMetadata}) => {
        const blockNumber = (electionMetadata as BlockchainState<unknown> | null)?.blockNumber
        this.log([
          blockNumber === undefined ? 'election' : `election #${blockNumber}`,
          formatValidatorState(validator, blockNumber ?? 0),
          formatBalance(validator.balance),
          `${validator.numStakers} stakers`,
        ].join(' ｜'))

        this.showMetadataIfRequested(electionMetadata, flags, 'Validator election subscription')
      },
    )
  }
}

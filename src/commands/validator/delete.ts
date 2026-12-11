import {Flags} from '@oclif/core'

import type {PolicyConstants, Validator} from '../../lib/server-types.js'

import {RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class ValidatorDelete extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account that owns the validator',
      required: true,
    }),
  }

  static description = `Delete a retired validator

The fee is paid from the returned deposit, so fee + returned value must equal the validator's current deposit.
The deposit is the validator's balance when no stake is delegated to it, otherwise the policy deposit.
Failed staking transactions reduce the deposit: use --deposit if it differs from both.`

  static flags = {
    deposit: Flags.integer({
      description: 'Current validator deposit in Luna (default: detected)',
    }),
    recipient: Flags.string({
      description: 'Address to receive validator deposit (default: sender address)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(ValidatorDelete)

    const deposit = flags.deposit ?? await this.detectDeposit(args.wallet)
    if (flags.fee > deposit) {
      this.error(`Fee (${flags.fee} Luna) is larger than the validator deposit (${deposit} Luna)`)
    }

    const method = `${flags.dry ? 'create' : 'send'}DeleteValidatorTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags.recipient || args.wallet,
      flags.fee,
      deposit - flags.fee, // Value: the remaining deposit after paying the fee
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }

  /**
   * The RPC does not expose the deposit. The validator's balance is the deposit plus delegated
   * stake, so it equals the deposit when nothing is delegated. Otherwise assume the deposit was
   * never reduced and is still the policy deposit.
   */
  private async detectDeposit(validatorAddress: string): Promise<number> {
    const [{data: validator}, {data: policy}] = await Promise.all([
      this.call<Validator>('getValidatorByAddress', [validatorAddress]),
      this.call<PolicyConstants>('getPolicyConstants'),
    ])
    return Math.min(validator.balance, policy.validatorDeposit)
  }
}

import {Flags} from '@oclif/core'

import {formatBalance} from '../../lib/formatting.js'
import {nimFlag, RpcCommand, stringArg} from '../../lib/rpc-command.js'
import {type Account, AccountType, type VestingAccount} from '../../lib/server-types.js'

/** Funds of a vesting contract that are released at the given time and not withdrawn yet */
function releasedBalance(vesting: VestingAccount, time: number): number {
  const steps = time < vesting.vestingStartTime || vesting.vestingTimeStep === 0
    ? 0
    : Math.floor((time - vesting.vestingStartTime) / vesting.vestingTimeStep)
  const locked = Math.max(0, vesting.vestingTotalAmount - (steps * vesting.vestingStepAmount))
  return Math.max(0, vesting.balance - locked)
}

export default class VestingRedeem extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of the unlocked owner account of the vesting contract',
      required: true,
    }),
    contract_address: stringArg({
      description: 'Address of the vesting contract',
      required: true,
    }),
  }

  static description = `Withdraw released funds from a vesting contract

The fee is paid from the contract.`

  static flags = {
    recipient: Flags.string({
      description: 'Address to send the funds to (default: the owner account)',
    }),
    value: nimFlag({
      description: 'Amount of NIM to withdraw (default: all released funds minus the fee)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(VestingRedeem)

    const {data: account} = await this.call<Account>('getAccountByAddress', [args.contract_address])
    if (account.type !== AccountType.VESTING) {
      this.error(`${args.contract_address} is not a vesting contract but a ${account.type} account`)
    }

    const released = releasedBalance(account, Date.now())
    const value = flags.value ?? (released - flags.fee)
    if (value <= 0) {
      this.error(`Nothing to withdraw: ${formatBalance(released)} released and the fee is ${flags.fee} Luna`)
    }

    if (value + flags.fee > released) {
      const message = `Only ${formatBalance(released)} is released so far`
      // A prepared transaction can be sent later, once enough is released
      if (flags.dry) this.warn(`${message}, the transaction is only valid once enough is released`)
      else this.error(`${message}, value and fee must not be more than that`)
    }

    const method = `${flags.dry ? 'create' : 'send'}RedeemVestingTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.contract_address,
      flags.recipient || args.wallet,
      value,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

import {Flags} from '@oclif/core'

import {HtlcCommand} from '../../lib/htlc-command.js'
import {nimFlag, stringArg} from '../../lib/rpc-command.js'

export default class HtlcSignEarly extends HtlcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of the unlocked HTLC sender or recipient account',
      required: true,
    }),
    contract_address: stringArg({
      description: 'Address of the HTLC',
      required: true,
    }),
    recipient: stringArg({
      description: 'Address to send the funds to',
      required: true,
    }),
  }

  static description = `Sign the early resolution of an HTLC

Both the HTLC sender and recipient sign the same recipient, value, fee and validity start.
With both signatures, anyone can resolve the HTLC before its timeout with htlc:redeem-early.`

  static flags = {
    fee: Flags.integer({
      default: 0,
      description: 'Fee in Luna, paid from the contract (default: 0)',
    }),
    'validity-start': Flags.integer({
      description: 'Block number from which the transaction is valid (must be the same for both signatures)',
      min: 0,
      required: true,
    }),
    value: nimFlag({
      description: 'Amount of NIM to withdraw (default: all funds minus the fee)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(HtlcSignEarly)

    const htlc = await this.getHtlc(args.contract_address)

    const {data: signature, metadata} = await this.call<string>('signRedeemEarlyHtlcTransaction', [
      args.wallet,
      args.contract_address,
      args.recipient,
      this.withdrawalValue(htlc, flags.value, flags.fee),
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Signature: ${signature}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

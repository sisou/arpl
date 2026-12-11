import {Flags} from '@oclif/core'

import {HtlcCommand} from '../../lib/htlc-command.js'
import {nimFlag, stringArg} from '../../lib/rpc-command.js'

export default class HtlcRedeemEarly extends HtlcCommand {
  static args = {
    contract_address: stringArg({
      description: 'Address of the HTLC',
      required: true,
    }),
    recipient: stringArg({
      description: 'Address to send the funds to',
      required: true,
    }),
    sender_signature: stringArg({
      description: 'Signature of the HTLC sender from htlc:sign-early',
      required: true,
    }),
    recipient_signature: stringArg({
      description: 'Signature of the HTLC recipient from htlc:sign-early',
      required: true,
    }),
  }

  static description = `Resolve an HTLC before its timeout with the signatures of both parties

Recipient, value, fee and validity start must be the same as when signing with htlc:sign-early.`

  static flags = {
    dry: Flags.boolean({
      description: 'Return serialized transaction without sending it (send later with transaction:push)',
    }),
    fee: Flags.integer({
      default: 0,
      description: 'Fee in Luna, paid from the contract (default: 0)',
    }),
    'validity-start': Flags.integer({
      description: 'Block number from which the transaction is valid, as used for the signatures',
      min: 0,
      required: true,
    }),
    value: nimFlag({
      description: 'Amount of NIM to withdraw (default: all funds minus the fee)',
    }),
  }

  async run() {
    const {args, flags} = await this.parse(HtlcRedeemEarly)

    const htlc = await this.getHtlc(args.contract_address)

    const method = `${flags.dry ? 'create' : 'send'}RedeemEarlyHtlcTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.contract_address,
      args.recipient,
      args.sender_signature,
      args.recipient_signature,
      this.withdrawalValue(htlc, flags.value, flags.fee),
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

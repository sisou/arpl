import {Flags} from '@oclif/core'

import {HtlcCommand} from '../../lib/htlc-command.js'
import {nimFlag, RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class HtlcRefund extends HtlcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of the unlocked HTLC sender account',
      required: true,
    }),
    contract_address: stringArg({
      description: 'Address of the HTLC',
      required: true,
    }),
  }

  static description = `Take the funds of an HTLC back after its timeout

The fee is paid from the contract.`

  static flags = {
    recipient: Flags.string({
      description: 'Address to send the funds to (default: the HTLC sender account)',
    }),
    value: nimFlag({
      description: 'Amount of NIM to withdraw (default: all funds minus the fee)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(HtlcRefund)

    const htlc = await this.getHtlc(args.contract_address)
    if (Date.now() < htlc.timeout) {
      const message = `The HTLC only times out at ${new Date(htlc.timeout).toLocaleString()}`
      // A prepared transaction can be sent later, after the timeout
      if (flags.dry) this.warn(`${message}, the transaction is only valid after that`)
      else this.error(`${message}, try again after that`)
    }

    const method = `${flags.dry ? 'create' : 'send'}RedeemTimeoutHtlcTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.contract_address,
      flags.recipient || args.wallet,
      this.withdrawalValue(htlc, flags.value, flags.fee),
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

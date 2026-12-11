import {Args, Flags} from '@oclif/core'

import {HtlcCommand} from '../../lib/htlc-command.js'
import {
  nimFlag,
  parseHex,
  RpcCommand,
  stringArg,
} from '../../lib/rpc-command.js'

export default class HtlcRedeem extends HtlcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of the unlocked HTLC recipient account',
      required: true,
    }),
    contract_address: stringArg({
      description: 'Address of the HTLC',
      required: true,
    }),
    pre_image: Args.string({
      description: 'Secret pre-image of the hash root, hex-encoded (32 or 64 bytes)',
      ignoreStdin: true,
      async parse(input) {
        const preImage = await parseHex(input)
        if (!/^(?:[\da-f]{64}|[\da-f]{128})$/iv.test(preImage)) {
          throw new Error('The pre-image must be 32 or 64 bytes, hex-encoded (64 or 128 characters)')
        }

        return preImage
      },
      required: true,
    }),
  }

  static description = `Redeem an HTLC with the secret pre-image before its timeout

The hash root and hash count are read from the contract. The fee is paid from the contract.`

  static flags = {
    recipient: Flags.string({
      description: 'Address to send the funds to (default: the HTLC recipient account)',
    }),
    value: nimFlag({
      description: 'Amount of NIM to withdraw (default: all funds minus the fee)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(HtlcRedeem)

    const htlc = await this.getHtlc(args.contract_address)

    const method = `${flags.dry ? 'create' : 'send'}RedeemRegularHtlcTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.contract_address,
      flags.recipient || args.wallet,
      args.pre_image,
      htlc.hashRoot,
      htlc.hashCount,
      this.withdrawalValue(htlc, flags.value, flags.fee),
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

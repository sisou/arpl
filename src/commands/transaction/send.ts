import {Flags} from '@oclif/core'

import {nimArg, RpcCommand, stringArg} from '../../lib/rpc-command.js'

export default class TransactionSend extends RpcCommand {
  static aliases = ['tx:send']

  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to send transaction from',
      required: true,
    }),
    recipient: stringArg({
      description: 'Address of recipient',
      required: true,
    }),
    value: nimArg({
      description: 'NIM amount to send',
      required: true,
    }),
  }

  static description = 'Send a transaction'

  static flags = {
    data: Flags.string({
      description: 'HEX-encoded data',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(TransactionSend)

    const method = `${flags.dry ? 'create' : 'send'}BasicTransaction${flags.data ? 'WithData' : ''}`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      args.recipient,
      ...(flags.data ? [flags.data] : []),
      args.value,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

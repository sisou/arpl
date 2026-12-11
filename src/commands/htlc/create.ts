import {Args, Flags} from '@oclif/core'

import type {HashAlgorithm, HashRoot} from '../../lib/server-types.js'

import {
  nimArg,
  parseHex,
  parseTime,
  RpcCommand,
  stringArg,
} from '../../lib/rpc-command.js'

export default class HtlcCreate extends RpcCommand {
  static args = {
    wallet: stringArg({
      description: 'Address of unlocked account to fund the contract from (fees are also taken from this account)',
      required: true,
    }),
    recipient: stringArg({
      description: 'Address that can redeem the funds with the pre-image before the timeout',
      required: true,
    }),
    hash_root: Args.string({
      description: 'Hash root (hash of the secret pre-image), hex-encoded',
      ignoreStdin: true,
      parse: parseHex,
      required: true,
    }),
    timeout: Args.string({
      description: 'Date or timestamp in milliseconds after which the sender can take the funds back',
      ignoreStdin: true,
      required: true,
    }),
    value: nimArg({
      description: 'Amount of NIM to lock in the contract',
      required: true,
    }),
  }

  static description = 'Create a hashed time-locked contract (HTLC)'

  static flags = {
    'hash-algorithm': Flags.string({
      default: 'sha256',
      description: 'Algorithm of the hash root',
      options: ['blake2b', 'sha256', 'sha512'],
    }),
    'hash-count': Flags.integer({
      default: 1,
      description: 'Number of times the pre-image is hashed to get the hash root',
      max: 255,
      min: 1,
    }),
    sender: Flags.string({
      description: 'Address that can take the funds back after the timeout (default: sending address)',
    }),
    ...RpcCommand.txFlags,
  }

  async run() {
    const {args, flags} = await this.parse(HtlcCreate)

    const timeout = await parseTime(args.timeout)
    const hashRoot: HashRoot = {algorithm: flags['hash-algorithm'] as HashAlgorithm, hash: args.hash_root}

    const method = `${flags.dry ? 'create' : 'send'}NewHtlcTransaction`
    const {data: hash, metadata} = await this.call<string>(method, [
      args.wallet,
      flags.sender || args.wallet,
      args.recipient,
      hashRoot,
      flags['hash-count'],
      timeout,
      args.value,
      flags.fee,
      flags['validity-start'],
    ])

    this.log(`Transaction ${flags.dry ? 'prepared' : 'sent'}: ${hash}`)
    this.showMetadataIfRequested(metadata, flags)
  }
}

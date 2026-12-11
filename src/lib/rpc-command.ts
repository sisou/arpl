
import {Args, Command, Flags} from '@oclif/core'
import ansis from 'ansis'

import type {RpcResponse, Staker} from './server-types.js'

import Rpc, {
  authHeader,
  connectionUrl,
  type Request,
  type RpcParams,
  Socket,
} from './rpc.js'

/**
 * String argument. Unlike oclif's default, it is never read from piped stdin,
 * so the CLI behaves the same in pipes and loops (`while read ...; do arpl ...; done`).
 */
export const stringArg = Args.custom({
  ignoreStdin: true,
  parse: async input => input,
})

/**
 * Parses a NIM amount (up to 5 decimals) into Luna. Parsed from the decimal digits instead of multiplying a float,
 * which would give fractional Luna (1.1 * 1e5 = 110000.00000000001) that the node rejects.
 */
export async function parseNim(input: string): Promise<number> {
  const match = /^(\d*)(?:\.(\d{0,5}))?$/v.exec(input.trim())
  if (!match || (!match[1] && !match[2])) {
    throw new Error(`Not a NIM amount (a number with at most 5 decimals): ${input}`)
  }

  const luna = (Number(match[1] || '0') * 1e5) + Number((match[2] ?? '').padEnd(5, '0'))
  if (!Number.isSafeInteger(luna)) throw new Error(`NIM amount too large: ${input}`)
  return luna
}

/** Argument that takes a NIM amount and parses it into Luna */
export const nimArg = Args.custom<number>({
  ignoreStdin: true,
  parse: parseNim,
})

/** Flag that takes a NIM amount and parses it into Luna */
export const nimFlag = Flags.custom<number>({
  parse: parseNim,
})

/** The node rejects hex strings with a 0x prefix, which users might copy from elsewhere */
export async function parseHex(input: string): Promise<string> {
  return input.replace(/^0x/iv, '')
}

/** Parses a Unix timestamp in milliseconds or a date (e.g. 2025-01-31T12:00Z) into a timestamp in milliseconds */
export async function parseTime(input: string): Promise<number> {
  const time = /^\d+$/v.test(input) ? Number(input) : Date.parse(input)
  if (Number.isNaN(time)) throw new Error(`Not a timestamp in milliseconds or a date: ${input}`)
  return time
}

const DURATION_UNITS: Record<string, number> = {
  d: 86_400_000,
  h: 3_600_000,
  m: 60_000,
  ms: 1,
  s: 1000,
}

/** Parses a duration in milliseconds, or with a unit (e.g. 30d, 12h, 15m, 10s), into milliseconds */
export async function parseDuration(input: string): Promise<number> {
  const match = /^(\d+(?:\.\d+)?)(ms|s|m|h|d)?$/v.exec(input)
  if (!match) throw new Error(`Not a duration (e.g. 30d, 12h, 15m, 10s or milliseconds): ${input}`)
  return Math.round(Number(match[1]) * DURATION_UNITS[match[2] ?? 'ms'])
}

export abstract class RpcCommand extends Command {
  static baseFlags = {
    auth: Flags.string({
      char: 'a',
      hidden: true,
    }),
    host: Flags.string({
      char: 'h',
      hidden: true,
    }),
    metadata: Flags.boolean({
      char: 'm',
      default: false,
      description: 'Show returned metadata',
      hidden: true,
    }),
    port: Flags.integer({
      char: 'p',
      hidden: true,
    }),
    timeout: Flags.integer({
      char: 't',
      default: 5000,
      hidden: true,
    }),
    url: Flags.string({
      char: 'u',
      default: '',
      hidden: true,
    }),
  }

  static stakingSignallingFlags = {
    'fee-wallet': Flags.string({
      dependsOn: ['fee'],
      description: 'Address of unlocked account to pay the fee from (default: fee is paid from stake)',
    }),
  }

  static txFlags = {
    dry: Flags.boolean({
      description: 'Return serialized transaction without sending it (send later with transaction:push)',
    }),
    fee: Flags.integer({
      default: 0,
      description: 'Fee in Luna (default: 0)',
    }),
    'validity-start': Flags.string({
      default: '+0',
      description: 'Validity start height of the transaction',
    }),
  }

  protected $rpc!: Request | Socket

  private timeout?: number

  protected async call<R>(method: string, params?: RpcParams): Promise<RpcResponse<R>> {
    return this.$rpc.call(method, params, this.timeout) as Promise<RpcResponse<R>>
  }

  protected async canPayFeeFromStake(
    stakerAddress: string,
    flags: {
      fee: number;
      timeout: number;
    },
  ): Promise<Staker> {
    const staker = (await this.$rpc.call('getStakerByAddress', [stakerAddress], flags.timeout)).data as Staker
    if (staker.balance + staker.inactiveBalance + staker.retiredBalance > flags.fee) return staker
    throw new Error('Cannot pay fee from stake: not enough stake. Use --fee-wallet to specify which account to pay the fee from.')
  }

  public async init(): Promise<void> {
    await super.init()
    const {flags, raw} = await this.parse(this.ctor as typeof RpcCommand)
    this.timeout = flags.timeout

    // In the REPL, all commands use its websocket and ignore the connection flags
    if (!Rpc.isConnected()) await Rpc.init(connectionUrl(flags, false), 'request', authHeader(flags.auth))
    this.$rpc = Rpc.getClient()

    // oclif's `dependsOn` is also satisfied by a flag's default value, but --fee-wallet requires an explicit --fee
    const givenFlags = new Set(raw.flatMap(token => token.type === 'flag' ? [token.flag] : []))
    if (givenFlags.has('fee-wallet') && !givenFlags.has('fee')) {
      this.error('--fee= must also be provided when using --fee-wallet=')
    }
  }

  protected showMetadataIfRequested(metadata: unknown, flags: {metadata: boolean}, description?: string): void {
    if (!flags.metadata) return
    this.log(ansis.dim(`${description ? `${description} r` : 'R'}esponse metadata: %O`), metadata)
  }

  /** The REPL's websocket connection, for subscriptions, which single commands over HTTP cannot receive */
  protected socket(): Socket {
    if (this.$rpc instanceof Socket) return this.$rpc
    this.error(`${this.id} streams updates, which only works in the REPL: start it with arpl repl`)
  }
}

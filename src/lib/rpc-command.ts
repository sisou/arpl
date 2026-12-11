import {Args, Command, Flags} from '@oclif/core'
import ansis from 'ansis'
import Rpc from './rpc'
import type {IWSRequestParams} from 'rpc-websockets'
import type {Staker, RpcResponse} from './server-types'

/** Argument that takes a NIM amount and parses it into Luna */
export const nimArg = Args.custom<number>({
  parse: async input => Number.parseFloat(input) * 1e5,
})

export abstract class RpcCommand extends Command {
  static baseFlags = {
    url: Flags.string({
      char: 'u',
      hidden: true,
      default: '',
    }),
    host: Flags.string({
      char: 'h',
      hidden: true,
    }),
    port: Flags.integer({
      char: 'p',
      hidden: true,
    }),
    timeout: Flags.integer({
      char: 't',
      hidden: true,
      default: 5000,
    }),
    auth: Flags.string({
      char: 'a',
      hidden: true,
    }),
    metadata: Flags.boolean({
      char: 'm',
      description: 'Show returned metadata',
      default: false,
      hidden: true,
    }),
  }

  static txFlags = {
    fee: Flags.integer({
      description: 'Fee in Luna (default: 0)',
      default: 0,
    }),
    'validity-start': Flags.string({
      description: 'Validity start height of the transaction',
      default: '+0',
    }),
    dry: Flags.boolean({
      description: 'Return serialized transaction without sending it',
    }),
  }

  static stakingSignallingFlags = {
    'fee-wallet': Flags.string({
      description: 'Address of unlocked account to pay the fee from (default: fee is paid from stake)',
      dependsOn: ['fee'],
    }),
  }

  protected $rpc = Rpc.getClient()

  private timeout?: number

  public async init(): Promise<void> {
    await super.init()
    const {flags} = await this.parse(this.ctor as typeof RpcCommand)
    this.timeout = flags.timeout
  }

  protected call<R>(method: string, params?: IWSRequestParams): Promise<RpcResponse<R>> {
    return this.$rpc.call(method, params, this.timeout) as Promise<RpcResponse<R>>
  }

  protected showMetadataIfRequested(metadata: unknown, flags: {metadata: boolean}, description?: string): void {
    if (!flags.metadata) return
    this.log(ansis.dim(`${description ? `${description} r` : 'R'}esponse metadata: %O`), metadata)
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
}

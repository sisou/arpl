import {RpcCommand} from './rpc-command.js'
import {type Account, AccountType, type HtlcAccount} from './server-types.js'

/** Base for commands that withdraw from an HTLC, which can read missing details from the contract */
export abstract class HtlcCommand extends RpcCommand {
  protected async getHtlc(address: string): Promise<HtlcAccount> {
    const {data: account} = await this.call<Account>('getAccountByAddress', [address])
    if (account.type !== AccountType.HTLC) this.error(`${address} is not an HTLC contract but a ${account.type} account`)
    return account
  }

  /** The fee is paid from the contract, so by default withdraw everything else */
  protected withdrawalValue(htlc: HtlcAccount, value: number | undefined, fee: number): number {
    const withdrawal = value ?? (htlc.balance - fee)
    if (withdrawal <= 0) this.error(`Nothing to withdraw: the contract holds ${htlc.balance} Luna and the fee is ${fee} Luna`)
    return withdrawal
  }
}

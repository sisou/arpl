import {type Address, type Coin} from './common.js'

export type PayoutInherentLog = {
  to: Address;
  type: 'payout-reward';
  value: Coin;
}

export type ParkInherentLog = {
  eventBlock: number;
  type: 'park';
  validatorAddress: Address;
}

export type SlashInherentLog = {
  eventBlock: number;
  newlyDisabled: boolean;
  slot: number;
  type: 'slash';
  validatorAddress: Address;
}

export type RevertContractInherentLog = {
  contractAddress: Address;
  type: 'revert-contract';
}

export type InherentLog = ParkInherentLog | PayoutInherentLog | RevertContractInherentLog | SlashInherentLog

export type PayFeeLog = {
  fee: number;
  from: string;
  type: 'pay-fee';
}

export type TransferLog = {
  amount: Coin;
  from: Address;
  to: Address;
  type: 'transfer';
}

export type CreateValidatorLog = {
  rewardAddress: Address;
  type: 'create-validator';
  validatorAddress: Address;
}

export type UpdateValidatorLog = {
  newRewardAddress: Address | null;
  oldRewardAddress: Address;
  type: 'update-validator';
  validatorAddress: Address;
}

export type DeactivateValidatorLog = {
  type: 'deactivate-validator';
  validatorAddress: Address;
}

export type ReactivateValidatorLog = {
  type: 'reactivate-validator';
  validatorAddress: Address;
}

export type UnparkValidatorLog = {
  type: 'unpark-validator';
  validatorAddress: Address;
}

export type RetireValidatorLog = {
  type: 'retire-validator';
  validatorAddress: Address;
}

export type DeleteValidatorLog = {
  rewardAddress: Address;
  type: 'delete-validator';
  validatorAddress: Address;
}

export type CreateStakerLog = {
  stakerAddress: Address;
  type: 'create-staker';
  validatorAddress: Address | null;
  value: Coin;
}

export type StakeLog = {
  stakerAddress: Address;
  type: 'stake';
  validatorAddress: Address | null;
  value: Coin;
}

export type UpdateStakerLog = {
  newValidatorAddress: Address | null;
  oldValidatorAddress: Address | null;
  stakerAddress: Address;
  type: 'update-staker';
}

export type UnstakeLog = {
  stakerAddress: Address;
  type: 'unstake';
  validatorAddress: Address | null;
  value: Coin;
}

export type Log =
  | CreateStakerLog
  | CreateValidatorLog
  | DeactivateValidatorLog
  | DeleteValidatorLog
  | PayFeeLog
  | ReactivateValidatorLog
  | RetireValidatorLog
  | StakeLog
  | TransferLog
  | UnparkValidatorLog
  | UnstakeLog
  | UpdateStakerLog
  | UpdateValidatorLog

export type TransactionLog = {
  hash: string;
  logs: Log[];
}

type BlockLog = {
  blockHash: string;
  blockNumber: number;
  inherents: InherentLog[];
  transactions: TransactionLog[];
}

export type AppliedBlockLog = BlockLog & {
  timestamp: number;
  type: 'applied-block';
}

export type RevertedBlockLog = BlockLog & {
  type: 'reverted-block';
}

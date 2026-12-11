export type Address = string
export type Coin = number

export const STAKING_CONTRACT_ADDRESS = 'NQ38 STAK 1NG0 0000 0000 C0NT RACT 0000 0000'

export type RpcResponse<R> = {
  data: R;
  metadata?: null | Record<string, unknown>;
}

export type ConsensusSyncStatus = {
  currentBlock: number;
  isEstablished: boolean;
  remainingBlocks: number;
  stateSyncProgress: number;
  syncedValidityWindow: boolean;
}

export type RewardInherent = {
  blockNumber: number;
  blockTime: number;
  hash: string;
  target: Address;
  type: 'reward';
  validatorAddress: Address;
  value: Coin;
}

export type PunishmentInherent = {
  blockNumber: number;
  blockTime: number;
  offenseEventBlock: number;
  type: 'jail' | 'penalize';
  validatorAddress: Address;
}

export type Inherent = PunishmentInherent | RewardInherent

/** Number of transactions per fee range, keyed by the range's lower bound in Luna/byte (e.g. `_10`) */
export type MempoolInfo = {
  [bucket: `_${number}`]: number | undefined;
  buckets: number[];
  total: number;
}

export type PenalizedSlots = {
  /** The node's head block when the slots were fetched */
  blockNumber: number;
  /** Slot numbers */
  disabled: number[];
}

export type PolicyConstants = {
  batchesPerEpoch: number;
  blockSeparationTime: number;
  blocksPerBatch: number;
  blocksPerEpoch: number;
  coinbaseAddress: string;
  genesisBlockNumber: number;
  jailEpochs: number;
  maxSizeMicroBody: number;
  maxSupportedVersion: number;
  minimumStake: number;
  slots: number;
  stakingContractAddress: string;
  totalSupply: number;
  transactionValidityWindow: number;
  validatorDeposit: number;
}

export enum AccountType {
  BASIC = 'basic',
  HTLC = 'htlc',
  STAKING = 'staking',
  VESTING = 'vesting',
}

export type BasicAccount = {
  address: Address;
  balance: Coin;
  type: AccountType.BASIC;
}

export type VestingAccount = {
  address: Address;
  balance: Coin;
  owner: Address;
  type: AccountType.VESTING;
  vestingStartTime: number;
  vestingStepAmount: Coin;
  vestingTimeStep: number;
  vestingTotalAmount: Coin;
}

export type HashAlgorithm = 'blake2b' | 'sha256' | 'sha512'

export type HashRoot = {
  algorithm: HashAlgorithm;
  /** Hex-encoded */
  hash: string;
}

export type HtlcAccount = {
  address: Address;
  balance: Coin;
  hashCount: number;
  hashRoot: HashRoot;
  recipient: Address;
  sender: Address;
  timeout: number;
  totalAmount: Coin;
  type: AccountType.HTLC;
}

export type StakingAccount = {
  address: Address;
  balance: Coin;
  type: AccountType.STAKING;
}

export type Account = BasicAccount | HtlcAccount | StakingAccount | VestingAccount

export type Transaction = {
  /** Only set for transactions included in a block */
  blockNumber?: number;
  /** Only set for transactions included in a block, if the node knows its head */
  confirmations?: number;
  fee: Coin;
  flags: number;
  from: Address;
  fromType: number;
  hash: string;
  networkId: number;
  proof: string;
  /** Hex-encoded, the message of basic transactions */
  recipientData: string;
  relatedAddresses: Address[];
  /** Hex-encoded */
  senderData: string;
  size: number;
  /** Only set for transactions included in a block */
  timestamp?: number;
  to: Address;
  toType: number;
  validityStartHeight: number;
  value: Coin;
}

/** A transaction included in a block */
export type ExecutedTransaction = Transaction & {
  blockNumber: number;
  /** Whether the transaction succeeded: failed transactions only pay the fee */
  executionResult: boolean;
  timestamp: number;
}

export enum BlockType {
  MACRO = 'macro',
  MICRO = 'micro',
}

export type MicroBlock = {
  batch: number;
  bodyHash: string;
  epoch: number;
  extraData: string;
  forkProofs?: unknown[];
  hash: string;
  historyHash: string;
  justification?: {
    micro: string;
  } | {
    skip: {
      sig: {
        signature: string;
        signers: number[];
      };
    };
  };
  number: number;
  parentHash: string;
  producer: {
    publicKey: string;
    slotNumber: number;
    validator: Address;
  };
  seed: {
    signature: number[];
  };
  size: number;
  stateHash: string;
  timestamp: number;
  transactions?: ExecutedTransaction[];
  type: BlockType.MICRO;
  version: number;
}

export type MacroBlock = {
  batch: number;
  bodyHash: string;
  disabledSet?: unknown[];
  epoch: number;
  extraData: string;
  hash: string;
  historyHash: string;
  isElectionBlock: boolean;
  justification?: {
    round: number;
    sig: {
      signature: string;
      signers: number[];
    };
  };
  lostRewardSet?: unknown[];
  number: number;
  parentElectionHash: string;
  parentHash: string;
  seed: {
    signature: number[];
  };
  size: number;
  slots?: Array<{
    firstSlotNumber: number;
    numSlots: number;
    publicKey: string;
    validator: Address;
  }>;
  stateHash: string;
  timestamp: number;
  transactions?: ExecutedTransaction[];
  type: BlockType.MACRO;
  version: number;
}

export type Block = MacroBlock | MicroBlock

export type ReturnSignature = {
  publicKey: string;
  signature: string;
}

export type Slot = {
  publicKey: string;
  slotNumber: number;
  validator: Address;
}

export type Staker = {
  address: Address;
  balance: Coin;
  delegation?: Address;
  inactiveBalance: Coin;
  inactiveFrom: null | number;
  retiredBalance: Coin;
}

export type Validator = {
  address: Address;
  balance: Coin;
  inactivityFlag?: number;
  jailedFrom?: number;
  numStakers: number;
  retired: boolean;
  rewardAddress: Address;
  signalData?: string;
  signingKey: string;
  stakers?: Staker[];
  votingKey: string;
}

export type BlockchainState<T> = T & {
  blockHash: string;
  blockNumber: number;
}

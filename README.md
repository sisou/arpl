@sisou/albatross-remote (arpl)
=======================

Straight-forward remote management for Nimiq Albatross nodes

[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)
[![Version](https://img.shields.io/npm/v/@sisou/albatross-remote.svg)](https://npmjs.org/package/@sisou/albatross-remote)
[![Downloads/week](https://img.shields.io/npm/dw/@sisou/albatross-remote.svg)](https://npmjs.org/package/@sisou/albatross-remote)
[![License](https://img.shields.io/npm/l/@sisou/albatross-remote.svg)](https://github.com/sisou/albatross-remote/blob/master/package.json)

<!-- toc -->
* [Usage](#usage)
* [Requirements](#requirements)
* [Connection Options](#connection-options)
* [Request Options](#request-options)
* [REPL](#repl)
* [Upgrading to 1.0](#upgrading-to-10)
* [Commands](#commands)
<!-- tocstop -->
# Usage
<!-- usage -->
```sh-session
$ npm install -g @sisou/albatross-remote
$ arpl COMMAND
running command...
$ arpl (--version|-v)
@sisou/albatross-remote/0.25.0 linux-x64 node-v26.15.0
$ arpl --help [COMMAND]
USAGE
  $ arpl COMMAND
...
```
<!-- usagestop -->

# Requirements
Node.js 22.4 or later.

# Connection Options
```sh-session
  -u, --url   The URL of the RPC server, overwrites host and port
              options (default: [http|ws]://localhost:8648[/ws])
  -h, --host  Hostname of the RPC server (default: localhost)
  -p, --port  Port of the RPC server (default: 8648)
  -a, --auth  <username:password> for RPC authorization (default: none)
```

Instead of `--auth`, the credentials can be set with the `RPC_USERNAME` and `RPC_PASSWORD` environment variables.

Connection options can be given before or after the command name: `arpl -p 8648 status` and `arpl status -p 8648` are the same.

# Request Options
```sh-session
  -t, --timeout   Timeout for request in ms, set to 0 to disable (default: 5000)
  -m, --metadata  Show response metadata (default: false)
```

# REPL
`arpl repl` opens an interactive session over a single websocket connection (`ws://localhost:8648/ws` by default), in which commands are entered without the `arpl` prefix. The connection options are given when starting the REPL, e.g. `arpl repl -u wss://node.example.com/ws -a user:password`. The `*:follow` commands, which stream updates, only work in the REPL.

Single commands connect over HTTP, so their URL is the node's address without `/ws`.

# Upgrading to 1.0
- The old `staker:*` aliases are removed, use the `stake:*` commands (`stake:unstake` remains as an alias of `stake:remove`).
- `validator:stakers` is renamed to `validator:dangerously-get-stakers`, as the RPC method is very expensive for the node. The same goes for the new `account:dangerously-get-all` and `validator:dangerously-get-all`.
- `stake:list` shows a table instead of the raw validator objects, and the `--plain` flag of `stake:list`, `stake:get` and `validator:get`, which did nothing, is removed.
- NIM amounts with more than 5 decimals or that are not numbers are rejected instead of being sent as fractional Luna or `NaN`.
- `--timeout` now also applies to single commands over HTTP.
- Responses of pre-release Albatross nodes (before nimiq/core-rs-albatross#1023) are no longer supported.
- Node.js 22.4 or later is required, and the package is now ESM.

# Commands
<!-- commands -->
* [`arpl account:create`](#arpl-accountcreate)
* [`arpl account:dangerously-get-all`](#arpl-accountdangerously-get-all)
* [`arpl account:follow ADDRESS`](#arpl-accountfollow-address)
* [`arpl account:get ADDRESS`](#arpl-accountget-address)
* [`arpl account:import PRIVATEKEY`](#arpl-accountimport-privatekey)
* [`arpl account:list`](#arpl-accountlist)
* [`arpl account:lock ADDRESS`](#arpl-accountlock-address)
* [`arpl account:remove ADDRESS`](#arpl-accountremove-address)
* [`arpl account:sign ADDRESS MESSAGE`](#arpl-accountsign-address-message)
* [`arpl account:transactions ADDRESS`](#arpl-accounttransactions-address)
* [`arpl account:unlock ADDRESS`](#arpl-accountunlock-address)
* [`arpl account:verify MESSAGE PUBLIC_KEY SIGNATURE`](#arpl-accountverify-message-public_key-signature)
* [`arpl block:follow`](#arpl-blockfollow)
* [`arpl block:get [NUMBER_OR_HASH]`](#arpl-blockget-number_or_hash)
* [`arpl block:inherents NUMBER`](#arpl-blockinherents-number)
* [`arpl block:transactions NUMBER`](#arpl-blocktransactions-number)
* [`arpl help [COMMAND]`](#arpl-help-command)
* [`arpl htlc:create WALLET RECIPIENT HASH_ROOT TIMEOUT VALUE`](#arpl-htlccreate-wallet-recipient-hash_root-timeout-value)
* [`arpl htlc:redeem WALLET CONTRACT_ADDRESS PRE_IMAGE`](#arpl-htlcredeem-wallet-contract_address-pre_image)
* [`arpl htlc:redeem-early CONTRACT_ADDRESS RECIPIENT SENDER_SIGNATURE RECIPIENT_SIGNATURE`](#arpl-htlcredeem-early-contract_address-recipient-sender_signature-recipient_signature)
* [`arpl htlc:refund WALLET CONTRACT_ADDRESS`](#arpl-htlcrefund-wallet-contract_address)
* [`arpl htlc:sign-early WALLET CONTRACT_ADDRESS RECIPIENT`](#arpl-htlcsign-early-wallet-contract_address-recipient)
* [`arpl mempool`](#arpl-mempool)
* [`arpl mempool:list`](#arpl-mempoollist)
* [`arpl peer:address-book`](#arpl-peeraddress-book)
* [`arpl peer:id`](#arpl-peerid)
* [`arpl peer:list`](#arpl-peerlist)
* [`arpl policy:batch BATCH`](#arpl-policybatch-batch)
* [`arpl policy:block BLOCK_NUMBER`](#arpl-policyblock-block_number)
* [`arpl policy:constants`](#arpl-policyconstants)
* [`arpl policy:epoch EPOCH`](#arpl-policyepoch-epoch)
* [`arpl policy:supply`](#arpl-policysupply)
* [`arpl raw COMMAND [OPTIONS]`](#arpl-raw-command-options)
* [`arpl repl`](#arpl-repl)
* [`arpl slot:get BLOCK_NUMBER`](#arpl-slotget-block_number)
* [`arpl slot:penalized`](#arpl-slotpenalized)
* [`arpl stake:add WALLET VALUE`](#arpl-stakeadd-wallet-value)
* [`arpl stake:deactivate WALLET [AMOUNT]`](#arpl-stakedeactivate-wallet-amount)
* [`arpl stake:get STAKER_ADDRESS`](#arpl-stakeget-staker_address)
* [`arpl stake:list`](#arpl-stakelist)
* [`arpl stake:move WALLET NEW_VALIDATOR_ADDRESS`](#arpl-stakemove-wallet-new_validator_address)
* [`arpl stake:remove WALLET [AMOUNT]`](#arpl-stakeremove-wallet-amount)
* [`arpl stake:retire WALLET [AMOUNT]`](#arpl-stakeretire-wallet-amount)
* [`arpl stake:start WALLET VALIDATOR_ADDRESS VALUE`](#arpl-stakestart-wallet-validator_address-value)
* [`arpl status`](#arpl-status)
* [`arpl transaction:decode TRANSACTION`](#arpl-transactiondecode-transaction)
* [`arpl transaction:get HASH`](#arpl-transactionget-hash)
* [`arpl transaction:push TRANSACTION`](#arpl-transactionpush-transaction)
* [`arpl transaction:send WALLET RECIPIENT VALUE`](#arpl-transactionsend-wallet-recipient-value)
* [`arpl validator:auto-reactivate SETTING`](#arpl-validatorauto-reactivate-setting)
* [`arpl validator:dangerously-get-all`](#arpl-validatordangerously-get-all)
* [`arpl validator:dangerously-get-stakers VALIDATOR_ADDRESS`](#arpl-validatordangerously-get-stakers-validator_address)
* [`arpl validator:deactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY`](#arpl-validatordeactivate-wallet-validator_address-signing_secret_key)
* [`arpl validator:delete WALLET`](#arpl-validatordelete-wallet)
* [`arpl validator:follow VALIDATOR_ADDRESS`](#arpl-validatorfollow-validator_address)
* [`arpl validator:get VALIDATOR_ADDRESS`](#arpl-validatorget-validator_address)
* [`arpl validator:new WALLET SIGNING_SECRET_KEY VOTING_SECRET_KEY`](#arpl-validatornew-wallet-signing_secret_key-voting_secret_key)
* [`arpl validator:reactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY`](#arpl-validatorreactivate-wallet-validator_address-signing_secret_key)
* [`arpl validator:retire WALLET VALIDATOR_ADDRESS`](#arpl-validatorretire-wallet-validator_address)
* [`arpl validator:set-signal-data WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY [SIGNAL_DATA]`](#arpl-validatorset-signal-data-wallet-validator_address-signing_secret_key-signal_data)
* [`arpl validator:signal WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY VERSION`](#arpl-validatorsignal-wallet-validator_address-signing_secret_key-version)
* [`arpl validator:status`](#arpl-validatorstatus)
* [`arpl validator:update WALLET VALIDATOR_ADDRESS`](#arpl-validatorupdate-wallet-validator_address)
* [`arpl version`](#arpl-version)
* [`arpl vesting:create WALLET OWNER START TIME_STEP NUM_STEPS VALUE`](#arpl-vestingcreate-wallet-owner-start-time_step-num_steps-value)
* [`arpl vesting:redeem WALLET CONTRACT_ADDRESS`](#arpl-vestingredeem-wallet-contract_address)

## `arpl account:create`

Create a new account in the node

```
USAGE
  $ arpl account:create [--password <value>] [--unlock]

FLAGS
  --password=<value>  Password to encrypt the key
  --unlock            Unlock the account after creation

DESCRIPTION
  Create a new account in the node
```

_See code: [src/commands/account/create.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/create.ts)_

## `arpl account:dangerously-get-all`

List all accounts on the chain (largest balance first)

```
USAGE
  $ arpl account:dangerously-get-all [--columns <value> | -x] [--filter <value>] [--no-header | [--csv | --no-truncate]]
    [--output csv|json] [--sort <value>]

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List all accounts on the chain (largest balance first)

  This iterates over all accounts on the node, which is extremely expensive and can take a long time.
  Use account:list for the accounts stored in the node.
```

_See code: [src/commands/account/dangerously-get-all.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/dangerously-get-all.ts)_

## `arpl account:follow ADDRESS`

Stream account events live

```
USAGE
  $ arpl account:follow ADDRESS

ARGUMENTS
  ADDRESS  Address of the account to follow

DESCRIPTION
  Stream account events live
```

_See code: [src/commands/account/follow.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/follow.ts)_

## `arpl account:get ADDRESS`

Show account information

```
USAGE
  $ arpl account:get ADDRESS

ARGUMENTS
  ADDRESS  Address of the account to display

DESCRIPTION
  Show account information
```

_See code: [src/commands/account/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/get.ts)_

## `arpl account:import PRIVATEKEY`

Import an account by its private key

```
USAGE
  $ arpl account:import PRIVATEKEY [--password <value>] [--unlock]

ARGUMENTS
  PRIVATEKEY  Private key in HEX or Base64 format

FLAGS
  --password=<value>  Password to encrypt the key
  --unlock            Unlock the account after import

DESCRIPTION
  Import an account by its private key
```

_See code: [src/commands/account/import.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/import.ts)_

## `arpl account:list`

List accounts available in node

```
USAGE
  $ arpl account:list

DESCRIPTION
  List accounts available in node
```

_See code: [src/commands/account/list.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/list.ts)_

## `arpl account:lock ADDRESS`

Lock an account

```
USAGE
  $ arpl account:lock ADDRESS

ARGUMENTS
  ADDRESS  Address of the account to lock

DESCRIPTION
  Lock an account
```

_See code: [src/commands/account/lock.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/lock.ts)_

## `arpl account:remove ADDRESS`

Remove an account from the node

```
USAGE
  $ arpl account:remove ADDRESS [--yes]

ARGUMENTS
  ADDRESS  Address of the account to remove

FLAGS
  --yes  Confirm that the account should be removed

DESCRIPTION
  Remove an account from the node

  This cannot be undone: the account can then only be recovered with its private key.
```

_See code: [src/commands/account/remove.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/remove.ts)_

## `arpl account:sign ADDRESS MESSAGE`

Sign a message with an account stored in the node

```
USAGE
  $ arpl account:sign ADDRESS MESSAGE [--hex] [--password <value>]

ARGUMENTS
  ADDRESS  Address of the account to sign with
  MESSAGE  Message to sign

FLAGS
  --hex               Message is hex-encoded bytes instead of text
  --password=<value>  Password to decrypt the key (not needed for unlocked accounts)

DESCRIPTION
  Sign a message with an account stored in the node
```

_See code: [src/commands/account/sign.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/sign.ts)_

## `arpl account:transactions ADDRESS`

List transactions for an address (newest first)

```
USAGE
  $ arpl account:transactions ADDRESS [--max <value>] [--startAt <value>] [--columns <value> | -x] [--filter <value>]
    [--no-header | [--csv | --no-truncate]] [--output csv|json] [--sort <value>]

ARGUMENTS
  ADDRESS  Address to display transactions for

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --max=<value>      Max number of transactions to return
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)
      --startAt=<value>  Transaction hash to start at, used for paging

DESCRIPTION
  List transactions for an address (newest first)

ALIASES
  $ arpl account:txs
```

_See code: [src/commands/account/transactions.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/transactions.ts)_

## `arpl account:unlock ADDRESS`

Unlock an account

```
USAGE
  $ arpl account:unlock ADDRESS [--password <value>]

ARGUMENTS
  ADDRESS  Address of the account to unlock

FLAGS
  --password=<value>  Password to decrypt the key

DESCRIPTION
  Unlock an account
```

_See code: [src/commands/account/unlock.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/unlock.ts)_

## `arpl account:verify MESSAGE PUBLIC_KEY SIGNATURE`

Verify a message signature

```
USAGE
  $ arpl account:verify MESSAGE PUBLIC_KEY SIGNATURE [--hex]

ARGUMENTS
  MESSAGE     Message that was signed
  PUBLIC_KEY  Public key of the signer, hex-encoded
  SIGNATURE   Signature, hex-encoded

FLAGS
  --hex  Message is hex-encoded bytes instead of text

DESCRIPTION
  Verify a message signature
```

_See code: [src/commands/account/verify.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/account/verify.ts)_

## `arpl block:follow`

Stream blocks live

```
USAGE
  $ arpl block:follow

DESCRIPTION
  Stream blocks live
```

_See code: [src/commands/block/follow.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/block/follow.ts)_

## `arpl block:get [NUMBER_OR_HASH]`

Show block information

```
USAGE
  $ arpl block:get [NUMBER_OR_HASH] [--full]

ARGUMENTS
  [NUMBER_OR_HASH]  [default: latest] Block number or hash of the block to get

FLAGS
  --full  Include block body (transactions, etc.)

DESCRIPTION
  Show block information
```

_See code: [src/commands/block/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/block/get.ts)_

## `arpl block:inherents NUMBER`

List the inherents (rewards, penalties and jailings) of a block or batch

```
USAGE
  $ arpl block:inherents NUMBER [--batch] [--columns <value> | -x] [--filter <value>] [--no-header | [--csv |
    --no-truncate]] [--output csv|json] [--sort <value>]

ARGUMENTS
  NUMBER  Block number (or batch number with --batch)

FLAGS
  -x, --extended         show extra columns
      --batch            List the inherents of a whole batch
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the inherents (rewards, penalties and jailings) of a block or batch
```

_See code: [src/commands/block/inherents.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/block/inherents.ts)_

## `arpl block:transactions NUMBER`

List the transactions of a block or batch, including reward transactions

```
USAGE
  $ arpl block:transactions NUMBER [--batch] [--columns <value> | -x] [--filter <value>] [--no-header | [--csv |
    --no-truncate]] [--output csv|json] [--sort <value>]

ARGUMENTS
  NUMBER  Block number (or batch number with --batch)

FLAGS
  -x, --extended         show extra columns
      --batch            List the transactions of a whole batch
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the transactions of a block or batch, including reward transactions

ALIASES
  $ arpl block:txs
```

_See code: [src/commands/block/transactions.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/block/transactions.ts)_

## `arpl help [COMMAND]`

Display help for arpl.

```
USAGE
  $ arpl help [COMMAND...] [-n]

ARGUMENTS
  [COMMAND...]  Command to show help for.

FLAGS
  -n, --nested-commands  Include all nested commands in the output.

DESCRIPTION
  Display help for arpl.
```

_See code: [@oclif/plugin-help](https://github.com/oclif/plugin-help/blob/7.0.12/src/commands/help.ts)_

## `arpl htlc:create WALLET RECIPIENT HASH_ROOT TIMEOUT VALUE`

Create a hashed time-locked contract (HTLC)

```
USAGE
  $ arpl htlc:create WALLET RECIPIENT HASH_ROOT TIMEOUT VALUE [--hash-algorithm blake2b|sha256|sha512]
    [--hash-count <value>] [--sender <value>] [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET     Address of unlocked account to fund the contract from (fees are also taken from this account)
  RECIPIENT  Address that can redeem the funds with the pre-image before the timeout
  HASH_ROOT  Hash root (hash of the secret pre-image), hex-encoded
  TIMEOUT    Date or timestamp in milliseconds after which the sender can take the funds back
  VALUE      Amount of NIM to lock in the contract

FLAGS
  --dry                      Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>              Fee in Luna (default: 0)
  --hash-algorithm=<option>  [default: sha256] Algorithm of the hash root
                             <options: blake2b|sha256|sha512>
  --hash-count=<value>       [default: 1] Number of times the pre-image is hashed to get the hash root
  --sender=<value>           Address that can take the funds back after the timeout (default: sending address)
  --validity-start=<value>   [default: +0] Validity start height of the transaction

DESCRIPTION
  Create a hashed time-locked contract (HTLC)
```

_See code: [src/commands/htlc/create.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/htlc/create.ts)_

## `arpl htlc:redeem WALLET CONTRACT_ADDRESS PRE_IMAGE`

Redeem an HTLC with the secret pre-image before its timeout

```
USAGE
  $ arpl htlc:redeem WALLET CONTRACT_ADDRESS PRE_IMAGE [--recipient <value>] [--value <value>] [--dry] [--fee
    <value>] [--validity-start <value>]

ARGUMENTS
  WALLET            Address of the unlocked HTLC recipient account
  CONTRACT_ADDRESS  Address of the HTLC
  PRE_IMAGE         Secret pre-image of the hash root, hex-encoded (32 or 64 bytes)

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --recipient=<value>       Address to send the funds to (default: the HTLC recipient account)
  --validity-start=<value>  [default: +0] Validity start height of the transaction
  --value=<value>           Amount of NIM to withdraw (default: all funds minus the fee)

DESCRIPTION
  Redeem an HTLC with the secret pre-image before its timeout

  The hash root and hash count are read from the contract. The fee is paid from the contract.
```

_See code: [src/commands/htlc/redeem.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/htlc/redeem.ts)_

## `arpl htlc:redeem-early CONTRACT_ADDRESS RECIPIENT SENDER_SIGNATURE RECIPIENT_SIGNATURE`

Resolve an HTLC before its timeout with the signatures of both parties

```
USAGE
  $ arpl htlc:redeem-early CONTRACT_ADDRESS RECIPIENT SENDER_SIGNATURE RECIPIENT_SIGNATURE --validity-start <value>
    [--dry] [--fee <value>] [--value <value>]

ARGUMENTS
  CONTRACT_ADDRESS     Address of the HTLC
  RECIPIENT            Address to send the funds to
  SENDER_SIGNATURE     Signature of the HTLC sender from htlc:sign-early
  RECIPIENT_SIGNATURE  Signature of the HTLC recipient from htlc:sign-early

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna, paid from the contract (default: 0)
  --validity-start=<value>  (required) Block number from which the transaction is valid, as used for the signatures
  --value=<value>           Amount of NIM to withdraw (default: all funds minus the fee)

DESCRIPTION
  Resolve an HTLC before its timeout with the signatures of both parties

  Recipient, value, fee and validity start must be the same as when signing with htlc:sign-early.
```

_See code: [src/commands/htlc/redeem-early.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/htlc/redeem-early.ts)_

## `arpl htlc:refund WALLET CONTRACT_ADDRESS`

Take the funds of an HTLC back after its timeout

```
USAGE
  $ arpl htlc:refund WALLET CONTRACT_ADDRESS [--recipient <value>] [--value <value>] [--dry] [--fee <value>]
    [--validity-start <value>]

ARGUMENTS
  WALLET            Address of the unlocked HTLC sender account
  CONTRACT_ADDRESS  Address of the HTLC

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --recipient=<value>       Address to send the funds to (default: the HTLC sender account)
  --validity-start=<value>  [default: +0] Validity start height of the transaction
  --value=<value>           Amount of NIM to withdraw (default: all funds minus the fee)

DESCRIPTION
  Take the funds of an HTLC back after its timeout

  The fee is paid from the contract.
```

_See code: [src/commands/htlc/refund.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/htlc/refund.ts)_

## `arpl htlc:sign-early WALLET CONTRACT_ADDRESS RECIPIENT`

Sign the early resolution of an HTLC

```
USAGE
  $ arpl htlc:sign-early WALLET CONTRACT_ADDRESS RECIPIENT --validity-start <value> [--fee <value>] [--value <value>]

ARGUMENTS
  WALLET            Address of the unlocked HTLC sender or recipient account
  CONTRACT_ADDRESS  Address of the HTLC
  RECIPIENT         Address to send the funds to

FLAGS
  --fee=<value>             Fee in Luna, paid from the contract (default: 0)
  --validity-start=<value>  (required) Block number from which the transaction is valid (must be the same for both
                            signatures)
  --value=<value>           Amount of NIM to withdraw (default: all funds minus the fee)

DESCRIPTION
  Sign the early resolution of an HTLC

  Both the HTLC sender and recipient sign the same recipient, value, fee and validity start.
  With both signatures, anyone can resolve the HTLC before its timeout with htlc:redeem-early.
```

_See code: [src/commands/htlc/sign-early.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/htlc/sign-early.ts)_

## `arpl mempool`

Show mempool size and transactions per fee range

```
USAGE
  $ arpl mempool

DESCRIPTION
  Show mempool size and transactions per fee range
```

_See code: [src/commands/mempool/index.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/mempool/index.ts)_

## `arpl mempool:list`

List the transactions in the mempool

```
USAGE
  $ arpl mempool:list [--hashes] [--columns <value> | -x] [--filter <value>] [--no-header | [--csv |
    --no-truncate]] [--output csv|json] [--sort <value>]

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --hashes           Only list transaction hashes
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the transactions in the mempool
```

_See code: [src/commands/mempool/list.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/mempool/list.ts)_

## `arpl peer:address-book`

List the peers known to the node and their node types

```
USAGE
  $ arpl peer:address-book [--columns <value> | -x] [--filter <value>] [--no-header | [--csv | --no-truncate]]
    [--output csv|json] [--sort <value>]

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the peers known to the node and their node types
```

_See code: [src/commands/peer/address-book.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/peer/address-book.ts)_

## `arpl peer:id`

Get the local peer ID of the node

```
USAGE
  $ arpl peer:id

DESCRIPTION
  Get the local peer ID of the node
```

_See code: [src/commands/peer/id.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/peer/id.ts)_

## `arpl peer:list`

List the peer IDs of the connected peers

```
USAGE
  $ arpl peer:list

DESCRIPTION
  List the peer IDs of the connected peers
```

_See code: [src/commands/peer/list.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/peer/list.ts)_

## `arpl policy:batch BATCH`

Show the first and last (macro) block of a batch

```
USAGE
  $ arpl policy:batch BATCH

ARGUMENTS
  BATCH  Batch number

DESCRIPTION
  Show the first and last (macro) block of a batch
```

_See code: [src/commands/policy/batch.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/policy/batch.ts)_

## `arpl policy:block BLOCK_NUMBER`

Show the batch, epoch and surrounding macro blocks of a block number

```
USAGE
  $ arpl policy:block BLOCK_NUMBER

ARGUMENTS
  BLOCK_NUMBER  Block number

DESCRIPTION
  Show the batch, epoch and surrounding macro blocks of a block number
```

_See code: [src/commands/policy/block.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/policy/block.ts)_

## `arpl policy:constants`

Show the policy constants of the network

```
USAGE
  $ arpl policy:constants

DESCRIPTION
  Show the policy constants of the network
```

_See code: [src/commands/policy/constants.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/policy/constants.ts)_

## `arpl policy:epoch EPOCH`

Show the first and last (election) block of an epoch

```
USAGE
  $ arpl policy:epoch EPOCH

ARGUMENTS
  EPOCH  Epoch number

DESCRIPTION
  Show the first and last (election) block of an epoch
```

_See code: [src/commands/policy/epoch.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/policy/epoch.ts)_

## `arpl policy:supply`

Show the total supply of NIM at a point in time

```
USAGE
  $ arpl policy:supply [--at <value>] [--genesis-supply <value>] [--genesis-time <value>]

FLAGS
  --at=<value>              Date or timestamp in milliseconds (default: now)
  --genesis-supply=<value>  Supply in Luna at the genesis of the proof-of-stake chain
  --genesis-time=<value>    Date or timestamp in milliseconds of the genesis of the proof-of-stake chain

DESCRIPTION
  Show the total supply of NIM at a point in time

  The genesis supply and time default to the mainnet values on mainnet.
  On other networks, the genesis supply must be given and the genesis time defaults to the genesis block's timestamp.
```

_See code: [src/commands/policy/supply.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/policy/supply.ts)_

## `arpl raw COMMAND [OPTIONS]`

Run a raw Nimiq JSON-RPC command

```
USAGE
  $ arpl raw COMMAND... [OPTIONS...]

DESCRIPTION
  Run a raw Nimiq JSON-RPC command
```

_See code: [src/commands/raw.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/raw.ts)_

## `arpl repl`

Open an interactive REPL session to run commands

```
USAGE
  $ arpl repl

DESCRIPTION
  Open an interactive REPL session to run commands

EXAMPLES
  $ repl
```

_See code: [@sisou/oclif-plugin-repl](https://github.com/sisou/oclif-plugin-repl/blob/v0.5.0/src/commands/repl.ts)_

## `arpl slot:get BLOCK_NUMBER`

Show the proposer slot of a block

```
USAGE
  $ arpl slot:get BLOCK_NUMBER [--offset <value>]

ARGUMENTS
  BLOCK_NUMBER  Block number

FLAGS
  --offset=<value>  View number (offset) to get the slot for (default: the offset of the existing block)

DESCRIPTION
  Show the proposer slot of a block

  Only available for the last two batches.
```

_See code: [src/commands/slot/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/slot/get.ts)_

## `arpl slot:penalized`

Show the slots that are disabled due to penalties in the current batch

```
USAGE
  $ arpl slot:penalized [--previous]

FLAGS
  --previous  Show the penalized slots of the previous batch instead

DESCRIPTION
  Show the slots that are disabled due to penalties in the current batch
```

_See code: [src/commands/slot/penalized.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/slot/penalized.ts)_

## `arpl stake:add WALLET VALUE`

Add stake to a staker

```
USAGE
  $ arpl stake:add WALLET VALUE [--address <value>] [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET  Address of unlocked account to add stake from
  VALUE   NIM amount to add

FLAGS
  --address=<value>         Staker address to add stake to (default: sender address)
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Add stake to a staker
```

_See code: [src/commands/stake/add.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/add.ts)_

## `arpl stake:deactivate WALLET [AMOUNT]`

Deactivate stake, for moving to another validator or retiring

```
USAGE
  $ arpl stake:deactivate WALLET [AMOUNT] [--all] [--fee-wallet <value> --fee <value>] [--dry] [--validity-start
    <value>]

ARGUMENTS
  WALLET    Address of unlocked account that owns the stake
  [AMOUNT]  Amount of NIM that should be deactivated. Omit this argument and pass --all instead to deactivate all active
            stake.

FLAGS
  --all                     Deactivate all active stake
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --fee-wallet=<value>      Address of unlocked account to pay the fee from (default: fee is paid from stake)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Deactivate stake, for moving to another validator or retiring
```

_See code: [src/commands/stake/deactivate.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/deactivate.ts)_

## `arpl stake:get STAKER_ADDRESS`

Show information for a staker

```
USAGE
  $ arpl stake:get STAKER_ADDRESS

ARGUMENTS
  STAKER_ADDRESS  Address of staker to show information for

DESCRIPTION
  Show information for a staker
```

_See code: [src/commands/stake/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/get.ts)_

## `arpl stake:list`

List the active validators and their stake (largest stake first)

```
USAGE
  $ arpl stake:list [--columns <value> | -x] [--filter <value>] [--no-header | [--csv | --no-truncate]]
    [--output csv|json] [--sort <value>]

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the active validators and their stake (largest stake first)
```

_See code: [src/commands/stake/list.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/list.ts)_

## `arpl stake:move WALLET NEW_VALIDATOR_ADDRESS`

Move stake to another validator (update)

```
USAGE
  $ arpl stake:move WALLET NEW_VALIDATOR_ADDRESS [--no-reactivate] [--fee-wallet <value> --fee <value>] [--dry]
    [--validity-start <value>]

ARGUMENTS
  WALLET                 Address of unlocked account that owns the stake
  NEW_VALIDATOR_ADDRESS  Address of the validator to move stake to

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --fee-wallet=<value>      Address of unlocked account to pay the fee from (default: fee is paid from stake)
  --no-reactivate           Do not reactivate all stake after changing delegation
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Move stake to another validator (update)
```

_See code: [src/commands/stake/move.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/move.ts)_

## `arpl stake:remove WALLET [AMOUNT]`

Remove stake (unstake) back to your account

```
USAGE
  $ arpl stake:remove WALLET [AMOUNT] [--all] [--recipient <value>] [--dry] [--fee <value>] [--validity-start
    <value>]

ARGUMENTS
  WALLET    Address of unlocked account that owns the stake
  [AMOUNT]  Amount of NIM that should be removed/unstaked. Omit this argument and pass --all instead to remove/unstake
            all retired stake.

FLAGS
  --all                     Remove/unstake all retired stake
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --recipient=<value>       Address to receive stake (default: WALLET)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Remove stake (unstake) back to your account

ALIASES
  $ arpl stake:unstake
```

_See code: [src/commands/stake/remove.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/remove.ts)_

## `arpl stake:retire WALLET [AMOUNT]`

Retire stake, for removing/unstaking

```
USAGE
  $ arpl stake:retire WALLET [AMOUNT] [--all] [--fee-wallet <value> --fee <value>] [--dry] [--validity-start
    <value>]

ARGUMENTS
  WALLET    Address of unlocked account that owns the stake
  [AMOUNT]  Amount of NIM that should be retired. Omit this argument and pass --all instead to retire all inactive
            stake.

FLAGS
  --all                     Retire all inactive stake
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --fee-wallet=<value>      Address of unlocked account to pay the fee from (default: fee is paid from stake)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Retire stake, for removing/unstaking
```

_See code: [src/commands/stake/retire.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/retire.ts)_

## `arpl stake:start WALLET VALIDATOR_ADDRESS VALUE`

Start staking with a validator (new staker)

```
USAGE
  $ arpl stake:start WALLET VALIDATOR_ADDRESS VALUE [--dry] [--fee <value>] [--validity-start <value>]
    [--staker-wallet <value>]

ARGUMENTS
  WALLET             Address of unlocked account to start staking from
  VALIDATOR_ADDRESS  Address of the validator to stake with
  VALUE              NIM amount to stake

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --staker-wallet=<value>   Address of unlocked staker account (default: WALLET)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Start staking with a validator (new staker)
```

_See code: [src/commands/stake/start.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/stake/start.ts)_

## `arpl status`

Show the current status of the node

```
USAGE
  $ arpl status

DESCRIPTION
  Show the current status of the node
```

_See code: [src/commands/status.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/status.ts)_

## `arpl transaction:decode TRANSACTION`

Show the contents of a serialized transaction

```
USAGE
  $ arpl transaction:decode TRANSACTION

ARGUMENTS
  TRANSACTION  Serialized transaction, hex-encoded (e.g. from a command run with --dry)

DESCRIPTION
  Show the contents of a serialized transaction

ALIASES
  $ arpl tx:decode
```

_See code: [src/commands/transaction/decode.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/transaction/decode.ts)_

## `arpl transaction:get HASH`

Show transaction information, also for transactions still in the mempool

```
USAGE
  $ arpl transaction:get HASH

ARGUMENTS
  HASH  Transaction hash of the transaction to get

DESCRIPTION
  Show transaction information, also for transactions still in the mempool

ALIASES
  $ arpl tx:get
```

_See code: [src/commands/transaction/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/transaction/get.ts)_

## `arpl transaction:push TRANSACTION`

Send a serialized transaction to the network

```
USAGE
  $ arpl transaction:push TRANSACTION [--high-priority]

ARGUMENTS
  TRANSACTION  Serialized transaction, hex-encoded (e.g. from a command run with --dry)

FLAGS
  --high-priority  Push into the mempool with high priority (requires a node with a mempool)

DESCRIPTION
  Send a serialized transaction to the network

  The node's mempool checks the transaction first, so invalid transactions are rejected right away.
  Nodes without a mempool only broadcast it.

ALIASES
  $ arpl tx:push
```

_See code: [src/commands/transaction/push.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/transaction/push.ts)_

## `arpl transaction:send WALLET RECIPIENT VALUE`

Send a transaction

```
USAGE
  $ arpl transaction:send WALLET RECIPIENT VALUE [--data <value>] [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET     Address of unlocked account to send transaction from
  RECIPIENT  Address of recipient
  VALUE      NIM amount to send

FLAGS
  --data=<value>            HEX-encoded data
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Send a transaction

ALIASES
  $ arpl tx:send
```

_See code: [src/commands/transaction/send.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/transaction/send.ts)_

## `arpl validator:auto-reactivate SETTING`

Turn automatic reactivation of the node's validator on or off

```
USAGE
  $ arpl validator:auto-reactivate SETTING

ARGUMENTS
  SETTING  (on|off) Whether the node should automatically reactivate its validator when it gets deactivated

DESCRIPTION
  Turn automatic reactivation of the node's validator on or off

  The setting is not saved: after a restart, the node's config file applies again.
```

_See code: [src/commands/validator/auto-reactivate.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/auto-reactivate.ts)_

## `arpl validator:dangerously-get-all`

List all validators in the staking contract (largest stake first)

```
USAGE
  $ arpl validator:dangerously-get-all [--columns <value> | -x] [--filter <value>] [--no-header | [--csv | --no-truncate]]
    [--output csv|json] [--sort <value>]

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List all validators in the staking contract (largest stake first)

  This iterates over all validators on the node, which is very expensive and can take a while.
  Use stake:list for only the currently active validators.
```

_See code: [src/commands/validator/dangerously-get-all.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/dangerously-get-all.ts)_

## `arpl validator:dangerously-get-stakers VALIDATOR_ADDRESS`

List the stakers delegating to a validator (largest stake first)

```
USAGE
  $ arpl validator:dangerously-get-stakers VALIDATOR_ADDRESS [--columns <value> | -x] [--filter <value>] [--no-header | [--csv |
    --no-truncate]] [--output csv|json] [--sort <value>]

ARGUMENTS
  VALIDATOR_ADDRESS  Address of the validator

FLAGS
  -x, --extended         show extra columns
      --columns=<value>  only show provided columns (comma-separated)
      --csv              output is csv format [alias: --output=csv]
      --filter=<value>   filter property by partial string matching, ex: name=foo
      --no-header        hide table header from output
      --no-truncate      do not truncate output to fit screen
      --output=<option>  output in a more machine friendly format
                         <options: csv|json>
      --sort=<value>     property to sort by (prepend '-' for descending)

DESCRIPTION
  List the stakers delegating to a validator (largest stake first)

  This iterates over all stakers on the node, which is very expensive and can take a while.
```

_See code: [src/commands/validator/dangerously-get-stakers.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/dangerously-get-stakers.ts)_

## `arpl validator:deactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY`

Deactivate an active validator

```
USAGE
  $ arpl validator:deactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY [--dry] [--fee <value>] [--validity-start
    <value>]

ARGUMENTS
  WALLET              Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS   Address of the validator
  SIGNING_SECRET_KEY  Secret key used to sign the deactivate transaction

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Deactivate an active validator
```

_See code: [src/commands/validator/deactivate.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/deactivate.ts)_

## `arpl validator:delete WALLET`

Delete a retired validator

```
USAGE
  $ arpl validator:delete WALLET [--deposit <value>] [--recipient <value>] [--dry] [--fee <value>] [--validity-start
    <value>]

ARGUMENTS
  WALLET  Address of unlocked account that owns the validator

FLAGS
  --deposit=<value>         Current validator deposit in Luna (default: detected)
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --recipient=<value>       Address to receive validator deposit (default: sender address)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Delete a retired validator

  The fee is paid from the returned deposit, so fee + returned value must equal the validator's current deposit.
  The deposit is the validator's balance when no stake is delegated to it, otherwise the policy deposit.
  Failed staking transactions reduce the deposit: use --deposit if it differs from both.
```

_See code: [src/commands/validator/delete.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/delete.ts)_

## `arpl validator:follow VALIDATOR_ADDRESS`

Stream the state of a validator at every election block live

```
USAGE
  $ arpl validator:follow VALIDATOR_ADDRESS

ARGUMENTS
  VALIDATOR_ADDRESS  Address of the validator to follow

DESCRIPTION
  Stream the state of a validator at every election block live
```

_See code: [src/commands/validator/follow.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/follow.ts)_

## `arpl validator:get VALIDATOR_ADDRESS`

Show information for a validator

```
USAGE
  $ arpl validator:get VALIDATOR_ADDRESS

ARGUMENTS
  VALIDATOR_ADDRESS  Address of validator to show information for

DESCRIPTION
  Show information for a validator
```

_See code: [src/commands/validator/get.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/get.ts)_

## `arpl validator:new WALLET SIGNING_SECRET_KEY VOTING_SECRET_KEY`

Register a new validator (requires 10k NIM deposit)

```
USAGE
  $ arpl validator:new WALLET SIGNING_SECRET_KEY VOTING_SECRET_KEY [--reward-address <value>] [--signal-data
    <value>] [--validator-address <value>] [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET              Address of unlocked account to send transaction from (deposit and fees are taken from this
                      account)
  SIGNING_SECRET_KEY  Secret key used to sign Micro blocks and retire, reactivate & unpark transactions (default:
                      sending address)
  VOTING_SECRET_KEY   BLS secret key used when signing votes (for Macro blocks and view changes)

FLAGS
  --dry                        Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>                Fee in Luna (default: 0)
  --reward-address=<value>     Reward address for the validator (default: sending address)
  --signal-data=<value>        32-byte signal data (default: none)
  --validator-address=<value>  Address of unlocked account that will own the validator (default: sending address)
  --validity-start=<value>     [default: +0] Validity start height of the transaction

DESCRIPTION
  Register a new validator (requires 10k NIM deposit)
```

_See code: [src/commands/validator/new.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/new.ts)_

## `arpl validator:reactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY`

Reactivate an inactive validator

```
USAGE
  $ arpl validator:reactivate WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY [--dry] [--fee <value>] [--validity-start
    <value>]

ARGUMENTS
  WALLET              Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS   Address of the validator
  SIGNING_SECRET_KEY  Secret key used to sign the reactivate transaction

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Reactivate an inactive validator
```

_See code: [src/commands/validator/reactivate.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/reactivate.ts)_

## `arpl validator:retire WALLET VALIDATOR_ADDRESS`

Retire an active or deactivated validator

```
USAGE
  $ arpl validator:retire WALLET VALIDATOR_ADDRESS [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET             Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS  Address of unlocked account that owns the validator

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Retire an active or deactivated validator
```

_See code: [src/commands/validator/retire.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/retire.ts)_

## `arpl validator:set-signal-data WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY [SIGNAL_DATA]`

Replace the signal data of a validator

```
USAGE
  $ arpl validator:set-signal-data WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY [SIGNAL_DATA] [--clear] [--dry] [--fee <value>]
    [--validity-start <value>]

ARGUMENTS
  WALLET              Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS   Address of the validator
  SIGNING_SECRET_KEY  Secret key used to sign the transaction
  [SIGNAL_DATA]       New 32-byte signal data, hex-encoded

FLAGS
  --clear                   Clear the signal data instead of setting it
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Replace the signal data of a validator

  Replaces the whole signal data field, including any signaled protocol version.
  Use validator:signal to only change the protocol version.
  Requires a protocol version with warm key signaling (v2).
```

_See code: [src/commands/validator/set-signal-data.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/set-signal-data.ts)_

## `arpl validator:signal WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY VERSION`

Signal support for a protocol version

```
USAGE
  $ arpl validator:signal WALLET VALIDATOR_ADDRESS SIGNING_SECRET_KEY VERSION [--dry] [--fee <value>]
    [--validity-start <value>]

ARGUMENTS
  WALLET              Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS   Address of the validator
  SIGNING_SECRET_KEY  Secret key used to sign the signal transaction
  VERSION             Protocol version to signal support for

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Signal support for a protocol version

  Only updates the protocol version in the validator's signal data, the rest of the field is kept.
  Requires a protocol version with warm key signaling (v2).
```

_See code: [src/commands/validator/signal.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/signal.ts)_

## `arpl validator:status`

Show the status of the validator run by the node

```
USAGE
  $ arpl validator:status

DESCRIPTION
  Show the status of the validator run by the node
```

_See code: [src/commands/validator/status.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/status.ts)_

## `arpl validator:update WALLET VALIDATOR_ADDRESS`

Update reward address or secret key of a validator

```
USAGE
  $ arpl validator:update WALLET VALIDATOR_ADDRESS [--reward-address <value>] [--signal-data <value>]
    [--signing-secret-key <value>] [--voting-secret-key <value>] [--dry] [--fee <value>] [--validity-start <value>]

ARGUMENTS
  WALLET             Address of unlocked account to send transaction from (fees are taken from this account)
  VALIDATOR_ADDRESS  Address of unlocked account that owns the validator

FLAGS
  --dry                         Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>                 Fee in Luna (default: 0)
  --reward-address=<value>      New reward address for the validator (default: no change)
  --signal-data=<value>         New 32-byte signal data, or "" to clear it (default: no change). Replaces the whole
                                field, including any signaled protocol version
  --signing-secret-key=<value>  New secret key used to sign Micro blocks and retire, reactivate & unpark transactions
                                (default: no change)
  --validity-start=<value>      [default: +0] Validity start height of the transaction
  --voting-secret-key=<value>   New BLS secret key used when signing votes (default: no change)

DESCRIPTION
  Update reward address or secret key of a validator
```

_See code: [src/commands/validator/update.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/validator/update.ts)_

## `arpl version`

```
USAGE
  $ arpl version [--json] [--verbose]

FLAGS
  --verbose  Show additional information about the CLI.

GLOBAL FLAGS
  --json  Format output as json.

FLAG DESCRIPTIONS
  --verbose  Show additional information about the CLI.

    Additionally shows the architecture, node version, operating system, and versions of plugins that the CLI is using.
```

_See code: [@oclif/plugin-version](https://github.com/oclif/plugin-version/blob/3.0.13/src/commands/version.ts)_

## `arpl vesting:create WALLET OWNER START TIME_STEP NUM_STEPS VALUE`

Create a vesting contract

```
USAGE
  $ arpl vesting:create WALLET OWNER START TIME_STEP NUM_STEPS VALUE [--dry] [--fee <value>] [--validity-start
    <value>]

ARGUMENTS
  WALLET     Address of unlocked account to fund the contract from (fees are also taken from this account)
  OWNER      Address that can withdraw the vested funds
  START      Date or timestamp in milliseconds at which vesting starts
  TIME_STEP  Time between releases, e.g. 30d, 12h or milliseconds
  NUM_STEPS  Number of releases, each releasing an equal part of the funds
  VALUE      Amount of NIM to lock in the contract

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --validity-start=<value>  [default: +0] Validity start height of the transaction

DESCRIPTION
  Create a vesting contract

  The funds are released in equal parts, the first one at start + time step.
```

_See code: [src/commands/vesting/create.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/vesting/create.ts)_

## `arpl vesting:redeem WALLET CONTRACT_ADDRESS`

Withdraw released funds from a vesting contract

```
USAGE
  $ arpl vesting:redeem WALLET CONTRACT_ADDRESS [--recipient <value>] [--value <value>] [--dry] [--fee <value>]
    [--validity-start <value>]

ARGUMENTS
  WALLET            Address of the unlocked owner account of the vesting contract
  CONTRACT_ADDRESS  Address of the vesting contract

FLAGS
  --dry                     Return serialized transaction without sending it (send later with transaction:push)
  --fee=<value>             Fee in Luna (default: 0)
  --recipient=<value>       Address to send the funds to (default: the owner account)
  --validity-start=<value>  [default: +0] Validity start height of the transaction
  --value=<value>           Amount of NIM to withdraw (default: all released funds minus the fee)

DESCRIPTION
  Withdraw released funds from a vesting contract

  The fee is paid from the contract.
```

_See code: [src/commands/vesting/redeem.ts](https://github.com/sisou/arpl/blob/v0.25.0/src/commands/vesting/redeem.ts)_
<!-- commandsstop -->

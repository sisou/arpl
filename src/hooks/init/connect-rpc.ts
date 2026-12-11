import {type Hook} from '@oclif/core'
import {parseArgs} from 'node:util'

import Rpc, {authHeader, connectionUrl} from '../../lib/rpc.js'

/**
 * Connects the REPL's websocket. One-shot commands connect in RpcCommand.init instead,
 * where the connection flags are parsed with the command's other flags.
 */
const hook: Hook<'init'> = async function (opts) {
  if (opts.id !== 'repl') return

  const {values} = parseArgs({
    allowPositionals: true,
    args: opts.argv,
    options: {
      auth: {short: 'a', type: 'string'},
      host: {short: 'h', type: 'string'},
      port: {short: 'p', type: 'string'},
      url: {short: 'u', type: 'string'},
    },
    strict: false,
  }) as {values: {auth?: string; host?: string; port?: string; url?: string}}

  const url = connectionUrl(values, true)
  try {
    await Rpc.init(url, 'socket', authHeader(values.auth))
    this.log('Connected to RPC-Websocket:', url.href)
  } catch (error) {
    this.error(`Could not connect to RPC-Websocket at ${url.href}: ${(error as Error).message}`)
  }
}

export default hook

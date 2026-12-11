import {type Hook} from '@oclif/core'

import Rpc, {type Socket} from '../../lib/rpc.js'

const hook: Hook<'postrun'> = async function (opts) {
  this.debug('POSTRUN HOOK')

  if (opts.Command.id !== 'repl') return

  (Rpc.getClient() as Socket).close()
  this.log('Closed RPC-Websocket')

  // The REPL command never returns, which as an unsettled top-level await in bin/run.js would end with exit code 13
  process.exit() // eslint-disable-line unicorn/no-process-exit
}

export default hook

import type ReplModule from '@sisou/oclif-plugin-repl/lib/commands/repl.js'

import {type Hook} from '@oclif/core'

import Rpc from '../../lib/rpc.js'

// The plugin is CommonJS, so from ESM its default export is a property of the module
type Repl = typeof ReplModule.default

const hook: Hook<'prerun'> = async function (opts) {
  if (opts.Command.id !== 'repl') return

  (opts.Command as unknown as Repl).postRun = repl => {
    repl.setPrompt(`${Rpc.getUrl().hostname} > `)
  }
}

export default hook

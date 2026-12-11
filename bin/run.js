#!/usr/bin/env node

import {execute} from '@oclif/core'

// Global flags that take a value; all others (-m/--metadata) are boolean
const VALUE_FLAGS = new Set(['--auth', '--host', '--port', '--timeout', '--url', '-a', '-h', '-p', '-t', '-u'])

/** Moves the command name first, so global flags can also be given before it (`arpl -p 8648 status`) */
function reorderArgv() {
  let i = 2
  for (; i < process.argv.length; i++) {
    const arg = process.argv[i]
    if (!arg.startsWith('-')) break // Found the command!
    // Skip the value, unless it is attached (--port=8648, -p8648)
    if (VALUE_FLAGS.has(arg)) i++
  }

  if (i === 2 || i >= process.argv.length) return

  const [command] = process.argv.splice(i, 1)
  process.argv.splice(2, 0, command)
}

reorderArgv()

await execute({dir: import.meta.url})

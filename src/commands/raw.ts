import {Args} from '@oclif/core'

import {RpcCommand} from '../lib/rpc-command'

export default class Raw extends RpcCommand {
  static args = {
    command: Args.string({
      required: true,
    }),
    options: Args.string({}),
  }

  static description = 'Run a raw Nimiq JSON-RPC command'

  // Disable argument validation
  static strict = false

  async run() {
    const {flags} = await this.parse(Raw)

    const [id, ...argv] = this.argv.filter((arg, i, arr) => {
      const isFlag = arg.startsWith('-')
      const isFlagArgument = i > 0 ? arr[i - 1].startsWith('-') && !arr[i - 1].includes('=') : false
      return !isFlag && !isFlagArgument
    })

    const params = argv.map((arg, index) => {
      let parseNumber = true

      // Do not parse validity start height
      if ((id.startsWith('create') || id.startsWith('send'))
        && id.endsWith('Transaction')
        && index === argv.length - 1
      ) parseNumber = false

      if (parseNumber && Number.parseFloat(arg).toString() === arg) return Number.parseFloat(arg)

      if (arg === 'true') return true
      if (arg === 'false') return false

      if (arg === 'null') return null

      if (arg.startsWith('{') && arg.endsWith('}')) {
        try {
          return JSON.parse(arg) as unknown
        } catch (error) {
          // Ignore
          console.warn(`Could not parse argument ${arg} as JSON: ${(error as Error).message}`)
        }
      }

      return arg
    })

    const {data, metadata} = await this.call<unknown>(id, params)

    console.dir(data, {depth: Infinity, maxArrayLength: Infinity})
    this.showMetadataIfRequested(metadata, flags)
  }
}

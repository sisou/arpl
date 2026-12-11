import {Help} from '@oclif/core'
import ansis from 'ansis'

export default class MyHelpClass extends Help {
  // the formatting responsible for the header
  // displayed for the root help
  formatRoot(): string {
    const connectionOptions = this.renderList([
      ['-u, --url', 'The URL of the RPC server, overwrites host and port options (default: [http|ws]://localhost:8648[/ws])'],
      ['-h, --host', 'Hostname of the RPC server (default: localhost)'],
      ['-p, --port', 'Port of the RPC server (default: 8648)'],
      ['-a, --auth', '<username:password> for RPC authorization (default: none)'],
    ], {
      indentation: 2,
      stripAnsi: this.opts.stripAnsi,
    })
    const requestOptions = this.renderList([
      ['-t, --timeout', 'Timeout for request in ms, set to 0 to disable (default: 5000)'],
      ['-m, --metadata', 'Show response metadata (default: false)'],
    ], {
      indentation: 2,
      stripAnsi: this.opts.stripAnsi,
    })

    return [
      super.formatRoot(),
      '',
      ansis.bold('CONNECTION OPTIONS'),
      this.indent(connectionOptions, 2),
      '',
      ansis.bold('REQUEST OPTIONS'),
      this.indent(requestOptions, 2),
    ].join('\n')
  }
}

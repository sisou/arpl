import {ux} from '@oclif/core'
import {Buffer} from 'node:buffer'
import {type IWSRequestParams, Client as WebsocketClient} from 'rpc-websockets'

import type {RpcResponse} from './server-types'

type WebsocketOptions = {
  binary?: boolean;
  compress?: boolean;
  fin?: boolean;
  mask?: boolean;
}

export type ConnectionOptions = {
  auth?: string;
  host?: string;
  port?: number | string;
  url?: string;
}

/** The URL of the RPC server from the connection options, defaulting to the local node */
export function connectionUrl(options: ConnectionOptions, socket: boolean): URL {
  if (options.url) return new URL(options.url)
  const host = `${options.host || 'localhost'}:${options.port || 8648}`
  return new URL(socket ? `ws://${host}/ws` : `http://${host}`)
}

/** The Authorization header for the given or environment credentials */
export function authHeader(auth?: string): string | undefined {
  const credentials = auth || (process.env.RPC_USERNAME && process.env.RPC_PASSWORD
    ? `${process.env.RPC_USERNAME}:${process.env.RPC_PASSWORD}`
    : undefined)
  return credentials ? `Basic ${Buffer.from(credentials).toString('base64')}` : undefined
}

function errorDataToString(data: unknown): string {
  return typeof data === 'string' ? data : JSON.stringify(data)
}

export class Socket extends WebsocketClient {
  public async call(method: string, params?: IWSRequestParams, timeout?: number, ws_opts?: WebsocketOptions):
  Promise<RpcResponse<unknown>> {
    // Show loading spinner if no result after 1s
    const loaderTimeout = setTimeout(() => {
      ux.action.start('Loading')
    }, 1000)

    return super
    .call(method, params || [], timeout, ws_opts)
    .then(result => {
      ux.action.stop()
      return result as RpcResponse<unknown>
    })
    .catch((error: unknown) => {
      const {data, message} = error as {data?: unknown; message?: string}
      if (data) throw new Error(`${message}: ${errorDataToString(data)}`)
      throw error
    })
    .finally(() => {
      clearTimeout(loaderTimeout)
    })
  }

  public onSubscription<R>(
    event: string,
    subscriptionId: number,
    listener: (message: RpcResponse<R>) => void,
    context?: unknown,
  ): this {
    return super.on(event, (message: unknown) => {
      if (typeof message !== 'object' || !message || typeof (message as {subscription?: unknown}).subscription !== 'number'
        || !('result' in message)) {
        throw new Error(`Unexpected format of subscription message ${JSON.stringify(message)}`)
      }

      const {result, subscription} = message as {result: RpcResponse<R>; subscription: number}
      if (subscription !== subscriptionId) return
      listener(result)
    }, context)
  }
}

export class Request {
  private count = 0

  constructor(
    private readonly url: string,
    private readonly auth?: string,
  ) {}

  public async call(method: string, params?: IWSRequestParams, timeout?: number): Promise<RpcResponse<unknown>> {
    return fetch(this.url, {
      body: JSON.stringify({
        id: this.count++,
        jsonrpc: '2.0',
        method,
        params: params || [],
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(this.auth && {Authorization: this.auth}),
      },
      method: 'POST',
      ...(timeout && {signal: AbortSignal.timeout(timeout)}),
    })
    .catch((error: unknown) => {
      if ((error as Error).name === 'TimeoutError') {
        throw new Error(`Request timed out after ${timeout} ms, use --timeout to wait longer`)
      }

      // Make connection errors readable instead of a generic "fetch failed"
      const {cause} = error as {cause?: {code?: string; errors?: Array<{message: string}>; message?: string}}
      const reason = cause?.message || cause?.errors?.map(({message}) => message).join(', ') || (error as Error).message
      throw Object.assign(new Error(`request to ${this.url} failed, reason: ${reason}`), {code: cause?.code})
    })
    .then(async response => {
      if (!response.ok) {
        if (response.status === 401) { // Unauthorized
          throw new Error('Server requires authorization. Use the --auth argument to set username and password.')
        }

        throw new Error(`Response status code not OK: ${response.status} ${response.statusText}`)
      }

      return response.json() as Promise<{error?: {data?: unknown; message: string}; result?: RpcResponse<unknown>}>
    })
    .then(data => {
      if (data.result) return data.result
      if (data.error) throw new Error(`${data.error.message}: ${errorDataToString(data.error.data)}`)
      throw new Error(`Unexpected format of data ${JSON.stringify(data)}`)
    })
  }
}

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export default class Rpc {
  private static connection: Request | Socket | undefined

  private static url: URL

  public static getClient(): Request | Socket {
    if (!this.connection) throw new Error('Not initialized, call init(<url>) first!')
    return this.connection
  }

  public static getUrl(): URL {
    return this.url
  }

  public static async init(url: URL, type: 'request', auth?: string): Promise<Request>
  public static async init(url: URL, type: 'socket', auth?: string): Promise<Socket>
  public static async init(url: URL, type: 'request' | 'socket', auth?: string) {
    this.url = url

    if (type === 'request') {
      this.connection = new Request(url.href, auth)
      return this.connection
    }

    return new Promise((resolve, reject) => {
      const connection = new Socket(url.href, {
        max_reconnects: 0, // no limit
        ...(auth && {headers: {Authorization: auth}}),
      })

      connection.on('open', () => {
        this.connection = connection
        resolve(this.connection)
      })

      connection.on('error', (error: Error) => {
        if (error.message.includes('401')) { // Unauthorized
          reject(new Error('Server requires authorization. Use the --auth argument to set username and password.'))
          return
        }

        reject(error)
      })
    })
  }

  public static isConnected(): boolean {
    return this.connection !== undefined
  }
}

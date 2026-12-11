import {ux} from '@oclif/core'
import {Buffer} from 'node:buffer'
import {EventEmitter} from 'node:events'

import type {RpcResponse} from './server-types.js'

const AUTH_REQUIRED = 'Server requires authorization. Use the --auth argument to set username and password.'

export type RpcParams = Record<string, unknown> | unknown[]

type RpcError = {code?: number; data?: unknown; message: string}

type RpcMessage = {
  error?: RpcError;
  id?: number;
  method?: string;
  params?: unknown;
  result?: unknown;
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

/** Makes network errors readable instead of a generic "fetch failed" */
function networkErrorReason(error: unknown): string {
  const {cause} = error as {cause?: {code?: string; errors?: Array<{message: string}>; message?: string}}
  return cause?.message || cause?.errors?.map(({message}) => message).join(', ') || cause?.code || (error as Error).message
}

function errorDataToString(data: unknown): string {
  return typeof data === 'string' ? data : JSON.stringify(data)
}

function rpcError({code, data, message}: RpcError, method: string): Error {
  // -32601: Method not found
  if (code === -32_601) {
    return new Error(`${message}: ${method}. The node may run an older version, or not allow this method in its RPC server settings.`)
  }

  return new Error(data === undefined || data === null ? message : `${message}: ${errorDataToString(data)}`)
}

/** Explains HTTP status codes that the RPC server responds with */
function httpStatusError(response: Response, url: string): Error {
  switch (response.status) {
  case 401: {
    return new Error(AUTH_REQUIRED)
  }

  case 403: {
    return new Error(`The node refused the request to ${url} (403 Forbidden), check its RPC server settings`)
  }

  case 404: {
    return new Error(`No RPC server at ${url} (404 Not Found)`)
  }

  case 405: {
    return new Error(`${url} does not accept HTTP requests. If it is a websocket URL, use it with the repl command, `
      + 'or the address without /ws for single commands.')
  }

  default: {
    return new Error(`Request to ${url} failed: ${response.status} ${response.statusText}`)
  }
  }
}

function timeoutError(timeout: number): Error {
  return new Error(`Request timed out after ${timeout} ms, use --timeout to wait longer`)
}

/**
 * JSON-RPC client over a websocket, for the REPL. Notifications (subscription messages) are emitted as events
 * named by their method. Reconnects when the connection is lost.
 */
// EventEmitter instead of EventTarget, as notifications are not DOM events
// eslint-disable-next-line unicorn/prefer-event-target
export class Socket extends EventEmitter {
  private closed = false

  private count = 0

  private readonly pending = new Map<number, {
    method: string;
    reject: (error: Error) => void;
    resolve: (result: unknown) => void;
  }>()

  private ws?: WebSocket

  constructor(
    private readonly url: string,
    private readonly auth?: string,
  ) {
    super()
  }

  public async call(method: string, params?: RpcParams, timeout?: number): Promise<RpcResponse<unknown>> {
    const {ws} = this
    if (ws?.readyState !== WebSocket.OPEN) throw new Error(`Not connected to ${this.url}, reconnecting...`)

    // Show loading spinner if no result after 1s
    const loaderTimeout = setTimeout(() => {
      ux.action.start('Loading')
    }, 1000)

    const id = this.count++
    let timer: NodeJS.Timeout | undefined
    return new Promise<unknown>((resolve, reject) => {
      this.pending.set(id, {method, reject, resolve})
      if (timeout) {
        timer = setTimeout(() => {
          this.pending.delete(id)
          reject(timeoutError(timeout))
        }, timeout)
      }

      ws.send(JSON.stringify({
        id, jsonrpc: '2.0', method, params: params || [],
      }))
    })
    .then(result => {
      ux.action.stop()
      return result as RpcResponse<unknown>
    })
    .finally(() => {
      clearTimeout(loaderTimeout)
      clearTimeout(timer)
      if (ux.action.running) ux.action.stop('!')
    })
  }

  public close(): void {
    this.closed = true
    this.ws?.close()
  }

  /** Opens the connection, resolving once it is open */
  public async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.url, {headers: this.auth ? {Authorization: this.auth} : {}})
      let opened = false

      ws.addEventListener('open', () => {
        opened = true
        this.ws = ws
        resolve()
      })

      ws.addEventListener('error', () => {
        if (!opened) reject(new Error('Connection failed'))
      })

      ws.addEventListener('message', ({data}) => {
        this.handleMessage(String(data))
      })

      ws.addEventListener('close', () => {
        if (!opened) return
        for (const request of this.pending.values()) request.reject(new Error('Connection closed'))
        this.pending.clear()
        if (!this.closed) this.reconnect()
      })
    })
  }

  public onSubscription<R>(
    event: string,
    subscriptionId: number,
    listener: (message: RpcResponse<R>) => void,
  ): this {
    return this.on(event, (message: unknown) => {
      if (typeof message !== 'object' || !message || typeof (message as {subscription?: unknown}).subscription !== 'number'
        || !('result' in message)) {
        throw new Error(`Unexpected format of subscription message ${JSON.stringify(message)}`)
      }

      const {result, subscription} = message as {result: RpcResponse<R>; subscription: number}
      if (subscription !== subscriptionId) return
      listener(result)
    })
  }

  private handleMessage(raw: string): void {
    let message: RpcMessage
    try {
      message = JSON.parse(raw) as RpcMessage
    } catch {
      return
    }

    if (message.id === undefined || message.id === null) {
      if (message.method) this.emit(message.method, message.params)
      return
    }

    const pending = this.pending.get(message.id)
    if (!pending) return
    this.pending.delete(message.id)
    if (message.error) pending.reject(rpcError(message.error, pending.method))
    else pending.resolve(message.result)
  }

  private reconnect(): void {
    setTimeout(() => {
      if (this.closed) return
      this.connect().catch(() => {
        this.reconnect()
      })
    }, 1000)
  }
}

export class Request {
  private count = 0

  constructor(
    private readonly url: string,
    private readonly auth?: string,
  ) {}

  public async call(method: string, params?: RpcParams, timeout?: number): Promise<RpcResponse<unknown>> {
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
        throw timeoutError(timeout!)
      }

      const {cause} = error as {cause?: {code?: string}}
      throw Object.assign(new Error(`request to ${this.url} failed, reason: ${networkErrorReason(error)}`), {code: cause?.code})
    })
    .then(async response => {
      if (!response.ok) throw httpStatusError(response, this.url)

      return response.json() as Promise<{error?: RpcError; result?: RpcResponse<unknown>}>
    })
    .then(data => {
      if (data.result) return data.result
      if (data.error) throw rpcError(data.error, method)
      throw new Error(`Unexpected format of data ${JSON.stringify(data)}`)
    })
  }
}

/**
 * The built-in WebSocket does not say why a connection failed,
 * so find out with a plain HTTP request to the same address
 */
async function websocketFailure(url: URL, auth?: string): Promise<Error> {
  const httpUrl = new URL(url)
  httpUrl.protocol = url.protocol === 'wss:' ? 'https:' : 'http:'
  try {
    const response = await fetch(httpUrl, {
      headers: auth ? {Authorization: auth} : {},
      signal: AbortSignal.timeout(5000),
    })
    if (response.status === 401) return new Error(AUTH_REQUIRED)
    return new Error(`The server does not accept websocket connections at ${url.pathname} (HTTP status ${response.status})`)
  } catch (error) {
    return new Error(networkErrorReason(error))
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

    const connection = new Socket(url.href, auth)
    try {
      await connection.connect()
    } catch {
      throw await websocketFailure(url, auth)
    }

    this.connection = connection
    return connection
  }

  public static isConnected(): boolean {
    return this.connection !== undefined
  }
}

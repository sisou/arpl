import {Flags} from '@oclif/core'

/** Replacement for the table helper of the deprecated cli-ux package */

export type Column<T> = {
  /** Only show this column with --extended (or when selected with --columns) */
  extended?: boolean;
  /** Get the cell value from a row, defaults to the property with the column's key */
  get?: (row: T) => unknown;
  /** Column header, defaults to the capitalized column key */
  header?: string;
}

export const tableFlags = {
  columns: Flags.string({
    description: 'only show provided columns (comma-separated)',
    exclusive: ['extended'],
  }),
  csv: Flags.boolean({
    description: 'output is csv format [alias: --output=csv]',
    exclusive: ['no-truncate'],
  }),
  extended: Flags.boolean({
    char: 'x',
    description: 'show extra columns',
    exclusive: ['columns'],
  }),
  filter: Flags.string({
    description: 'filter property by partial string matching, ex: from=NQ07',
  }),
  'no-header': Flags.boolean({
    description: 'hide table header from output',
    exclusive: ['csv'],
  }),
  'no-truncate': Flags.boolean({
    description: 'do not truncate output to fit screen',
    exclusive: ['csv'],
  }),
  output: Flags.string({
    description: 'output in a more machine friendly format',
    exclusive: ['no-truncate', 'csv'],
    options: ['csv', 'json'],
  }),
  sort: Flags.string({
    description: 'property to sort by (prepend \'-\' for descending)',
  }),
}

export type TableFlags = {
  columns?: string;
  csv?: boolean;
  extended?: boolean;
  filter?: string;
  'no-header'?: boolean;
  'no-truncate'?: boolean;
  output?: string;
  sort?: string;
}

type Row = Record<string, unknown>

function cellToString(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return value.toString()
  return JSON.stringify(value) ?? ''
}

function csvEscape(value: string): string {
  return /[",\r\n]/v.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return cellToString(a).localeCompare(cellToString(b))
}

export function printTable<T>(
  log: (line: string) => void,
  data: T[],
  columns: Record<string, Column<T>>,
  flags: TableFlags,
): void {
  const keys = Object.keys(columns)
  const header = (key: string) => columns[key].header ?? (key.charAt(0).toUpperCase() + key.slice(1))
  const findKey = (name: string) => {
    const lowerName = name.trim().toLowerCase()
    return keys.find(key => key.toLowerCase() === lowerName || header(key).toLowerCase() === lowerName)
  }

  let rows: Row[] = data.map(item => Object.fromEntries(keys.map(key => {
    const column = columns[key]
    return [key, column.get ? column.get(item) : (item as Row)[key]]
  })))

  if (flags.filter) {
    const [name, ...rest] = flags.filter.split('=')
    const key = findKey(name)
    if (!key) throw new Error(`Unknown column ${name} in --filter`)
    const search = rest.join('=').toLowerCase()
    rows = rows.filter(row => cellToString(row[key]).toLowerCase().includes(search))
  }

  if (flags.sort) {
    const sorters = flags.sort.split(',').map(name => {
      const descending = name.startsWith('-')
      const key = findKey(descending ? name.slice(1) : name)
      if (!key) throw new Error(`Unknown column ${name} in --sort`)
      return {descending, key}
    })
    rows.sort((a, b) => {
      for (const {descending, key} of sorters) {
        const result = compare(a[key], b[key])
        if (result !== 0) return descending ? -result : result
      }

      return 0
    })
  }

  let shownKeys = keys
  if (flags.columns) {
    shownKeys = flags.columns.split(',').map(name => {
      const key = findKey(name)
      if (!key) throw new Error(`Unknown column ${name} in --columns`)
      return key
    })
  } else if (!flags.extended) {
    shownKeys = keys.filter(key => !columns[key].extended)
  }

  const output = flags.csv ? 'csv' : flags.output

  if (output === 'json') {
    log(JSON.stringify(rows.map(row => Object.fromEntries(shownKeys.map(key => [key, row[key]]))), null, 2))
    return
  }

  if (output === 'csv') {
    if (!flags['no-header']) log(shownKeys.map(key => csvEscape(header(key))).join(','))
    for (const row of rows) log(shownKeys.map(key => csvEscape(cellToString(row[key]))).join(','))
    return
  }

  const cells = rows.map(row => shownKeys.map(key => cellToString(row[key])))
  const widths = shownKeys.map((key, i) => Math.max(header(key).length, ...cells.map(line => line[i].length)))
  const maxWidth = process.stdout.isTTY && !flags['no-truncate'] ? process.stdout.columns : Infinity
  const render = (line: string[]) => {
    const text = ` ${line.map((cell, i) => cell.padEnd(widths[i])).join(' ')}`.trimEnd()
    return text.length > maxWidth ? `${text.slice(0, maxWidth - 1)}…` : text
  }

  if (!flags['no-header']) {
    log(render(shownKeys.map(key => header(key))))
    log(render(widths.map(width => '─'.repeat(width))))
  }

  for (const line of cells) log(render(line))
}

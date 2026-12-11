import {Flags} from '@oclif/core'
import {inspect} from 'node:util'

/**
 * Replacement for the table helper of the deprecated cli-ux package,
 * producing the same output (cell values are strings, also in JSON and CSV output)
 */

export type Column<T> = {
  /** Only show this column with --extended (or when selected with --columns) */
  extended?: boolean;
  /** Get the cell value from a row, defaults to the property with the column's key */
  get?: (row: T) => unknown;
  /** Column header, defaults to the capitalized column key (underscores replaced by spaces) */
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
    description: 'filter property by partial string matching, ex: name=foo',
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
  return typeof value === 'string' ? value : inspect(value, {breakLength: Infinity})
}

/** Like cli-ux: if any cell of a row needs escaping, all cells of that row are quoted */
function csvRow(cells: string[]): string {
  const needsEscaping = cells.some(cell => /[",\r\n]/v.test(cell))
  return cells.map(cell => needsEscaping ? `"${cell.replaceAll('"', '""')}"` : cell).join(',')
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return cellToString(a).localeCompare(cellToString(b))
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

export function printTable<T>(
  log: (line: string) => void,
  data: T[],
  columns: Record<string, Column<T>>,
  flags: TableFlags,
): void {
  const keys = Object.keys(columns)
  const header = (key: string) => columns[key].header ?? capitalize(key.replaceAll('_', ' '))
  const findKey = (name: string) => {
    const lowerName = name.trim().toLowerCase()
    return keys.find(key => key.toLowerCase() === lowerName || header(key).toLowerCase() === lowerName)
  }

  let rows: Row[] = data.map(item => Object.fromEntries(keys.map(key => {
    const column = columns[key]
    return [key, column.get ? column.get(item) : (item as Row)[key]]
  })))

  if (flags.filter) {
    // `column=regex`, or `-column=regex` to exclude matching rows
    const [name, regex] = flags.filter.split('=', 2)
    const isNot = name.startsWith('-')
    const key = findKey(isNot ? name.slice(1) : name)
    if (!key || !regex) throw new Error('Filter flag has an invalid value')
    const pattern = new RegExp(regex) // eslint-disable-line require-unicode-regexp -- user-provided, same as cli-ux
    rows = rows.filter(row => pattern.test(cellToString(row[key])) !== isNot)
  }

  if (flags.sort) {
    // Unknown columns are ignored, like in cli-ux
    const sorters = flags.sort.split(',').flatMap(name => {
      const descending = name.startsWith('-')
      const key = findKey(descending ? name.slice(1) : name)
      return key ? [{descending, key}] : []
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
    // Unknown columns are ignored, like in cli-ux
    shownKeys = [...new Set(flags.columns.split(',').flatMap(name => findKey(name) ?? []))]
  } else if (!flags.extended) {
    shownKeys = keys.filter(key => !columns[key].extended)
  }

  const output = flags.csv ? 'csv' : flags.output

  if (output === 'json') {
    log(JSON.stringify(rows.map(row => Object.fromEntries(shownKeys.map(key => [key, cellToString(row[key])]))), null, 2))
    return
  }

  if (output === 'csv') {
    if (!flags['no-header']) log(shownKeys.map(key => header(key)).join(','))
    for (const row of rows) log(csvRow(shownKeys.map(key => cellToString(row[key]))))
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

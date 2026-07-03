/** Shared types for the Chart MCP App UI */

export interface ColumnDef {
  accessorKey: string
  header: string
  dataType?: 'string' | 'number' | 'date' | 'boolean'
  width?: number
  enableFilter?: boolean
  enableChartSeries?: boolean
  enableChartCategory?: boolean
  enableChartValue?: boolean
}

export type ViewType =
  | 'table'
  | 'candlestick'
  | 'line'
  | 'bar'
  | 'pie'
  | 'histogram'
  | 'heatmap'

export interface ChartMapping {
  category?: string
  values?: string[]
  series?: string
  secondaryAxis?: {
    values: string[]
  }
}

export interface FilterExpression {
  column: string
  operator:
    | 'eq'
    | 'neq'
    | 'gt'
    | 'gte'
    | 'lt'
    | 'lte'
    | 'contains'
    | 'between'
    | 'in'
    | 'startsWith'
    | 'endsWith'
  value: unknown
  value2?: unknown
}

export interface ViewConfig {
  viewType?: ViewType
  chartMapping?: ChartMapping
  filters?: FilterExpression[]
}

export interface ChartCardInput {
  title: string
  footer: string
  columns: ColumnDef[]
  data: Record<string, unknown>[]
  config?: ViewConfig
}

export const VIEW_TYPE_LABELS: Record<ViewType, string> = {
  table: 'Table',
  candlestick: 'Candlestick',
  line: 'Line',
  bar: 'Column',
  pie: 'Pie',
  histogram: 'Histogram',
  heatmap: 'Heatmap',
}

export const OPERATOR_LABELS: Record<string, string> = {
  eq: '=',
  neq: '≠',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  contains: 'Contains',
  between: 'Between',
  in: 'In list',
  startsWith: 'Starts with',
  endsWith: 'Ends with',
}

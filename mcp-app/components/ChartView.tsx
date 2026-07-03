/**
 * Chart view dispatcher — renders the appropriate ECharts component
 * based on the configured view type.
 */
import type { ColumnDef, ViewType, ChartMapping } from './types'
import { CandlestickChart } from './charts/CandlestickChart'
import { LineChart } from './charts/LineChart'
import { BarChart } from './charts/BarChart'
import { PieChart } from './charts/PieChart'
import { HistogramChart } from './charts/HistogramChart'
import { HeatmapChart } from './charts/HeatmapChart'

interface ChartViewProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  viewType: ViewType
  mapping: ChartMapping
}

export function ChartView({ data, columns, viewType, mapping }: ChartViewProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
        No data to display
      </div>
    )
  }

  const props = { data, columns, mapping }

  switch (viewType) {
    case 'candlestick':
      return <CandlestickChart {...props} />
    case 'line':
      return <LineChart {...props} />
    case 'bar':
      return <BarChart {...props} />
    case 'pie':
      return <PieChart {...props} />
    case 'histogram':
      return <HistogramChart {...props} />
    case 'heatmap':
      return <HeatmapChart {...props} />
    default:
      return (
        <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
          Unknown chart type: {viewType}
        </div>
      )
  }
}

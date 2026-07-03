/** Candlestick chart with volume — for OHLCV financial data */
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { ColumnDef, ChartMapping } from '../types'

interface CandlestickChartProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  mapping: ChartMapping
}

export function CandlestickChart({ data, columns, mapping }: CandlestickChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return
    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current, undefined, { renderer: 'canvas' })
    }
    const chart = instanceRef.current

    const catKey = mapping.category ?? (columns[0]?.accessorKey || 'date')
    const dateCol = columns.find((c) => c.accessorKey === catKey)
    const dateKey = dateCol?.accessorKey || 'Date'

    // Find OHLCV columns by common names or mapping
    const openKey = columns.find((c) => /open/i.test(c.accessorKey))?.accessorKey || 'Open'
    const highKey = columns.find((c) => /high/i.test(c.accessorKey))?.accessorKey || 'High'
    const lowKey = columns.find((c) => /low/i.test(c.accessorKey))?.accessorKey || 'Low'
    const closeKey = columns.find((c) => /close/i.test(c.accessorKey))?.accessorKey || 'Close'
    const volumeKey = columns.find((c) => /volume/i.test(c.accessorKey))?.accessorKey

    const dates: string[] = []
    const ohlc: number[][] = []
    const volumes: number[] = []

    data.forEach((row) => {
      const d = row[dateKey]
      dates.push(d ? String(d) : '')
      ohlc.push([
        Number(row[openKey] ?? 0),
        Number(row[closeKey] ?? 0),
        Number(row[lowKey] ?? 0),
        Number(row[highKey] ?? 0),
      ])
      volumes.push(Number(row[volumeKey ?? ''] ?? 0))
    })

    try {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
        },
        grid: [
          { left: '8%', right: '8%', top: '8%', height: '55%' },
          { left: '8%', right: '8%', top: '72%', height: '20%' },
        ],
        xAxis: [
          {
            type: 'category',
            data: dates,
            axisLine: { lineStyle: { color: '#888' } },
            axisLabel: { fontSize: 10 },
            gridIndex: 0,
          },
          {
            type: 'category',
            data: dates,
            axisLine: { lineStyle: { color: '#888' } },
            axisLabel: { fontSize: 10, show: false },
            gridIndex: 1,
          },
        ],
        yAxis: [
          {
            type: 'value',
            scale: true,
            splitLine: { lineStyle: { type: 'dashed', color: '#ccc' } },
            axisLabel: { fontSize: 10 },
            gridIndex: 0,
          },
          {
            type: 'value',
            scale: true,
            splitLine: { show: false },
            axisLabel: { fontSize: 10 },
            gridIndex: 1,
          },
        ],
        series: [
          {
            type: 'candlestick',
            name: 'OHLC',
            data: ohlc,
            xAxisIndex: 0,
            yAxisIndex: 0,
            itemStyle: {
              color: '#22c55e',
              color0: '#ef4444',
              borderColor: '#22c55e',
              borderColor0: '#ef4444',
            },
          },
          ...(volumeKey
            ? [
                {
                  type: 'bar',
                  name: 'Volume',
                  data: volumes,
                  xAxisIndex: 1,
                  yAxisIndex: 1,
                  itemStyle: {
                    color: '#3b82f6',
                  },
                },
              ]
            : []),
        ],
      }, true)
    } catch (err) {
      console.error('[CandlestickChart] setOption error:', err)
    }

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [data, columns, mapping])

  // Dispose on unmount only
  useEffect(() => {
    return () => {
      if (instanceRef.current) {
        instanceRef.current.dispose()
        instanceRef.current = null
      }
    }
  }, [])

  return <div ref={chartRef} className="w-full" style={{ height: 400 }} />
}

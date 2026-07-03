/** Pie chart — uses category as name, first value as value */
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { ColumnDef, ChartMapping } from '../types'

interface PieChartProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  mapping: ChartMapping
}

export function PieChart({ data, columns, mapping }: PieChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return
    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current, undefined, { renderer: 'canvas' })
    }
    const chart = instanceRef.current

    const nameKey = mapping.category ?? columns[0]?.accessorKey
    const valueKey = (mapping.values ?? [])[0] ?? columns[1]?.accessorKey

    const MAX_SLICES = 20
    const sliced = data.slice(0, MAX_SLICES)

    const pieData = sliced.map((row) => ({
      name: String(row[nameKey ?? ''] ?? ''),
      value: Number(row[valueKey ?? ''] ?? 0),
    }))

    try {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
        },
        legend: {
          bottom: 0,
          type: 'scroll',
          textStyle: { fontSize: 10 },
        },
        series: [
          {
            type: 'pie',
            radius: ['30%', '60%'],
            center: ['50%', '45%'],
            data: pieData,
            label: { fontSize: 10 },
            emphasis: {
              label: { fontSize: 12, fontWeight: 'bold' },
              itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' },
            },
          },
        ],
      }, true)
    } catch (err) {
      console.error('[PieChart] setOption error:', err)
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

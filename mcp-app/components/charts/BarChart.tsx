/** Column/Bar chart — supports multiple value series and grouping */
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { ColumnDef, ChartMapping } from '../types'

interface BarChartProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  mapping: ChartMapping
}

export function BarChart({ data, columns, mapping }: BarChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<echarts.ECharts | null>(null)
  const readyRef = useRef(false)

  useEffect(() => {
    if (!chartRef.current) return
    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current, undefined, { renderer: 'canvas' })
      readyRef.current = true
    }
    const chart = instanceRef.current

    const catKey = mapping.category ?? columns[0]?.accessorKey
    const values = mapping.values ?? [columns[1]?.accessorKey].filter(Boolean)
    const categories = data.map((r) => String(r[catKey ?? ''] ?? ''))

    const mainSeries = values.map((key) => ({
      type: 'bar' as const,
      name: columns.find((c) => c.accessorKey === key)?.header ?? key,
      data: data.map((r) => Number(r[key] ?? 0)),
      yAxisIndex: 0,
    }))

    const secondaryValues = mapping.secondaryAxis?.values ?? []
    const secondarySeries = secondaryValues.map((key) => ({
      type: 'bar' as const,
      name: columns.find((c) => c.accessorKey === key)?.header ?? key,
      data: data.map((r) => Number(r[key] ?? 0)),
      yAxisIndex: 1,
      itemStyle: { opacity: 0.6 },
    }))

    try {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: { trigger: 'axis' },
        legend: {
          bottom: 0,
          textStyle: { fontSize: 10 },
          type: 'scroll',
        },
        grid: { left: '8%', right: '8%', top: '8%', bottom: '24%' },
        xAxis: {
          type: 'category',
          data: categories,
          axisLabel: { fontSize: 10, rotate: 30 },
          axisLine: { lineStyle: { color: '#888' } },
        },
        yAxis: [
          {
            type: 'value',
            scale: true,
            splitLine: { lineStyle: { type: 'dashed', color: '#ccc' } },
            axisLabel: { fontSize: 10 },
          },
          ...(secondaryValues.length > 0
            ? [
                {
                  type: 'value' as const,
                  scale: true,
                  splitLine: { show: false },
                  axisLabel: { fontSize: 10 },
                },
              ]
            : []),
        ],
        series: [...mainSeries, ...secondarySeries],
      }, true)
    } catch (err) {
      console.error('[BarChart] setOption error:', err)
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
        readyRef.current = false
      }
    }
  }, [])

  return <div ref={chartRef} className="w-full" style={{ height: 400 }} />
}

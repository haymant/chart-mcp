/** Histogram chart — bins a numeric value column */
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { ColumnDef, ChartMapping } from '../types'

interface HistogramChartProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  mapping: ChartMapping
}

export function HistogramChart({ data, columns, mapping }: HistogramChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return
    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current, undefined, { renderer: 'canvas' })
    }
    const chart = instanceRef.current

    const valKey = (mapping.values ?? [])[0] ?? columns[1]?.accessorKey
    const values = data.map((r) => Number(r[valKey ?? ''] ?? 0)).filter((v) => !isNaN(v))

    if (values.length === 0) {
      chart.clear()
      return
    }

    // Scott's normal reference rule for bin count
    const binCount = Math.min(Math.ceil(Math.sqrt(values.length)), 30)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const binWidth = (max - min) / binCount || 1

    const bins: number[] = new Array(binCount).fill(0)
    const labels: string[] = []

    for (let i = 0; i < binCount; i++) {
      const lo = min + i * binWidth
      const hi = lo + binWidth
      labels.push(`${lo.toFixed(2)}–${hi.toFixed(2)}`)
    }

    values.forEach((v) => {
      const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1)
      bins[idx]++
    })

    try {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const p = (params as Array<{ axisValueLabel: string; value: number }>)[0]
            return `${p.axisValueLabel}<br/>Count: <strong>${p.value}</strong>`
          },
        },
        grid: { left: '10%', right: '8%', top: '8%', bottom: '12%' },
        xAxis: {
          type: 'category',
          data: labels,
          axisLabel: { fontSize: 9, rotate: 45 },
          axisLine: { lineStyle: { color: '#888' } },
        },
        yAxis: {
          type: 'value',
          axisLabel: { fontSize: 10 },
          splitLine: { lineStyle: { type: 'dashed', color: '#ccc' } },
        },
        series: [
          {
            type: 'bar',
            data: bins,
            itemStyle: {
              color: '#6366f1',
            },
            barWidth: '90%',
          },
        ],
      }, true)
    } catch (err) {
      console.error('[HistogramChart] setOption error:', err)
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

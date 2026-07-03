/** Heatmap chart — for option chain or matrix data display */
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { ColumnDef, ChartMapping } from '../types'

interface HeatmapChartProps {
  data: Record<string, unknown>[]
  columns: ColumnDef[]
  mapping: ChartMapping
}

export function HeatmapChart({ data, columns, mapping }: HeatmapChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return
    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current, undefined, { renderer: 'canvas' })
    }
    const chart = instanceRef.current

    const catKey = mapping.category ?? columns[0]?.accessorKey
    const seriesKey = mapping.series ?? columns[1]?.accessorKey
    const valKey = (mapping.values ?? [])[0] ?? columns[2]?.accessorKey

    if (!catKey || !valKey) {
      chart.clear()
      return
    }

    // Build heatmap grid: rows = categories, cols = series (or vice versa)
    const categories = [...new Set(data.map((r) => String(r[catKey] ?? '')))]
    const series =
      seriesKey
        ? [...new Set(data.map((r) => String(r[seriesKey] ?? '')))]
        : ['Value']

    const heatData: [number, number, number][] = []

    data.forEach((row, idx) => {
      const rowCat = String(row[catKey] ?? '')
      const rowSeries = seriesKey ? String(row[seriesKey] ?? '') : 'Value'
      const x = categories.indexOf(rowCat)
      const y = series.indexOf(rowSeries)
      if (x !== -1 && y !== -1) {
        heatData.push([x, y, Number(row[valKey] ?? 0)])
      }
    })

    try {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          formatter: (params: unknown) => {
            const p = params as { value: number[]; name: string }
            const [x, y, val] = p.value
            return `${categories[x]} / ${series[y]}<br/>Value: <strong>${val.toFixed(4)}</strong>`
          },
        },
        grid: { left: '10%', right: '12%', top: '8%', bottom: '12%' },
        xAxis: {
          type: 'category',
          data: categories,
          axisLabel: { fontSize: 9, rotate: 45 },
          splitArea: { show: true },
        },
        yAxis: {
          type: 'category',
          data: series,
          axisLabel: { fontSize: 9 },
          splitArea: { show: true },
        },
        visualMap: {
          min: Math.min(...heatData.map((d) => d[2])),
          max: Math.max(...heatData.map((d) => d[2])),
          calculable: true,
          orient: 'vertical',
          right: '1%',
          top: '8%',
          bottom: '12%',
          inRange: {
            color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027'],
          },
          textStyle: { fontSize: 9 },
        },
        series: [
          {
            type: 'heatmap',
            data: heatData,
            label: {
              show: heatData.length < 100,
              fontSize: 9,
            },
            emphasis: {
              itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' },
            },
          },
        ],
      }, true)
    } catch (err) {
      console.error('[HeatmapChart] setOption error:', err)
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

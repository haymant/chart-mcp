/**
 * View / Edit dialog — allows switching between table and chart views,
 * selecting chart type, and configuring data mappings.
 */
import { useState } from 'react'
import type { ColumnDef, ViewType, ChartMapping, ViewConfig } from './types'
import { VIEW_TYPE_LABELS } from './types'
import { CloseIcon, TableIcon, ChartIcon } from './ToolbarIcons'

interface ViewEditDialogProps {
  columns: ColumnDef[]
  currentConfig: ViewConfig
  onApply: (config: ViewConfig) => void
  onClose: () => void
}

const CHART_TYPES: ViewType[] = [
  'candlestick',
  'line',
  'bar',
  'pie',
  'histogram',
  'heatmap',
]

export function ViewEditDialog({
  columns,
  currentConfig,
  onApply,
  onClose,
}: ViewEditDialogProps) {
  const [viewType, setViewType] = useState<ViewType>(
    currentConfig.viewType ?? 'table',
  )
  const [mapping, setMapping] = useState<ChartMapping>(
    currentConfig.chartMapping ?? {},
  )
  const [enableSecondaryAxis, setEnableSecondaryAxis] = useState(
    !!currentConfig.chartMapping?.secondaryAxis,
  )

  const numericColumns = columns.filter(
    (c) => c.dataType === 'number' || c.enableChartValue,
  )
  const categoryColumns = columns.filter(
    (c) =>
      c.dataType === 'string' ||
      c.dataType === 'date' ||
      c.enableChartCategory,
  )
  const allColumns = columns

  const handleApply = () => {
    const newConfig: ViewConfig = {
      viewType,
      chartMapping: {
        ...mapping,
        secondaryAxis: enableSecondaryAxis
          ? { values: mapping.secondaryAxis?.values ?? [] }
          : undefined,
      },
    }
    onApply(newConfig)
    onClose()
  }

  const toggleSecondaryValue = (key: string) => {
    const current = mapping.secondaryAxis?.values ?? []
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key]
    setMapping((prev) => ({
      ...prev,
      secondaryAxis: { values: next },
    }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">View Settings</h3>
          <CloseIcon onClick={onClose} />
        </div>

        {/* View type selector */}
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            View Type
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                viewType === 'table'
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border hover:bg-muted/50 text-foreground'
              }`}
              onClick={() => setViewType('table')}
            >
              <TableIcon size={14} />
              Table
            </button>
            {CHART_TYPES.map((type) => (
              <button
                key={type}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewType === type
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border hover:bg-muted/50 text-foreground'
                }`}
                onClick={() => setViewType(type)}
              >
                <ChartIcon size={14} />
                {VIEW_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        </div>

        {/* Chart mapping config */}
        {viewType !== 'table' && (
          <div className="mb-4 flex flex-col gap-3">
            {/* Category axis */}
            {viewType !== 'pie' && (
              <div>
                <label className="mb-1 text-xs font-medium text-muted-foreground">
                  Category / X-Axis
                </label>
                <select
                  className="w-full rounded border border-input bg-background px-2 py-1.5 text-xs text-foreground"
                  value={mapping.category ?? ''}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, category: e.target.value || undefined }))
                  }
                >
                  <option value="">— None —</option>
                  {categoryColumns.map((c) => (
                    <option key={c.accessorKey} value={c.accessorKey}>
                      {c.header}
                    </option>
                  ))}
                  {allColumns.map((c) => (
                    <option key={c.accessorKey} value={c.accessorKey}>
                      {c.header}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Value axis */}
            <div>
              <label className="mb-1 text-xs font-medium text-muted-foreground">
                Values / Y-Axis
              </label>
              <div className="flex flex-wrap gap-2">
                {numericColumns.length > 0
                  ? numericColumns.map((c) => (
                      <label
                        key={c.accessorKey}
                        className="flex items-center gap-1.5 rounded bg-muted/30 px-2 py-1 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={mapping.values?.includes(c.accessorKey) ?? false}
                          onChange={() => {
                            const current = mapping.values ?? []
                            const next = current.includes(c.accessorKey)
                              ? current.filter((k) => k !== c.accessorKey)
                              : [...current, c.accessorKey]
                            setMapping((prev) => ({ ...prev, values: next }))
                          }}
                        />
                        {c.header}
                      </label>
                    ))
                  : allColumns.map((c) => (
                      <label
                        key={c.accessorKey}
                        className="flex items-center gap-1.5 rounded bg-muted/30 px-2 py-1 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={mapping.values?.includes(c.accessorKey) ?? false}
                          onChange={() => {
                            const current = mapping.values ?? []
                            const next = current.includes(c.accessorKey)
                              ? current.filter((k) => k !== c.accessorKey)
                              : [...current, c.accessorKey]
                            setMapping((prev) => ({ ...prev, values: next }))
                          }}
                        />
                        {c.header}
                      </label>
                    ))}
              </div>
            </div>

            {/* Series grouping */}
            {(viewType === 'line' || viewType === 'bar') && (
              <div>
                <label className="mb-1 text-xs font-medium text-muted-foreground">
                  Series (group by)
                </label>
                <select
                  className="w-full rounded border border-input bg-background px-2 py-1.5 text-xs text-foreground"
                  value={mapping.series ?? ''}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, series: e.target.value || undefined }))
                  }
                >
                  <option value="">— None —</option>
                  {categoryColumns.map((c) => (
                    <option key={c.accessorKey} value={c.accessorKey}>
                      {c.header}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Secondary axis */}
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <input
                  type="checkbox"
                  checked={enableSecondaryAxis}
                  onChange={() => setEnableSecondaryAxis(!enableSecondaryAxis)}
                />
                Secondary Y-Axis
              </label>
              {enableSecondaryAxis && (
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {(numericColumns.length > 0 ? numericColumns : allColumns).map(
                    (c) => (
                      <label
                        key={c.accessorKey}
                        className="flex items-center gap-1.5 rounded bg-muted/30 px-2 py-1 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={
                            mapping.secondaryAxis?.values?.includes(c.accessorKey) ??
                            false
                          }
                          onChange={() => toggleSecondaryValue(c.accessorKey)}
                        />
                        {c.header}
                      </label>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            className="rounded px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded bg-foreground px-3 py-1.5 text-xs font-medium text-background hover:opacity-90"
            onClick={handleApply}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * CardShell — the main card layout with header (title + toolbar icons),
 * body (table or chart), and footer.
 */
import { useState, useCallback, useMemo } from 'react'
import type { ChartCardInput, ViewConfig, FilterExpression, ViewType } from './types'
import { DataTable } from './DataTable'
import { ChartView } from './ChartView'
import { FilterDialog } from './FilterDialog'
import { ViewEditDialog } from './ViewEditDialog'
import { FilterIcon, SettingsIcon } from './ToolbarIcons'

interface CardShellProps {
  input: ChartCardInput
}

const emptyMapping = {}

export function CardShell({ input }: CardShellProps) {
  const { title, footer, columns, data } = input

  const [viewConfig, setViewConfig] = useState<ViewConfig>(
    input.config ?? { viewType: 'table' },
  )
  const [filters, setFilters] = useState<FilterExpression[]>(
    input.config?.filters ?? [],
  )
  const [showFilterDialog, setShowFilterDialog] = useState(false)
  const [showViewEditDialog, setShowViewEditDialog] = useState(false)

  const activeViewType: ViewType = viewConfig.viewType ?? 'table'

  const handleApplyFilters = useCallback((newFilters: FilterExpression[]) => {
    setFilters(newFilters)
  }, [])

  const handleApplyViewConfig = useCallback((newConfig: ViewConfig) => {
    setViewConfig(newConfig)
  }, [])

  return (
    <div className="flex flex-col" data-slot="card-shell">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <span
            className="size-2 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {title || 'Chart Card'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
            title="Filter config"
            onClick={() => setShowFilterDialog(true)}
          >
            <FilterIcon size={16} />
          </button>
          <button
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
            title="View / Edit"
            onClick={() => setShowViewEditDialog(true)}
          >
            <SettingsIcon size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-3">
        {activeViewType === 'table' ? (
          <DataTable
            columns={columns}
            data={data}
            filters={filters}
          />
        ) : (
          <ChartView
            data={data}
            columns={columns}
            viewType={activeViewType}
            mapping={viewConfig.chartMapping ?? emptyMapping}
          />
        )}
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          {footer}
        </div>
      )}

      {/* Dialogs */}
      {showFilterDialog && (
        <FilterDialog
          columns={columns}
          filters={filters}
          onApply={handleApplyFilters}
          onClose={() => setShowFilterDialog(false)}
        />
      )}

      {showViewEditDialog && (
        <ViewEditDialog
          columns={columns}
          currentConfig={viewConfig}
          onApply={handleApplyViewConfig}
          onClose={() => setShowViewEditDialog(false)}
        />
      )}
    </div>
  )
}

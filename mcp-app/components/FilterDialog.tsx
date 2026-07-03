/**
 * Filter / Query config dialog.
 * Provides an ag-grid-style filter expression builder.
 */
import { useState, useCallback } from 'react'
import type { ColumnDef, FilterExpression } from './types'
import { OPERATOR_LABELS } from './types'
import { CloseIcon } from './ToolbarIcons'

interface FilterDialogProps {
  columns: ColumnDef[]
  filters: FilterExpression[]
  onApply: (filters: FilterExpression[]) => void
  onClose: () => void
}

const OPERATORS_BY_TYPE: Record<string, string[]> = {
  string: ['eq', 'neq', 'contains', 'startsWith', 'endsWith', 'in'],
  number: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between', 'in'],
  date: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between'],
  boolean: ['eq', 'neq'],
}

function guessType(col: ColumnDef): string {
  return col.dataType ?? (col.accessorKey.toLowerCase().includes('date') ? 'date' : 'string')
}

function emptyFilter(col: string): FilterExpression {
  return { column: col, operator: 'contains', value: '' }
}

export function FilterDialog({ columns, filters, onApply, onClose }: FilterDialogProps) {
  const [localFilters, setLocalFilters] = useState<FilterExpression[]>(
    filters.length > 0 ? filters.map((f) => ({ ...f })) : [],
  )

  const addFilter = useCallback(() => {
    if (columns.length === 0) return
    setLocalFilters((prev) => [...prev, emptyFilter(columns[0].accessorKey)])
  }, [columns])

  const updateFilter = useCallback(
    (index: number, patch: Partial<FilterExpression>) => {
      setLocalFilters((prev) =>
        prev.map((f, i) => (i === index ? { ...f, ...patch } : f)),
      )
    },
    [],
  )

  const removeFilter = useCallback((index: number) => {
    setLocalFilters((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleApply = () => {
    onApply(localFilters.filter((f) => f.value !== '' && f.value != null))
    onClose()
  }

  const handleReset = () => {
    onApply([])
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Filter Config</h3>
          <CloseIcon onClick={onClose} />
        </div>

        <div className="mb-3 flex flex-col gap-2">
          {localFilters.length === 0 && (
            <p className="text-xs text-muted-foreground">No filters applied. Click "Add filter" to create one.</p>
          )}
          {localFilters.map((f, i) => {
            const col = columns.find((c) => c.accessorKey === f.column)
            const type = col ? guessType(col) : 'string'
            const ops = OPERATORS_BY_TYPE[type] ?? ['eq', 'neq', 'contains']
            return (
              <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/20 p-2">
                <select
                  className="rounded border border-input bg-background px-2 py-1 text-xs text-foreground"
                  value={f.column}
                  onChange={(e) => updateFilter(i, { column: e.target.value, operator: 'contains', value: '' })}
                >
                  {columns.map((c) => (
                    <option key={c.accessorKey} value={c.accessorKey}>
                      {c.header}
                    </option>
                  ))}
                </select>

                <select
                  className="rounded border border-input bg-background px-2 py-1 text-xs text-foreground"
                  value={f.operator}
                  onChange={(e) =>
                    updateFilter(i, {
                      operator: e.target.value as FilterExpression['operator'],
                      value: '',
                      value2: undefined,
                    })
                  }
                >
                  {ops.map((op) => (
                    <option key={op} value={op}>
                      {OPERATOR_LABELS[op] ?? op}
                    </option>
                  ))}
                </select>

                {f.operator === 'between' ? (
                  <>
                    <input
                      className="w-20 rounded border border-input bg-background px-2 py-1 text-xs text-foreground"
                      type={type === 'number' ? 'number' : 'text'}
                      placeholder="Min"
                      value={String(f.value ?? '')}
                      onChange={(e) => updateFilter(i, { value: type === 'number' ? Number(e.target.value) : e.target.value })}
                    />
                    <span className="text-xs text-muted-foreground">and</span>
                    <input
                      className="w-20 rounded border border-input bg-background px-2 py-1 text-xs text-foreground"
                      type={type === 'number' ? 'number' : 'text'}
                      placeholder="Max"
                      value={String(f.value2 ?? '')}
                      onChange={(e) => updateFilter(i, { value2: type === 'number' ? Number(e.target.value) : e.target.value })}
                    />
                  </>
                ) : (
                  <input
                    className="w-28 rounded border border-input bg-background px-2 py-1 text-xs text-foreground"
                    type={type === 'number' ? 'number' : 'text'}
                    placeholder="Value"
                    value={String(f.value ?? '')}
                    onChange={(e) => updateFilter(i, { value: type === 'number' ? Number(e.target.value) : e.target.value })}
                  />
                )}

                <button
                  className="ml-auto rounded px-1.5 py-0.5 text-destructive hover:bg-destructive/10"
                  onClick={() => removeFilter(i)}
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between">
          <button
            className="rounded bg-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/70"
            onClick={addFilter}
          >
            + Add filter
          </button>
          <div className="flex items-center gap-2">
            <button
              className="rounded px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={handleReset}
            >
              Reset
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
    </div>
  )
}

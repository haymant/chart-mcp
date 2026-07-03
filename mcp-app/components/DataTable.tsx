/**
 * TanStack Table wrapper for tabular data display.
 * Supports sorting and client-side pagination.
 */
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table'
import { useState, useMemo } from 'react'
import type { ColumnDef, FilterExpression } from './types'
import { ChevronDown } from './ToolbarIcons'

interface DataTableProps {
  columns: ColumnDef[]
  data: Record<string, unknown>[]
  filters?: FilterExpression[]
  maxRows?: number
}

function applyFilters(
  rows: Record<string, unknown>[],
  filters: FilterExpression[],
): Record<string, unknown>[] {
  if (!filters || filters.length === 0) return rows
  return rows.filter((row) =>
    filters.every((f) => {
      const val = row[f.column]
      switch (f.operator) {
        case 'eq':
          return val === f.value
        case 'neq':
          return val !== f.value
        case 'gt':
          return typeof val === 'number' && typeof f.value === 'number' && val > f.value
        case 'gte':
          return typeof val === 'number' && typeof f.value === 'number' && val >= f.value
        case 'lt':
          return typeof val === 'number' && typeof f.value === 'number' && val < f.value
        case 'lte':
          return typeof val === 'number' && typeof f.value === 'number' && val <= f.value
        case 'contains':
          return String(val).toLowerCase().includes(String(f.value).toLowerCase())
        case 'startsWith':
          return String(val).toLowerCase().startsWith(String(f.value).toLowerCase())
        case 'endsWith':
          return String(val).toLowerCase().endsWith(String(f.value).toLowerCase())
        case 'between':
          return (
            typeof val === 'number' &&
            typeof f.value === 'number' &&
            typeof f.value2 === 'number' &&
            val >= f.value &&
            val <= f.value2
          )
        case 'in':
          return Array.isArray(f.value) && f.value.includes(val)
        default:
          return true
      }
    }),
  )
}

export function DataTable({ columns, data, filters, maxRows = 500 }: DataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [pageIndex, setPageIndex] = useState(0)

  const filteredData = useMemo(
    () => applyFilters(data, filters ?? []).slice(0, maxRows),
    [data, filters, maxRows],
  )

  const columnHelper = createColumnHelper<Record<string, unknown>>()

  const tableColumns = useMemo(
    () =>
      columns.map((col) =>
        columnHelper.accessor(col.accessorKey, {
          id: col.accessorKey,
          header: col.header,
          cell: (info) => {
            const val = info.getValue()
            if (val == null) return <span className="text-muted-foreground">—</span>
            if (col.dataType === 'date' && typeof val === 'string') {
              const d = new Date(val)
              if (!isNaN(d.getTime())) {
                return d.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              }
            }
            if (typeof val === 'number') {
              return val.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 4,
              })
            }
            return String(val)
          },
          size: col.width,
        }),
      ),
    [columns, columnHelper],
  )

  const table = useReactTable({
    data: filteredData,
    columns: tableColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  })

  const totalRows = filteredData.length
  const pageCount = table.getPageCount()

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border bg-muted/30">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-3 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground cursor-pointer select-none hover:text-foreground"
                    style={{ width: header.getSize() }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {{
                        asc: <ChevronDown size={12} className="rotate-180" />,
                        desc: <ChevronDown size={12} />,
                      }[header.column.getIsSorted() as string] ?? null}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border transition-colors hover:bg-muted/20 last:border-0"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2 text-xs text-foreground whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span>
          {totalRows} row{totalRows !== 1 ? 's' : ''}
          {totalRows > maxRows ? ` (showing first ${maxRows})` : ''}
        </span>
        <div className="flex items-center gap-2">
          <button
            className="rounded px-2 py-1 hover:bg-muted/50 disabled:opacity-30"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            ««
          </button>
          <button
            className="rounded px-2 py-1 hover:bg-muted/50 disabled:opacity-30"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            «
          </button>
          <span className="px-2">
            Page {table.getState().pagination.pageIndex + 1} of {pageCount}
          </span>
          <button
            className="rounded px-2 py-1 hover:bg-muted/50 disabled:opacity-30"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            »
          </button>
          <button
            className="rounded px-2 py-1 hover:bg-muted/50 disabled:opacity-30"
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
          >
            »»
          </button>
        </div>
      </div>
    </div>
  )
}

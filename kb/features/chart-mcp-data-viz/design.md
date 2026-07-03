---
title: Chart MCP Data Visualization Card Design
feature_id: chart-mcp-data-viz
artifact: design
status: approved
version: 1.0
owner_agent: Architect
parent_feature: chart-mcp
last_updated: 2026-07-02
change_log:
  - 2026-07-02: Initial design approved
---

## Design Summary

Extend the existing chart-mcp server with a new `show-chart-card` tool and a rich MCP App UI that renders interactive data tables and charts. The architecture reuses the existing MCP Apps pattern (tool + resource + iframe UI) but replaces the static hello-world card with a dynamic data visualization surface.

## Components and Interfaces

### MCP Server (`app/api/mcp/[transport]/route.ts`)

Add a new tool registration alongside the existing `show-hello-card`:

```
Tool: show-chart-card
Input: { title, footer, columns: ColumnDef[], data: Record<string, unknown>[], config?: ViewConfig }
Resource URI: ui://chart-card/mcp-app.html
```

Also register sample resources:
- `data://chart-card/sample-aapl-ohlcv` — historical AAPL OHLCV data
- `data://chart-card/sample-aapl-info` — AAPL stock info

### MCP App UI (`mcp-app/`)

The single-file HTML app bundles all components. Architecture:

```
mcp-app/
├── mcp-app.tsx          ← Entry point, receives tool input, renders CardShell
├── mcp-app.css          ← Tailwind + shadcn tokens
├── components/
│   ├── CardShell.tsx       ← Header, body, footer layout
│   ├── DataTable.tsx       ← TanStack Table wrapper
│   ├── ChartView.tsx       ← ECharts wrapper (dispatches to chart type)
│   ├── charts/
│   │   ├── CandlestickChart.tsx
│   │   ├── LineChart.tsx
│   │   ├── BarChart.tsx
│   │   ├── PieChart.tsx
│   │   ├── HistogramChart.tsx
│   │   └── HeatmapChart.tsx
│   ├── dialogs/
│   │   ├── FilterDialog.tsx    ← Query config / filter popup
│   │   └── ViewEditDialog.tsx  ← Chart type & mapping config
│   └── icons/
│       └── ToolbarIcons.tsx    ← Query & view-edit SVG icons
```

### Data Flow

```
Host calls show-chart-card({ title, columns, data, config })
  → MCP server receives input, passes it as tool input to the UI
  → MCP App (iframe) receives input via app.ontoolinput
  → CardShell renders with title/columns/data
  → Default: DataTable renders
  → User clicks view/edit → ViewEditDialog → select chart type
  → ChartView renders with selected ECharts type
  → Filters filter data client-side
```

### Tool Input Schema

```typescript
interface ColumnDef {
  accessorKey: string       // Key to access value in data row
  header: string            // Display name
  dataType?: 'string' | 'number' | 'date' | 'boolean'
  width?: number
  enableFilter?: boolean
  enableChartSeries?: boolean
  enableChartCategory?: boolean
  enableChartValue?: boolean
}

interface ViewConfig {
  viewType?: 'table' | 'candlestick' | 'line' | 'bar' | 'pie' | 'histogram' | 'heatmap'
  chartMapping?: {
    category?: string       // Column accessorKey for x-axis / categories
    values?: string[]       // Column accessorKey(s) for y-axis / values
    series?: string         // Column accessorKey for series grouping
    secondaryAxis?: {
      values: string[]      // Column accessorKey(s) for secondary y-axis
    }
  }
  filters?: FilterExpression[]
}

interface FilterExpression {
  column: string
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'between' | 'in' | 'startsWith' | 'endsWith'
  value: unknown
  value2?: unknown  // For 'between' operator
}
```

### yf-mcp Compatibility

The schema accepts data in the shape returned by:
- `get_historical_stock_prices` → columns: Date, Open, High, Low, Close, Volume
- `get_stock_info` → columns matching stock info keys
- `get_option_chain` → columns matching option chain fields

### Dependencies

- `@tanstack/react-table` — table rendering
- `echarts` + `echarts/core` + chart type modules — chart rendering
- No additional shadcn components needed beyond existing Card, Badge

### Failure Modes

- Missing columns when data is provided → show table with raw data, infer column names from object keys
- Chart type incompatible with data (e.g., pie chart with >100 rows) → clamp to first 20 rows with warning
- ECharts bundle too large → use tree-shakeable imports (only register needed chart types)
- Tool input too large → truncate display to 500 rows with a note

### Non-Functional Requirements

- All UI renders inside a single self-contained HTML file (no external requests)
- Table should handle up to 500 rows without virtual scrolling (simple pagination)
- Chart rendering should not block the main thread
- Host theme (light/dark) is followed via the existing `useApp()` pattern

### Implementation Phases

1. Phase 1: Core schema, CardShell, DataTable (TanStack), toolbar icons
2. Phase 2: Filter dialog
3. Phase 3: View/Edit dialog + ECharts integration (all chart types)
4. Phase 4: Chart customization (series mapping, secondary axis)
5. Phase 5: Sample resources + bundling

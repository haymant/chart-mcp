---
title: Chart MCP Data Visualization Implementation Plan
feature_id: chart-mcp-data-viz
artifact: implementation-plan
status: approved
version: 1.0
owner_agent: Developer
parent_feature: chart-mcp
last_updated: 2026-07-02
change_log:
  - 2026-07-02: Initial implementation plan approved
---

## Implementation Sequence

### Step 1: Install dependencies

```bash
pnpm add @tanstack/react-table echarts
```

### Step 2: Update MCP server route — add `show-chart-card` tool + sample resources

File: `app/api/mcp/[transport]/route.ts`
- Register new tool `show-chart-card` with input schema (title, footer, columns, data, config)
- Register data resources for sample AAPL data
- Keep existing `show-hello-card` intact

### Step 3: Create MCP App UI components

All files under `mcp-app/`:

1. `mcp-app/components/CardShell.tsx` — layout: header (title + icons), body, footer
2. `mcp-app/components/DataTable.tsx` — TanStack Table with pagination, sorting
3. `mcp-app/components/ChartView.tsx` — dispatcher to chart type
4. `mcp-app/components/charts/` — 6 ECharts wrappers
5. `mcp-app/components/dialogs/FilterDialog.tsx` — filter expression builder
6. `mcp-app/components/dialogs/ViewEditDialog.tsx` — view type & chart config
7. `mcp-app/components/icons/ToolbarIcons.tsx` — SVG icons
8. `mcp-app/components/types.ts` — shared TypeScript types

### Step 4: Update `mcp-app/mcp-app.tsx`

- Replace HelloWorldApp with ChartCardApp
- Receive tool input and pass to CardShell
- Handle toolinput/toolresult lifecycle

### Step 5: Update `mcp-app/mcp-app.css`

- Add source directives for new component files
- Add any extra utility classes

### Step 6: Rebuild MCP app

```bash
pnpm build:mcp-app
```

### Step 7: Verify

- Start dev server: `pnpm dev`
- Confirm the tool shows up in MCP inspector
- Verify all chart types render with sample data

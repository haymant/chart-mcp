---
title: Chart MCP Data Visualization Card
feature_id: chart-mcp-data-viz
artifact: requirements
status: approved
version: 1.0
owner_agent: BA
parent_feature: chart-mcp
last_updated: 2026-07-02
change_log:
  - 2026-07-02: Initial requirements approved
---

## Business Value

Enable any MCP host to send structured financial/analytical data to the chart-mcp server and have it rendered as an interactive, customizable card — supporting both tabular views and multiple chart types. This makes the MCP app a general-purpose data visualization surface rather than a static hello-world demo.

## Scope

### In Scope

1. A new MCP tool `show-chart-card` that accepts:
   - `title` (string) — card header title
   - `footer` (string) — card footer text
   - `columns` (array) — column schema definitions compatible with TanStack Table / ag-grid column spec patterns
   - `data` (array) — row data to display
   - `config` (optional object) — initial view type and display preferences

2. The card UI displays:
   - Header bar: title on the left, query config icon and view/edit icon buttons on the right
   - Body: tabular view by default using TanStack Table with modern styling
   - Footer: displays the provided footer text

3. Query config dialog (opened via query icon):
   - Popup dialog with filter expression builder
   - Column-based filter configuration (like ag-grid advanced filter)
   - Apply/reset filters on the table data

4. View/Edit dialog (opened via view/edit icon):
   - Toggle between Table and Chart views
   - Chart type selection:
     - Candlestick chart with volume (OHLCV)
     - Line chart
     - Column/Bar chart
     - Pie chart
     - Histogram
     - Heatmap (for option chain display)
   - Chart customization: configure data series, category axis, value axis sources
   - Secondary axis configuration

5. Sample resources pre-bundled with demo data (AAPL stock data, option chain sample) so the card works out of the box.

6. The tool's input schema is designed to accept output from `@yf-mcp` (Yahoo Finance MCP server) data.

### Out of Scope

- Persistent storage of chart configurations
- Real-time data streaming
- Multi-card dashboards
- Export to image/PDF
- Server-side data aggregation

## Acceptance Criteria

- AC1: Invoking `show-chart-card` with title, columns, and data renders a card with a TanStack Table
- AC2: The card header shows the title and two icon buttons
- AC3: Clicking the query icon opens a filter config dialog
- AC4: Filters can be applied and reset, updating the table rows
- AC5: Clicking the view/edit icon opens a dialog to switch between table and chart views
- AC6: All six chart types render correctly with demo data
- AC7: Chart series/category/value sources can be mapped from available columns
- AC8: Secondary axis can be toggled for compatible chart types
- AC9: Sample resources exist and can be fetched by the host
- AC10: Input schema accepts the shape of yf-mcp `get_historical_stock_prices` and `get_stock_info` output

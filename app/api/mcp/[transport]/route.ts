/**
 * MCP server exposed over Streamable HTTP — the Next.js adaptation of
 * `server.ts` from modelcontextprotocol/ext-apps `examples/basic-server-react`.
 *
 * Endpoint: POST /api/mcp/mcp
 *
 * Tools:
 *   - show-hello-card  — original hello world demo (kept for reference)
 *   - show-chart-card  — renders an interactive data card with TanStack Table or ECharts
 *
 * Resources:
 *   - ui://hello-world/mcp-app.html   — hello world card UI
 *   - ui://chart-card/mcp-app.html    — chart card UI (same bundle, handles both)
 *   - data://chart-card/sample-aapl-ohlcv  — sample AAPL OHLCV data
 *   - data://chart-card/sample-aapl-info    — sample AAPL stock info
 */
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server"
import type {
  CallToolResult,
  ReadResourceResult,
} from "@modelcontextprotocol/sdk/types.js"
import { createMcpHandler } from "mcp-handler"
import { z } from "zod"

import { MCP_APP_HTML } from "@/lib/generated/mcp-app-html"

// Resource URIs
const HELLO_RESOURCE_URI = "ui://hello-world/mcp-app.html"
const CHART_RESOURCE_URI = "ui://chart-card/mcp-app.html"

// ── Sample AAPL OHLCV data ──────────────────────────────────────────────
const SAMPLE_AAPL_OHLCV_COLUMNS = [
  { accessorKey: "Date", header: "Date", dataType: "date" as const },
  { accessorKey: "Open", header: "Open", dataType: "number" as const },
  { accessorKey: "High", header: "High", dataType: "number" as const },
  { accessorKey: "Low", header: "Low", dataType: "number" as const },
  { accessorKey: "Close", header: "Close", dataType: "number" as const },
  { accessorKey: "Volume", header: "Volume", dataType: "number" as const },
]

const SAMPLE_AAPL_OHLCV_DATA = [
  { Date: "2026-06-26", Open: 288.50, High: 292.30, Low: 287.20, Close: 291.80, Volume: 48200000 },
  { Date: "2026-06-27", Open: 291.50, High: 294.10, Low: 290.80, Close: 293.40, Volume: 45100000 },
  { Date: "2026-06-30", Open: 293.00, High: 296.70, Low: 292.50, Close: 295.90, Volume: 52300000 },
  { Date: "2026-07-01", Open: 296.00, High: 298.40, Low: 294.20, Close: 294.08, Volume: 49800000 },
  { Date: "2026-07-02", Open: 294.08, High: 304.52, Low: 293.68, Close: 303.80, Volume: 14100000 },
]

// ── Sample AAPL stock info ──────────────────────────────────────────────
const SAMPLE_AAPL_INFO_COLUMNS = [
  { accessorKey: "metric", header: "Metric", dataType: "string" as const },
  { accessorKey: "value", header: "Value", dataType: "string" as const },
]

const SAMPLE_AAPL_INFO_DATA = [
  { metric: "Current Price", value: "$303.80" },
  { metric: "Day Range", value: "$293.68 – $304.52" },
  { metric: "52W High", value: "$350.40" },
  { metric: "52W Low", value: "$198.20" },
  { metric: "Market Cap", value: "$4.78T" },
  { metric: "P/E Ratio", value: "32.4" },
  { metric: "Dividend Yield", value: "0.42%" },
  { metric: "Sector", value: "Technology" },
  { metric: "Industry", value: "Consumer Electronics" },
  { metric: "Employees", value: "164,000" },
]

// ── Sample Option Chain ─────────────────────────────────────────────────
const SAMPLE_OPTION_CHAIN_COLUMNS = [
  { accessorKey: "strike", header: "Strike", dataType: "number" as const },
  { accessorKey: "expiration", header: "Expiration", dataType: "date" as const },
  { accessorKey: "type", header: "Type", dataType: "string" as const },
  { accessorKey: "bid", header: "Bid", dataType: "number" as const },
  { accessorKey: "ask", header: "Ask", dataType: "number" as const },
  { accessorKey: "impliedVol", header: "IV", dataType: "number" as const },
  { accessorKey: "openInterest", header: "Open Interest", dataType: "number" as const },
]

const SAMPLE_OPTION_CHAIN_DATA = [
  { strike: 290, expiration: "2026-07-10", type: "Call", bid: 13.50, ask: 14.20, impliedVol: 0.28, openInterest: 45210 },
  { strike: 295, expiration: "2026-07-10", type: "Call", bid: 9.80, ask: 10.40, impliedVol: 0.30, openInterest: 38100 },
  { strike: 300, expiration: "2026-07-10", type: "Call", bid: 6.20, ask: 6.80, impliedVol: 0.32, openInterest: 52340 },
  { strike: 305, expiration: "2026-07-10", type: "Call", bid: 3.50, ask: 4.10, impliedVol: 0.35, openInterest: 28900 },
  { strike: 310, expiration: "2026-07-10", type: "Call", bid: 1.80, ask: 2.20, impliedVol: 0.38, openInterest: 19200 },
  { strike: 290, expiration: "2026-07-10", type: "Put", bid: 1.20, ask: 1.60, impliedVol: 0.31, openInterest: 33400 },
  { strike: 295, expiration: "2026-07-10", type: "Put", bid: 2.40, ask: 2.90, impliedVol: 0.33, openInterest: 28100 },
  { strike: 300, expiration: "2026-07-10", type: "Put", bid: 4.80, ask: 5.30, impliedVol: 0.34, openInterest: 42100 },
  { strike: 305, expiration: "2026-07-10", type: "Put", bid: 8.10, ask: 8.70, impliedVol: 0.36, openInterest: 21500 },
  { strike: 310, expiration: "2026-07-10", type: "Put", bid: 12.30, ask: 13.00, impliedVol: 0.39, openInterest: 14800 },
]

const handler = createMcpHandler(
  (server) => {
    // ── Tool 1: show-hello-card (legacy) ────────────────────────────
    registerAppTool(server, "show-hello-card", {
      title: "Show Hello Card",
      description:
        "Displays a shadcn/ui styled Hello World card with a tiny header bar and footer.",
      inputSchema: {},
      _meta: { ui: { resourceUri: HELLO_RESOURCE_URI } },
    }, async (): Promise<CallToolResult> => {
      const time = new Date().toISOString()
      return {
        content: [{ type: "text", text: time }],
      }
    })

    // ── Tool 2: show-chart-card ─────────────────────────────────────
    const ColumnDefSchema = z.object({
      accessorKey: z.string().describe("Key to access value in data row"),
      header: z.string().describe("Display column name"),
      dataType: z.enum(["string", "number", "date", "boolean"]).optional().describe("Value type"),
      width: z.number().optional().describe("Column width in pixels"),
      enableFilter: z.boolean().optional(),
      enableChartSeries: z.boolean().optional(),
      enableChartCategory: z.boolean().optional(),
      enableChartValue: z.boolean().optional(),
    })

    const FilterExpressionSchema = z.object({
      column: z.string(),
      operator: z.enum(["eq", "neq", "gt", "gte", "lt", "lte", "contains", "between", "in", "startsWith", "endsWith"]),
      value: z.any(),
      value2: z.any().optional(),
    })

    const ViewConfigSchema = z.object({
      viewType: z.enum(["table", "candlestick", "line", "bar", "pie", "histogram", "heatmap"]).optional().describe("Default view type"),
      chartMapping: z.object({
        category: z.string().optional().describe("Column accessorKey for category/x-axis"),
        values: z.array(z.string()).optional().describe("Column accessorKey(s) for values/y-axis"),
        series: z.string().optional().describe("Column accessorKey for series grouping"),
        secondaryAxis: z.object({
          values: z.array(z.string()),
        }).optional(),
      }).optional(),
      filters: z.array(FilterExpressionSchema).optional().describe("Pre-applied filter expressions"),
    }).optional()

    const ChartCardInputSchema = z.object({
      title: z.string().describe("Card header title"),
      footer: z.string().optional().describe("Card footer text"),
      columns: z.array(ColumnDefSchema).min(1).describe("Column schema definitions"),
      data: z.array(z.record(z.any())).min(1).describe("Array of row data objects"),
      config: ViewConfigSchema,
    })

    registerAppTool(server, "show-chart-card", {
      title: "Show Chart Card",
      description:
        "Displays an interactive data card with a TanStack Table (default) or ECharts visualizations. Accepts structured column definitions and row data. Compatible with yf-mcp output schemas.",
      inputSchema: ChartCardInputSchema,
      _meta: { ui: { resourceUri: CHART_RESOURCE_URI } },
    }, async (args): Promise<CallToolResult> => {
      // Echo back the input as JSON so the UI can parse it
      return {
        content: [{ type: "text", text: JSON.stringify(args) }],
      }
    })

    // ── Resources ───────────────────────────────────────────────────

    // Hello world resource
    registerAppResource(
      server,
      HELLO_RESOURCE_URI,
      HELLO_RESOURCE_URI,
      { mimeType: RESOURCE_MIME_TYPE },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: HELLO_RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: MCP_APP_HTML,
          },
        ],
      }),
    )

    // Chart card resource (same HTML bundle — the app handles both modes)
    registerAppResource(
      server,
      CHART_RESOURCE_URI,
      CHART_RESOURCE_URI,
      { mimeType: RESOURCE_MIME_TYPE },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: CHART_RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: MCP_APP_HTML,
          },
        ],
      }),
    )

    // ── Sample data resources ───────────────────────────────────────

    registerAppResource(
      server,
      "data://chart-card/sample-aapl-ohlcv",
      "data://chart-card/sample-aapl-ohlcv",
      { mimeType: "application/json" },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: "data://chart-card/sample-aapl-ohlcv",
            mimeType: "application/json",
            text: JSON.stringify({
              title: "AAPL OHLCV",
              footer: "Source: Yahoo Finance (sample)",
              columns: SAMPLE_AAPL_OHLCV_COLUMNS,
              data: SAMPLE_AAPL_OHLCV_DATA,
              config: { viewType: "candlestick" },
            }),
          },
        ],
      }),
    )

    registerAppResource(
      server,
      "data://chart-card/sample-aapl-info",
      "data://chart-card/sample-aapl-info",
      { mimeType: "application/json" },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: "data://chart-card/sample-aapl-info",
            mimeType: "application/json",
            text: JSON.stringify({
              title: "AAPL Company Info",
              footer: "Source: Yahoo Finance (sample)",
              columns: SAMPLE_AAPL_INFO_COLUMNS,
              data: SAMPLE_AAPL_INFO_DATA,
              config: { viewType: "table" },
            }),
          },
        ],
      }),
    )

    registerAppResource(
      server,
      "data://chart-card/sample-option-chain",
      "data://chart-card/sample-option-chain",
      { mimeType: "application/json" },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: "data://chart-card/sample-option-chain",
            mimeType: "application/json",
            text: JSON.stringify({
              title: "AAPL Option Chain (Jul 10)",
              footer: "Sample option chain data",
              columns: SAMPLE_OPTION_CHAIN_COLUMNS,
              data: SAMPLE_OPTION_CHAIN_DATA,
              config: {
                viewType: "heatmap",
                chartMapping: {
                  category: "strike",
                  series: "type",
                  values: ["impliedVol"],
                },
              },
            }),
          },
        ],
      }),
    )
  },
  {
    serverInfo: {
      name: "Chart MCP App Server (Next.js)",
      version: "2.0.0",
    },
  },
  {
    basePath: "/api/mcp",
    maxDuration: 60,
    verboseLogs: true,
  },
)

// ── CORS headers for MCP Apps host iframe access ──────────────────
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, mcp-protocol-version",
  "Access-Control-Max-Age": "86400",
}

async function addCors(
  req: Request,
  fn: (req: Request) => Response | Promise<Response>,
): Promise<Response> {
  const res = await fn(req)
  const newHeaders = new Headers(res.headers)
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    newHeaders.set(key, value)
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: newHeaders,
  })
}

function handleOptions() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  })
}

export async function GET(req: Request) { return addCors(req, handler) }
export async function POST(req: Request) { return addCors(req, handler) }
export async function DELETE(req: Request) { return addCors(req, handler) }
export const OPTIONS = handleOptions

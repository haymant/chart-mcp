/**
 * @file MCP App UI — rendered inside the host's sandboxed iframe.
 *
 * Adapted from modelcontextprotocol/ext-apps `examples/basic-server-react`.
 * Bundled into a single self-contained HTML file by `scripts/build-mcp-app.mjs`
 * and served as an MCP resource from the Next.js route handler.
 *
 * Dual-mode app:
 *   - `show-hello-card` → renders the HelloCard with a status timestamp
 *   - `show-chart-card`  → renders an interactive data card (Table / ECharts)
 */
import type { McpUiHostContext } from "@modelcontextprotocol/ext-apps"
import { useApp } from "@modelcontextprotocol/ext-apps/react"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"

import { HelloCard } from "../components/hello-card"
import { CardShell } from "./components/CardShell"
import type { ChartCardInput } from "./components/types"
import "./mcp-app.css"

/** Try to parse the tool result as structured chart-card input */
function extractChartInput(result: CallToolResult): ChartCardInput | null {
  const item = result.content?.find((c) => c.type === "text")
  if (!item || !("text" in item)) return null
  try {
    const parsed = JSON.parse(item.text as string)
    if (parsed && typeof parsed === "object" && "columns" in parsed && "data" in parsed) {
      return parsed as ChartCardInput
    }
    return null
  } catch {
    return null
  }
}

/** Extract a plain text status from the tool result (used by show-hello-card) */
function extractStatus(result: CallToolResult): string | undefined {
  const item = result.content?.find((c) => c.type === "text")
  return item && "text" in item ? (item.text as string) : undefined
}

function App() {
  const [chartInput, setChartInput] = useState<ChartCardInput | null>(null)
  const [toolResult, setToolResult] = useState<CallToolResult | null>(null)
  const [hostContext, setHostContext] = useState<McpUiHostContext | undefined>()

  const { app, error } = useApp({
    appInfo: { name: "Chart MCP App", version: "2.0.0" },
    capabilities: {},
    onAppCreated: (app) => {
      app.ontoolinput = async (input) => {
        console.info("[mcp-app] Received tool call input:", input)
        // If the input has columns+data it's a chart-card call
        if (input?.arguments && "columns" in input.arguments && "data" in input.arguments) {
          try {
            const parsed = input.arguments as unknown as ChartCardInput
            setChartInput(parsed)
          } catch {
            console.error("[mcp-app] Failed to parse chart input")
          }
        }
      }
      app.ontoolresult = async (result) => {
        console.info("[mcp-app] Received tool call result:", result)
        setToolResult(result)
      }
      app.onerror = console.error
      app.onhostcontextchanged = (params) => {
        setHostContext((prev) => ({ ...prev, ...params }))
      }
    },
  })

  useEffect(() => {
    if (app) setHostContext(app.getHostContext())
  }, [app])

  // Follow the host's light/dark theme
  useEffect(() => {
    const theme = hostContext?.theme
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.classList.toggle("light", theme === "light")
  }, [hostContext?.theme])

  if (error) {
    return (
      <p className="m-2 text-sm text-destructive">ERROR: {error.message}</p>
    )
  }
  if (!app) {
    return (
      <p className="m-2 text-sm text-muted-foreground">Connecting…</p>
    )
  }

  // Priority 1: chart input received directly (from tool call arguments)
  if (chartInput) {
    return <CardShell input={chartInput} />
  }

  // Priority 2: structured chart data from tool result
  const chartFromResult = toolResult ? extractChartInput(toolResult) : null
  if (chartFromResult) {
    return <CardShell input={chartFromResult} />
  }

  // Priority 3: hello card (simple text result, e.g. timestamp)
  const status = toolResult ? extractStatus(toolResult) : undefined
  return <HelloCard status={status} />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

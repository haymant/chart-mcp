/**
 * @file MCP App UI — rendered inside the host's sandboxed iframe.
 *
 * Adapted from modelcontextprotocol/ext-apps `examples/basic-server-react`.
 * Bundled into a single self-contained HTML file by `scripts/build-mcp-app.mjs`
 * and served as an MCP resource from the Next.js route handler.
 *
 * This app receives structured data (columns + rows) from the host via
 * the `show-chart-card` tool and renders an interactive card with
 * a TanStack Table (default) or ECharts visualizations.
 */
import type { McpUiHostContext } from "@modelcontextprotocol/ext-apps"
import { useApp } from "@modelcontextprotocol/ext-apps/react"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"

import { CardShell } from "./components/CardShell"
import type { ChartCardInput } from "./components/types"
import "./mcp-app.css"

function extractChartInput(result: CallToolResult): ChartCardInput | null {
  const item = result.content?.find((c) => c.type === "text")
  if (!item || !("text" in item)) return null
  try {
    return JSON.parse(item.text as string) as ChartCardInput
  } catch {
    return null
  }
}

function ChartCardApp() {
  const [toolInput, setToolInput] = useState<ChartCardInput | null>(null)
  const [toolResult, setToolResult] = useState<CallToolResult | null>(null)
  const [hostContext, setHostContext] = useState<McpUiHostContext | undefined>()

  // `useApp` (1) creates an `App` instance, (2) calls `onAppCreated` to
  // register handlers, and (3) calls `connect()` on the `App` instance.
  const { app, error } = useApp({
    appInfo: { name: "Chart Card", version: "2.0.0" },
    capabilities: {},
    onAppCreated: (app) => {
      app.ontoolinput = async (input) => {
        console.info("[chart-card] Received tool call input:", input)
        // Parse the arguments from the tool call
        if (input?.arguments) {
          try {
            const parsed = input.arguments as unknown as ChartCardInput
            setToolInput(parsed)
          } catch {
            console.error("[chart-card] Failed to parse tool input arguments")
          }
        }
      }
      app.ontoolresult = async (result) => {
        console.info("[chart-card] Received tool call result:", result)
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

  // If we received a tool result but no input yet, try extracting from result
  const effectiveInput =
    toolInput ?? (toolResult ? extractChartInput(toolResult) : null)

  if (!effectiveInput) {
    return (
      <div className="m-3 flex flex-col items-center justify-center gap-2 py-10">
        <p className="text-sm text-muted-foreground">
          Waiting for tool input…
        </p>
        <p className="text-xs text-muted-foreground">
          Call the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">show-chart-card</code>{" "}
          tool with title, columns, and data.
        </p>
      </div>
    )
  }

  return <CardShell input={effectiveInput} />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChartCardApp />
  </StrictMode>,
)

/**
 * @file MCP App UI — rendered inside the host's sandboxed iframe.
 *
 * Adapted from modelcontextprotocol/ext-apps `examples/basic-server-react`.
 * Bundled into a single self-contained HTML file by `scripts/build-mcp-app.mjs`
 * and served as an MCP resource from the Next.js route handler.
 */
import type { McpUiHostContext } from "@modelcontextprotocol/ext-apps"
import { useApp } from "@modelcontextprotocol/ext-apps/react"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"

import { HelloCard } from "../components/hello-card"
import "./mcp-app.css"

function extractText(result: CallToolResult): string | undefined {
  const item = result.content?.find((c) => c.type === "text")
  return item && "text" in item ? (item.text as string) : undefined
}

function HelloWorldApp() {
  const [toolResult, setToolResult] = useState<CallToolResult | null>(null)
  const [hostContext, setHostContext] = useState<McpUiHostContext | undefined>()

  // `useApp` (1) creates an `App` instance, (2) calls `onAppCreated` to
  // register handlers, and (3) calls `connect()` on the `App` instance.
  const { app, error } = useApp({
    appInfo: { name: "Hello World Card", version: "1.0.0" },
    capabilities: {},
    onAppCreated: (app) => {
      app.ontoolinput = async (input) => {
        console.info("[mcp-app] Received tool call input:", input)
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
    return <p className="m-2 text-sm text-muted-foreground">Connecting…</p>
  }

  const status = toolResult ? extractText(toolResult) : undefined
  return <HelloCard status={status} />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelloWorldApp />
  </StrictMode>,
)

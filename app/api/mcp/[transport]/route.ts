/**
 * MCP server exposed over Streamable HTTP — the Next.js adaptation of
 * `server.ts` from modelcontextprotocol/ext-apps `examples/basic-server-react`.
 *
 * Endpoint: POST /api/mcp/mcp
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

import { MCP_APP_HTML } from "@/lib/generated/mcp-app-html"

// Two-part registration: tool + resource, tied together by the resource URI.
const RESOURCE_URI = "ui://hello-world/mcp-app.html"

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Max-Age": "86400",
}

function handleOptions(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

async function addCorsHeaders(response: Response): Promise<Response> {
  const newHeaders = new Headers(response.headers)
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    newHeaders.set(key, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  })
}

const mcpHandler = createMcpHandler(
  (server) => {
    // Register a tool with UI metadata. When the host calls this tool, it
    // reads `_meta.ui.resourceUri` to know which resource to fetch and render
    // as an interactive UI.
    registerAppTool(server, "show-hello-card", {
      title: "Show Hello Card",
      description:
        "Displays a shadcn/ui styled Hello World card with a tiny header bar and footer.",
      inputSchema: {},
      _meta: { ui: { resourceUri: RESOURCE_URI } }, // Links this tool to its UI resource
    }, async (): Promise<CallToolResult> => {
      const time = new Date().toISOString()
      return {
        content: [{ type: "text", text: time }],
      }
    })

    // Register the resource, which returns the bundled single-file HTML UI.
    registerAppResource(
      server,
      RESOURCE_URI,
      RESOURCE_URI,
      { mimeType: RESOURCE_MIME_TYPE },
      async (): Promise<ReadResourceResult> => ({
        contents: [
          {
            uri: RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: MCP_APP_HTML,
          },
        ],
      }),
    )
  },
  {
    serverInfo: {
      name: "Hello World MCP App Server (Next.js)",
      version: "1.0.0",
    },
  },
  {
    basePath: "/api/mcp",
    maxDuration: 60,
    verboseLogs: true,
  },
)

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return handleOptions()
  return addCorsHeaders(await mcpHandler(req))
}

export { handler as GET, handler as POST, handler as OPTIONS, handler as DELETE }

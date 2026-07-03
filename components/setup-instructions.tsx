import { CodeBlock } from "@/components/code-block"
import { Badge } from "@/components/ui/badge"

interface SetupInstructionsProps {
  endpointUrl: string
}

export function SetupInstructions({ endpointUrl }: SetupInstructionsProps) {
  const remoteConfig = JSON.stringify(
    {
      mcpServers: {
        "hello-world-card": {
          type: "http",
          url: endpointUrl,
        },
      },
    },
    null,
    2,
  )

  return (
    <section aria-labelledby="setup-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="setup-heading" className="text-lg font-semibold tracking-tight">
          Connect to an agent host
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          This app is a remote MCP server over Streamable HTTP. Add the
          endpoint below to any MCP-Apps-capable host, then try:
        </p>
        <ul className="list-disc pl-4 text-sm leading-relaxed text-muted-foreground">
          <li>
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              show-hello-card
            </code>{" "}
            — original Hello World demo card
          </li>
          <li>
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              show-chart-card
            </code>{" "}
            — interactive data card with Table (TanStack) and ECharts (candlestick, line, bar, pie, histogram, heatmap)
          </li>
        </ul>
      </div>

      <CodeBlock label="MCP endpoint (Streamable HTTP)" code={endpointUrl} />

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Claude</Badge>
          <p className="text-sm text-muted-foreground">
            Settings → Connectors → Add custom connector, paste the endpoint
            URL. Or via config file:
          </p>
        </div>
        <CodeBlock label="mcp config" code={remoteConfig} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Grok</Badge>
          <p className="text-sm text-muted-foreground">
            Settings → Connectors (MCP) → Add server, paste the endpoint URL as
            a remote HTTP server.
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        See the{" "}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
          README.md
        </code>{" "}
        in this project for the full development and deployment guide.
      </p>
    </section>
  )
}

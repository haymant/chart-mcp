import { headers } from "next/headers"

import { HelloCard } from "@/components/hello-card"
import { SetupInstructions } from "@/components/setup-instructions"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default async function Home() {
  const headersList = await headers()
  const host = headersList.get("x-forwarded-host") ?? headersList.get("host")
  const proto = headersList.get("x-forwarded-proto") ?? "https"
  const endpointUrl = host
    ? `${proto}://${host}/api/mcp/mcp`
    : "https://your-deployment.vercel.app/api/mcp/mcp"

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span
              className="size-2 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            <h1 className="text-sm font-semibold tracking-tight">
              Chart MCP App
            </h1>
          </div>
          <Badge variant="outline" className="font-mono text-[10px]">
            MCP Apps · Next.js · v2.0
          </Badge>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-4 py-10">
        <section
          aria-labelledby="preview-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="preview-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Live preview
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This is the exact card an MCP host renders when it invokes the{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                show-hello-card
              </code>{" "}
              tool. It ships as a single self-contained HTML resource.
            </p>
          </div>
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6">
            <div className="mx-auto max-w-sm">
              <HelloCard status="preview" />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="chart-preview-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="chart-preview-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Chart card preview
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                show-chart-card
              </code>{" "}
              tool accepts structured column definitions and row data, rendering
              a TanStack Table (default) or ECharts visualizations (candlestick,
              line, bar, pie, histogram, heatmap). Compatible with yf-mcp output
              schemas.
            </p>
          </div>
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6">
            <div className="flex flex-wrap gap-3">
              <Badge variant="secondary">TanStack Table</Badge>
              <Badge variant="secondary">ECharts</Badge>
              <Badge variant="secondary">Candlestick</Badge>
              <Badge variant="secondary">Line / Bar / Pie</Badge>
              <Badge variant="secondary">Histogram / Heatmap</Badge>
              <Badge variant="secondary">Filter expressions</Badge>
              <Badge variant="secondary">Secondary axis</Badge>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Sample resources: <code className="rounded bg-muted px-1 py-0.5 font-mono">data://chart-card/sample-aapl-ohlcv</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono">data://chart-card/sample-aapl-info</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono">data://chart-card/sample-option-chain</code>
            </p>
          </div>
        </section>

        <Separator />

        <SetupInstructions endpointUrl={endpointUrl} />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4 text-xs text-muted-foreground">
          <span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              show-hello-card
            </span>
            {" / "}
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-blue-500" />
              show-chart-card
            </span>
          </span>
          <span className="font-mono">/api/mcp/mcp</span>
        </div>
      </footer>
    </div>
  )
}

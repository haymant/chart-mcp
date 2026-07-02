# Hello World MCP App (Next.js + shadcn/ui)

A modern [MCP App](https://github.com/modelcontextprotocol/ext-apps) built with Next.js and shadcn/ui, adapted from the official [`basic-server-react`](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-react) example.

When an MCP host (Claude, Grok, or any MCP-Apps-capable agent) invokes the `show-hello-card` tool, it renders an interactive card UI — a shadcn/ui `Card` with a tiny header bar, a "Hello world" body, and a footer — inside the host's sandboxed iframe.

## Architecture

The upstream example uses a standalone stdio/Express server with a Vite single-file build. This project adapts that to v0.app / Next.js conventions:

| Upstream (ext-apps example)            | This project (Next.js)                                    |
| -------------------------------------- | --------------------------------------------------------- |
| `server.ts` + Express/stdio transport   | `app/api/mcp/[transport]/route.ts` via `mcp-handler` (Streamable HTTP) |
| Vite + `vite-plugin-singlefile`         | `scripts/build-mcp-app.mjs` (esbuild + Tailwind CLI)       |
| `src/mcp-app.tsx` + CSS modules         | `mcp-app/mcp-app.tsx` + shadcn/ui components + Tailwind    |
| `dist/mcp-app.html` read from disk      | `lib/generated/mcp-app-html.ts` (HTML inlined as a TS module, serverless-safe) |

### Key files

- `app/api/mcp/[transport]/route.ts` — MCP server. Registers the `show-hello-card` tool (linked to the UI via `_meta.ui.resourceUri`) and the `ui://hello-world/mcp-app.html` resource.
- `mcp-app/mcp-app.tsx` — The React UI rendered inside the host iframe, using the `useApp()` hook from `@modelcontextprotocol/ext-apps/react`. Follows the host's light/dark theme.
- `mcp-app/mcp-app.css` — Tailwind v4 entry with the shadcn design tokens, scoped to the MCP app's components.
- `components/hello-card.tsx` — The shared shadcn/ui card (tiny header bar, "Hello world" body, footer, small border/margin). Reused by the landing page preview.
- `scripts/build-mcp-app.mjs` — Bundles the MCP app into a single self-contained HTML string (replaces `vite-plugin-singlefile`).
- `app/page.tsx` — Landing page with a live preview of the card and host setup instructions.

### How it works

1. The host connects to the MCP endpoint and lists tools.
2. When it calls `show-hello-card`, it reads `_meta.ui.resourceUri` from the tool metadata.
3. It fetches the `ui://hello-world/mcp-app.html` resource (a single self-contained HTML file) and renders it in a sandboxed iframe.
4. The UI connects back to the host via `postMessage` using the MCP Apps SDK (`useApp()`), receives the tool result, and displays it in the card footer.

## Development

```bash
pnpm install
pnpm dev        # builds the MCP app bundle, then starts next dev
```

- The landing page at `http://localhost:3000` shows a live preview of the card.
- The MCP endpoint is `http://localhost:3000/api/mcp/mcp` (Streamable HTTP).
- After editing anything under `mcp-app/` or `components/hello-card.tsx`, rebuild the bundle:

```bash
pnpm build:mcp-app
```

(`pnpm dev` and `pnpm build` run this automatically on startup.)

### Testing locally

Use the MCP Inspector to verify the tool and resource:

```bash
npx @modelcontextprotocol/inspector
# Transport: Streamable HTTP
# URL: http://localhost:3000/api/mcp/mcp
```

Call `show-hello-card` and confirm the result plus the linked `ui://hello-world/mcp-app.html` resource.

## Deploying to v0.app / Vercel

1. Click **Publish** in the top right of the v0 Block view (or `vercel deploy` from a local clone).
2. Your MCP endpoint becomes:

```
https://<your-deployment>.vercel.app/api/mcp/mcp
```

That URL is all an agent host needs — this is a **remote MCP server** over Streamable HTTP, so no local process or stdio bridge is required.

## Adding to agent hosts

> Replace `https://your-deployment.vercel.app` with your actual deployment URL. The host must support the MCP Apps extension (SEP-1865) to render the interactive card; hosts without it will still get the tool's text result.

### Claude (claude.ai / Claude Desktop)

**Custom connector (recommended for remote servers):**

1. Open **Settings → Connectors → Add custom connector**.
2. Name: `Hello World Card`, URL: `https://your-deployment.vercel.app/api/mcp/mcp`.
3. In a chat, ask: *"Use the show-hello-card tool"*.

**Via config file (Claude Desktop `claude_desktop_config.json`), using the `mcp-remote` bridge:**

```json
{
  "mcpServers": {
    "hello-world-card": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://your-deployment.vercel.app/api/mcp/mcp"
      ]
    }
  }
}
```

### Grok

1. Open **Settings → Connectors (MCP)**.
2. Add a remote MCP server with URL `https://your-deployment.vercel.app/api/mcp/mcp`.
3. Ask Grok to *"show the hello card"*.

### Other hosts (generic remote HTTP config)

Any host that supports remote Streamable HTTP servers:

```json
{
  "mcpServers": {
    "hello-world-card": {
      "type": "http",
      "url": "https://your-deployment.vercel.app/api/mcp/mcp"
    }
  }
}
```

## Customizing the card

1. Edit `components/hello-card.tsx` (it's a standard shadcn/ui `Card`).
2. Add more shadcn components with `npx shadcn@latest add <component>`, then list them in the `@source` directives in `mcp-app/mcp-app.css` so their Tailwind classes are included in the bundle.
3. Run `pnpm build:mcp-app` to regenerate `lib/generated/mcp-app-html.ts`.

## References

- [MCP Apps (ext-apps) repository](https://github.com/modelcontextprotocol/ext-apps)
- [MCP Apps SDK API docs](https://apps.extensions.modelcontextprotocol.io/)
- [`mcp-handler` — MCP servers on Next.js/Vercel](https://github.com/vercel/mcp-handler)
- [Model Context Protocol](https://modelcontextprotocol.io/)

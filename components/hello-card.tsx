import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface HelloCardProps {
  /** Optional status text shown in the footer (e.g. server time from the tool result) */
  status?: string
}

/**
 * The card rendered inside the MCP host iframe.
 * Also reused on the landing page as a live preview.
 */
export function HelloCard({ status }: HelloCardProps) {
  return (
    <div className="m-2">
      <Card size="sm" className="border border-border shadow-sm">
        {/* Tiny header bar */}
        <CardHeader className="border-b [.border-b]:pb-2">
          <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span
              className="size-2 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            MCP App
          </CardTitle>
          <CardAction>
            <Badge variant="secondary" className="text-[10px]">
              v1.0.0
            </Badge>
          </CardAction>
        </CardHeader>

        {/* Card body */}
        <CardContent className="py-6">
          <p className="text-center text-2xl font-semibold tracking-tight text-balance">
            Hello world
          </p>
        </CardContent>

        {/* Footer */}
        <CardFooter className="justify-between py-2 text-[11px] text-muted-foreground">
          <span>Powered by MCP Apps</span>
          <span data-slot="status">{status ?? "connected"}</span>
        </CardFooter>
      </Card>
    </div>
  )
}

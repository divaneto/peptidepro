import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Badge, Container, Heading, Text } from "@medusajs/ui"

/** Shows the buyer's research-use declaration on every order. */
const ResearchConsentWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const m = (order.metadata || {}) as Record<string, unknown>
  const ok = m.research_use_confirmed === true && m.age_confirmed === true
  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Research-use declaration</Heading>
        <Badge size="2xsmall" color={ok ? "green" : "red"}>{ok ? "Confirmed" : "Missing"}</Badge>
      </div>
      <div className="px-6 py-4 flex flex-col gap-y-1">
        <Text size="small">21 or over: {m.age_confirmed === true ? "Yes" : "No"}</Text>
        <Text size="small">Laboratory research use only: {m.research_use_confirmed === true ? "Yes" : "No"}</Text>
        {typeof m.consent_at === "string" && (
          <Text size="small" className="text-ui-fg-subtle">Confirmed {new Date(m.consent_at).toLocaleString("en-IE")}</Text>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "order.details.side.after" })

export default ResearchConsentWidget

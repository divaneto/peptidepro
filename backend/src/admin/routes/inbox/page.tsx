import { defineRouteConfig } from "@medusajs/admin-sdk"
import { EnvelopeSolid } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Table, Tabs, Text, toast, Toaster } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Message = { id: string; name: string; email: string; subject: string; order_number: string | null; message: string; status: "new" | "read" | "archived"; created_at: string }
type Subscriber = { id: string; email: string; source: string; unsubscribed_at: string | null; created_at: string }

const get = async (path: string, init?: RequestInit) => {
  const res = await fetch(`/admin${path}`, { credentials: "include", headers: { "Content-Type": "application/json" }, ...init })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.message || `Request failed (${res.status})`)
  return body
}
const when = (d: string) => new Date(d).toLocaleString("en-IE", { dateStyle: "medium", timeStyle: "short" })

const InboxPage = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const [subs, setSubs] = useState<Subscriber[]>([])
  const [openId, setOpenId] = useState<string | null>(null)

  const load = async () => {
    try {
      const [m, s] = await Promise.all([get("/inbox/messages"), get("/inbox/subscribers")])
      setMessages(m.messages); setSubs(s.subscribers)
    } catch (e: any) { toast.error(e.message) }
  }
  useEffect(() => { load() }, [])

  const setStatus = async (m: Message, status: Message["status"]) => {
    try { await get(`/inbox/messages/${m.id}`, { method: "POST", body: JSON.stringify({ status }) }); load() }
    catch (e: any) { toast.error(e.message) }
  }
  const open = (m: Message) => {
    setOpenId(openId === m.id ? null : m.id)
    if (m.status === "new") setStatus(m, "read")
  }
  const active = subs.filter((s) => !s.unsubscribed_at)

  return (
    <Container className="p-0">
      <Toaster />
      <div className="px-6 py-4">
        <Heading level="h2">Inbox</Heading>
        <Text size="small" className="text-ui-fg-subtle">Contact-form messages and newsletter subscribers from the storefront.</Text>
      </div>
      <Tabs defaultValue="messages">
        <Tabs.List className="px-6">
          <Tabs.Trigger value="messages">Messages ({messages.filter((m) => m.status === "new").length} new)</Tabs.Trigger>
          <Tabs.Trigger value="subscribers">Subscribers ({active.length})</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="messages">
          <Table>
            <Table.Header><Table.Row>
              <Table.HeaderCell>Received</Table.HeaderCell><Table.HeaderCell>From</Table.HeaderCell>
              <Table.HeaderCell>Topic</Table.HeaderCell><Table.HeaderCell>Order</Table.HeaderCell><Table.HeaderCell>Status</Table.HeaderCell><Table.HeaderCell />
            </Table.Row></Table.Header>
            <Table.Body>
              {messages.length === 0 && <Table.Row><Table.Cell>No messages yet.</Table.Cell></Table.Row>}
              {messages.map((m) => (
                <>
                  <Table.Row key={m.id} className="cursor-pointer" onClick={() => open(m)}>
                    <Table.Cell>{when(m.created_at)}</Table.Cell>
                    <Table.Cell>{m.name}<br /><span className="text-ui-fg-subtle">{m.email}</span></Table.Cell>
                    <Table.Cell>{m.subject}</Table.Cell>
                    <Table.Cell>{m.order_number || "—"}</Table.Cell>
                    <Table.Cell><Badge size="2xsmall" color={m.status === "new" ? "blue" : m.status === "read" ? "grey" : "orange"}>{m.status}</Badge></Table.Cell>
                    <Table.Cell onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-x-2">
                        <Button size="small" variant="secondary" asChild><a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`}>Reply</a></Button>
                        {m.status !== "archived" && <Button size="small" variant="transparent" onClick={() => setStatus(m, "archived")}>Archive</Button>}
                      </div>
                    </Table.Cell>
                  </Table.Row>
                  {openId === m.id && (
                    <Table.Row key={m.id + "-body"}><Table.Cell {...({ colSpan: 6 } as any)}><p className="whitespace-pre-wrap py-2">{m.message}</p></Table.Cell></Table.Row>
                  )}
                </>
              ))}
            </Table.Body>
          </Table>
        </Tabs.Content>
        <Tabs.Content value="subscribers">
          <div className="flex justify-end px-6 py-3">
            <Button size="small" variant="secondary" asChild><a href="/admin/inbox/subscribers?format=csv">Export CSV</a></Button>
          </div>
          <Table>
            <Table.Header><Table.Row><Table.HeaderCell>Email</Table.HeaderCell><Table.HeaderCell>Source</Table.HeaderCell><Table.HeaderCell>Subscribed</Table.HeaderCell><Table.HeaderCell>Status</Table.HeaderCell></Table.Row></Table.Header>
            <Table.Body>
              {subs.length === 0 && <Table.Row><Table.Cell>No subscribers yet.</Table.Cell></Table.Row>}
              {subs.map((s) => (
                <Table.Row key={s.id}>
                  <Table.Cell>{s.email}</Table.Cell><Table.Cell>{s.source}</Table.Cell><Table.Cell>{when(s.created_at)}</Table.Cell>
                  <Table.Cell><Badge size="2xsmall" color={s.unsubscribed_at ? "grey" : "green"}>{s.unsubscribed_at ? "unsubscribed" : "subscribed"}</Badge></Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Tabs.Content>
      </Tabs>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Inbox", icon: EnvelopeSolid })
export default InboxPage

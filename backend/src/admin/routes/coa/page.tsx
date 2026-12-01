import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DocumentText } from "@medusajs/icons"
import {
  Badge, Button, Container, Drawer, Heading, Input, Label, Select, Table, Text, Textarea, toast, Toaster,
} from "@medusajs/ui"
import { useEffect, useState } from "react"

type Certificate = {
  id: string
  lot_number: string
  product_title: string
  product_handle: string | null
  purity: string | null
  method: string
  lab: string
  identity: string
  specification: string
  issued_at: string | null
  document_url: string | null
  status: "pending" | "released" | "withdrawn"
  notes: string | null
}

const EMPTY = {
  lot_number: "", product_title: "", product_handle: "", purity: "", method: "RP-HPLC / MS",
  lab: "Independent laboratory", identity: "Confirmed", specification: "≥ 99.0 %", issued_at: "", document_url: "", status: "released", notes: "",
}

const api = async (path: string, init?: RequestInit) => {
  const res = await fetch(`/admin${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.message || `Request failed (${res.status})`)
  return body
}

const statusColor = { released: "green", pending: "orange", withdrawn: "red" } as const

const CoaPage = () => {
  const [rows, setRows] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Certificate | null>(null)
  const [form, setForm] = useState<Record<string, string>>(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setRows((await api("/coa")).certificates)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  const edit = (c: Certificate | null) => {
    setEditing(c)
    setForm(
      c
        ? Object.fromEntries(Object.keys(EMPTY).map((k) => {
            const v = (c as any)[k]
            return [k, k === "issued_at" && v ? String(v).slice(0, 10) : v ?? ""]
          }))
        : EMPTY
    )
    setOpen(true)
  }

  const save = async () => {
    setSaving(true)
    const payload: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(form)) payload[k] = v === "" ? null : v
    payload.method ??= "RP-HPLC / MS"
    payload.lab ??= "Independent laboratory"
    try {
      await api(editing ? `/coa/${editing.id}` : "/coa", { method: "POST", body: JSON.stringify(payload) })
      toast.success(editing ? "Certificate updated" : "Certificate published")
      setOpen(false)
      load()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (c: Certificate) => {
    if (!confirm(`Delete the certificate for lot ${c.lot_number}? Consider marking it "withdrawn" instead.`)) return
    try {
      await api(`/coa/${c.id}`, { method: "DELETE" })
      toast.success("Certificate deleted")
      load()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const field = (key: string, label: string, props: Record<string, unknown> = {}) => (
    <div className="flex flex-col gap-y-1">
      <Label size="small" weight="plus">{label}</Label>
      <Input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </div>
  )

  return (
    <Container className="divide-y p-0">
      <Toaster />
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">COA library</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Certificates of analysis by lot number. Released and withdrawn certificates are public on the storefront; pending ones are hidden.
          </Text>
        </div>
        <Button size="small" onClick={() => edit(null)}>Add certificate</Button>
      </div>
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Lot</Table.HeaderCell>
            <Table.HeaderCell>Product</Table.HeaderCell>
            <Table.HeaderCell>Purity</Table.HeaderCell>
            <Table.HeaderCell>Issued</Table.HeaderCell>
            <Table.HeaderCell>Lab</Table.HeaderCell>
            <Table.HeaderCell>Document</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
            <Table.HeaderCell />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {loading && (
            <Table.Row><Table.Cell>Loading…</Table.Cell></Table.Row>
          )}
          {!loading && rows.length === 0 && (
            <Table.Row><Table.Cell>No certificates yet.</Table.Cell></Table.Row>
          )}
          {rows.map((c) => (
            <Table.Row key={c.id}>
              <Table.Cell className="font-mono">{c.lot_number}</Table.Cell>
              <Table.Cell>{c.product_title}</Table.Cell>
              <Table.Cell>{c.purity ? `${c.purity}%` : "—"}</Table.Cell>
              <Table.Cell>{c.issued_at ? new Date(c.issued_at).toLocaleDateString("en-IE") : "—"}</Table.Cell>
              <Table.Cell>{c.lab}</Table.Cell>
              <Table.Cell>
                {c.document_url ? <a className="text-ui-fg-interactive" href={c.document_url} target="_blank" rel="noreferrer">View</a> : "Not uploaded"}
              </Table.Cell>
              <Table.Cell><Badge size="2xsmall" color={statusColor[c.status]}>{c.status}</Badge></Table.Cell>
              <Table.Cell>
                <div className="flex items-center justify-end gap-x-2">
                  <Button size="small" variant="secondary" onClick={() => edit(c)}>Edit</Button>
                  <Button size="small" variant="transparent" onClick={() => remove(c)}>Delete</Button>
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <Drawer open={open} onOpenChange={setOpen}>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>{editing ? `Edit lot ${editing.lot_number}` : "Add certificate"}</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-y-4 overflow-y-auto">
            {field("lot_number", "Lot number (as printed on the vial)", { placeholder: "RT/202602" })}
            {field("product_title", "Product name", { placeholder: "Retatrutide 10mg" })}
            {field("product_handle", "Product handle (links the certificate to the product page)", { placeholder: "retatrutide-10mg" })}
            {field("purity", "HPLC purity % (leave empty until the lab returns)", { placeholder: "99.87" })}
            {field("method", "Method")}
            {field("lab", "Testing laboratory")}
            {field("identity", "Identity (mass spectrometry)")}
            {field("specification", "Specification")}
            {field("issued_at", "Date of analysis", { type: "date" })}
            {field("document_url", "Certificate PDF link", { placeholder: "https://…" })}
            <div className="flex flex-col gap-y-1">
              <Label size="small" weight="plus">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <Select.Trigger><Select.Value /></Select.Trigger>
                <Select.Content>
                  <Select.Item value="released">Released (public)</Select.Item>
                  <Select.Item value="pending">Pending (hidden)</Select.Item>
                  <Select.Item value="withdrawn">Withdrawn (public, marked below spec)</Select.Item>
                </Select.Content>
              </Select>
            </div>
            <div className="flex flex-col gap-y-1">
              <Label size="small" weight="plus">Internal notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close asChild><Button variant="secondary">Cancel</Button></Drawer.Close>
            <Button onClick={save} isLoading={saving}>Save</Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "COA library",
  icon: DocumentText,
})

export default CoaPage

import { model } from "@medusajs/framework/utils"

/** A message sent through the storefront's contact form. */
const ContactMessage = model.define("inbox_contact_message", {
  id: model.id({ prefix: "msg" }).primaryKey(),
  name: model.text(),
  email: model.text().searchable(),
  subject: model.text(),
  order_number: model.text().nullable(),
  message: model.text(),
  status: model.enum(["new", "read", "archived"]).default("new"),
})

export default ContactMessage

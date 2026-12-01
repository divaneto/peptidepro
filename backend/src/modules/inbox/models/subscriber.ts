import { model } from "@medusajs/framework/utils"

/** Newsletter subscriber ("Join and get 10% off"). */
const Subscriber = model.define("inbox_subscriber", {
  id: model.id({ prefix: "sub" }).primaryKey(),
  email: model.text().unique().searchable(),
  source: model.text().default("footer"),
  unsubscribe_token: model.text().unique(),
  unsubscribed_at: model.dateTime().nullable(),
})

export default Subscriber

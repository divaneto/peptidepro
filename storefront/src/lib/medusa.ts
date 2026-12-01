import Medusa from "@medusajs/js-sdk"

// Server-side code talks to the backend directly (inside Docker: http://backend:9000);
// the browser never needs to, because all calls go through server components/actions.
export const sdk = new Medusa({
  baseUrl: process.env.MEDUSA_BACKEND_URL || "http://localhost:9000",
  publishableKey: process.env.MEDUSA_PUBLISHABLE_KEY,
  debug: false,
})

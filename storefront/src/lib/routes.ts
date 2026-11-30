/** Site routes — same paths as the live hplpeptides.ie. */
export const ROUTES = {
  home: "/",
  products: "/products",
  product: (slug: string) => `/products/${slug}`,
  category: (c: string) => `/products?category=${encodeURIComponent(c)}`,
  coaLibrary: "/coa-library",
  coaLot: (lot: string) => `/coa-library?lot=${encodeURIComponent(lot)}`,
  learn: "/learn",
  guide: (slug: string) => `/learn/${slug}`,
  learnTopic: (t: string) => `/learn?topic=${encodeURIComponent(t)}`,
  cart: "/cart",
  checkout: "/checkout",
  orderConfirmation: (id: string) => `/checkout/confirmation/${id}`,
  orderStatus: (id: string) => `/orders/${id}`,
  account: "/account",
  accountOrders: "/account/orders",
  accountAddresses: "/account/addresses",
  accountDetails: "/account/details",
  login: "/account/login",
  register: "/account/register",
  forgotPassword: "/account/forgot-password",
  resetPassword: "/account/reset-password",
  help: "/help",
  contact: "/contact",
  search: (q: string) => `/search?q=${encodeURIComponent(q)}`,
  terms: "/legal/terms",
  privacy: "/legal/privacy",
  cookies: "/legal/cookies",
  shipping: "/legal/shipping",
  researchUsePolicy: "/legal/research-use-policy",
  legal: (slug: string) => `/legal/${slug}`,
  unsubscribe: (token: string) => `/unsubscribe/${token}`,
} as const

export const RESEARCH_STATEMENT = "I am purchasing for laboratory research use only."
export const RESEARCH_DETAIL =
  "I confirm I am a qualified researcher or an institution buying these materials for in-vitro study. I understand they are not medicines or dietary supplements, and are not for human or veterinary use, ingestion or administration of any kind."

/** Window event that opens the basket drawer. */
export const CART_OPEN_EVENT = "hpl:cart-open"
export const openCartDrawer = () => window.dispatchEvent(new Event(CART_OPEN_EVENT))

/** Cookie set by the researcher-verification gate (same as the live site). */
export const RESEARCHER_COOKIE = "hpl_researcher_verified"

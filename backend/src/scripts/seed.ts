import { CreateInventoryLevelInput, ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createPromotionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { COA_MODULE } from "../modules/coa"
import CoaModuleService, { normaliseLot } from "../modules/coa/service"
import { CATALOGUE, CERTIFICATES, EU_VAT } from "./data/catalogue"

/**
 * One-off setup of the HPL Peptides store:
 *   npm run seed
 * Safe to re-run: it stops if the region already exists.
 */
export default async function seedHpl({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const salesChannels = container.resolve(Modules.SALES_CHANNEL)
  const storeService = container.resolve(Modules.STORE)
  const regionService = container.resolve(Modules.REGION)
  const coa: CoaModuleService = container.resolve(COA_MODULE)

  if ((await regionService.listRegions({ name: "Ireland & EU" })).length) {
    logger.info("Store already seeded — nothing to do.")
    return
  }

  const countries = Object.keys(EU_VAT)
  const stripeEnabled = !!process.env.STRIPE_API_KEY

  // ── Store, sales channel, currency ──────────────────────────────────────
  const [store] = await storeService.listStores()
  let [channel] = await salesChannels.listSalesChannels({ name: "Default Sales Channel" })
  if (!channel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Default Sales Channel" }] },
    })
    channel = result[0]
  }
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "HPL Peptides",
        default_sales_channel_id: channel.id,
        supported_currencies: [{ currency_code: "eur", is_default: true, is_tax_inclusive: true }],
      },
    },
  })

  // ── Region & VAT ────────────────────────────────────────────────────────
  logger.info("Creating Ireland & EU region…")
  const { result: regions } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Ireland & EU",
          currency_code: "eur",
          countries,
          is_tax_inclusive: true,
          automatic_taxes: true,
          payment_providers: stripeEnabled
            ? ["pp_stripe_stripe", "pp_system_default"]
            : ["pp_system_default"],
        },
      ],
    },
  })
  const region = regions[0]

  await createTaxRegionsWorkflow(container).run({
    input: countries.map((cc) => ({
      country_code: cc,
      provider_id: "tp_system",
      default_tax_rate: { rate: EU_VAT[cc].rate, code: `VAT-${cc.toUpperCase()}`, name: `VAT ${EU_VAT[cc].name}` },
    })),
  })

  // ── Stock location & shipping ───────────────────────────────────────────
  logger.info("Creating stock location and shipping options…")
  const { result: locations } = await createStockLocationsWorkflow(container).run({
    input: { locations: [{ name: "Ireland dispatch", address: { city: "", country_code: "IE", address_1: "" } }] },
  })
  const location = locations[0]
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_location_id: location.id } },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  let [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  if (!profile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: { data: [{ name: "Default Shipping Profile", type: "default" }] },
    })
    profile = result[0]
  }

  const set = await fulfillment.createFulfillmentSets({
    name: "Ireland dispatch delivery",
    type: "shipping",
    service_zones: [
      { name: "Ireland", geo_zones: [{ country_code: "ie", type: "country" }] },
      {
        name: "EU",
        geo_zones: countries.filter((c) => c !== "ie").map((country_code) => ({ country_code, type: "country" as const })),
      },
    ],
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: set.id },
  })
  const zone = (name: string) => set.service_zones.find((z) => z.name === name)!.id
  const storeRules = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ]
  // Flat rate, free when the basket (incl. VAT) reaches the threshold.
  const prices = (amount: number, freeOver?: number) => [
    { currency_code: "eur", amount },
    { region_id: region.id, amount },
    ...(freeOver
      ? [{ region_id: region.id, amount: 0, rules: [{ attribute: "item_total", operator: "gte" as const, value: freeOver }] }]
      : []),
  ]
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Tracked (Ireland)", price_type: "flat", provider_id: "manual_manual",
        service_zone_id: zone("Ireland"), shipping_profile_id: profile.id,
        type: { label: "Tracked", description: "1–2 working days. Free over €150.", code: "ie-tracked" },
        prices: prices(6.5, 150), rules: storeRules,
      },
      {
        name: "Express (Ireland)", price_type: "flat", provider_id: "manual_manual",
        service_zone_id: zone("Ireland"), shipping_profile_id: profile.id,
        type: { label: "Express", description: "Next working day.", code: "ie-express" },
        prices: prices(12), rules: storeRules,
      },
      {
        name: "Tracked (EU)", price_type: "flat", provider_id: "manual_manual",
        service_zone_id: zone("EU"), shipping_profile_id: profile.id,
        type: { label: "Tracked", description: "3–5 working days. Free over €300.", code: "eu-tracked" },
        prices: prices(14.5, 300), rules: storeRules,
      },
    ],
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({ input: { id: location.id, add: [channel.id] } })

  // ── Publishable API key (used by the storefront) ────────────────────────
  const { data: keys } = await query.graph({ entity: "api_key", fields: ["id", "token"], filters: { type: "publishable" } })
  let apiKey = keys[0]
  if (!apiKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "HPL storefront", type: "publishable", created_by: "" }] },
    })
    apiKey = result[0] as any
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: apiKey.id, add: [channel.id] } })

  // ── Categories & products ───────────────────────────────────────────────
  logger.info(`Creating ${CATALOGUE.length} products…`)
  const categoryNames = ["Peptides", "Blends", "Consumables", "Equipment"]
  const { result: categories } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: categoryNames.map((name, rank) => ({
        name, handle: name.toLowerCase(), is_active: true, rank,
      })),
    },
  })
  const categoryId = (name: string) => categories.find((c) => c.name === name)!.id

  await createProductsWorkflow(container).run({
    input: {
      products: CATALOGUE.map((p) => {
        const optionTitle = "Size"
        return {
          title: p.title,
          subtitle: p.subtitle ?? undefined,
          handle: p.handle,
          status: ProductStatus.PUBLISHED,
          category_ids: [categoryId(p.category)],
          shipping_profile_id: profile.id,
          // Full "About" tab content (HTML), exactly as on the live site.
          description: p.description_html,
          metadata: {
            rank: p.rank,
            lead: p.lead,
            badge: p.badge,
            spec: p.spec,
            research: p.research,
            terms: p.terms,
          },
          options: [{ title: optionTitle, values: p.variants.map((v) => v.title) }],
          variants: p.variants.map((v, i) => ({
            title: v.title,
            sku: v.sku,
            options: { [optionTitle]: v.title },
            manage_inventory: true,
            allow_backorder: false,
            variant_rank: i,
            metadata: { lot_number: v.lot, is_default: v.default },
            prices: [{ amount: v.price, currency_code: "eur" }],
          })),
          sales_channels: [{ id: channel.id }],
        }
      }),
    },
  })

  // Stock: 100 units for in-stock sizes, 0 for out-of-stock ones.
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: ["sku", "inventory_items.inventory_item_id"],
  })
  const outOfStock = new Set(CATALOGUE.flatMap((p) => p.variants.filter((v) => !v.inStock).map((v) => v.sku)))
  const levels: CreateInventoryLevelInput[] = variants.flatMap((v: any) =>
    (v.inventory_items || []).map((ii: any) => ({
      location_id: location.id,
      inventory_item_id: ii.inventory_item_id,
      stocked_quantity: outOfStock.has(v.sku) ? 0 : 100,
    }))
  )
  await createInventoryLevelsWorkflow(container).run({ input: { inventory_levels: levels } })

  // ── Certificates of analysis ────────────────────────────────────────────
  await coa.createCertificates(
    CERTIFICATES.map((c) => ({
      ...c,
      lot_key: normaliseLot(c.lot_number),
      issued_at: c.issued_at ? new Date(c.issued_at) : null,
      status: ((c as any).status ?? "released") as "released" | "pending" | "withdrawn",
    }))
  )

  // ── Newsletter welcome code (emailed by /store/newsletter) ─────────────
  await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: [
        {
          code: process.env.WELCOME_PROMO_CODE || "WELCOME10",
          type: "standard",
          status: "active",
          is_automatic: false,
          application_method: { type: "percentage", target_type: "order", allocation: "across", value: 10, currency_code: "eur" },
        } as any,
      ],
    },
  })

  logger.info("──────────────────────────────────────────────")
  logger.info("HPL Peptides store seeded.")
  logger.info(`Publishable API key: ${apiKey.token ?? "(see Settings → Publishable API Keys)"}`)
  logger.info("Put it in storefront/.env as NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY")
  logger.info("──────────────────────────────────────────────")
}

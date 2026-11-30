/*
 * HPL Peptides — product catalogue and shop settings.
 *
 * This one file is the source of truth for prices. It is loaded by the
 * storefront (<script src="catalog.js">) AND imported by the payment API
 * (api/create-payment-intent.js), which recalculates every order total
 * server-side from these values. Edit prices, shipping or contact details
 * here only.
 *
 * Prices are in EUR and include Irish VAT.
 */
(function (root) {
  const SHOP = {
    name: 'HPL Peptides',
    domain: 'hplpeptides.ie',
    email: 'info@hplpeptides.ie', // TODO: confirm the real contact address
    currency: 'eur',
    locale: 'en-IE',
    vatRate: 0.23, // Irish standard VAT rate; prices below are VAT-inclusive
    shipping: {
      // Flat rates in cents, free over the threshold (also in cents).
      IE: { label: 'Ireland (An Post / courier, 1–2 working days)', rate: 650, freeOver: 15000 },
      EU: { label: 'EU (tracked courier, 3–5 working days)', rate: 1450, freeOver: 30000 },
    },
    // Countries we ship to. Everything except IE uses the EU rate.
    countries: {
      IE: 'Ireland', AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia',
      CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', EE: 'Estonia', FI: 'Finland',
      FR: 'France', DE: 'Germany', GR: 'Greece', HU: 'Hungary', IT: 'Italy',
      LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MT: 'Malta', NL: 'Netherlands',
      PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia',
      ES: 'Spain', SE: 'Sweden',
    },
  };

  const PRODUCTS = [
    { id: 'bpc157', name: 'BPC-157', category: 'research', icon: '🧬', badge: 'popular',
      desc: 'Body Protection Compound. Widely studied in tissue repair and angiogenesis research.',
      purity: '≥99%', formula: 'C₆₂H₉₈N₁₆O₂₂', size: '5 mg', price: 8900 },
    { id: 'tb500', name: 'TB-500 (Thymosin β4)', category: 'research', icon: '🔬', badge: 'popular',
      desc: 'Actin-sequestering peptide. Investigated in cell migration studies.',
      purity: '≥98%', formula: 'C₂₁₂H₃₅₀N₅₆O₇₈S', size: '5 mg', price: 9500 },
    { id: 'semaglutide', name: 'Semaglutide', category: 'metabolic', icon: '🧪', badge: 'premium',
      desc: 'GLP-1 receptor agonist. Reference compound for metabolic pathway studies.',
      purity: '≥99%', formula: 'C₁₈₇H₂₉₁N₄₅O₅₉', size: '3 mg', price: 12900 },
    { id: 'tirzepatide', name: 'Tirzepatide', category: 'metabolic', icon: '🧪', badge: 'new',
      desc: 'Dual GIP/GLP-1 receptor agonist for metabolic research.',
      purity: '≥98%', formula: 'C₂₂₅H₃₄₈N₄₈O₆₈', size: '5 mg', price: 15900 },
    { id: 'aod9604', name: 'AOD-9604', category: 'metabolic', icon: '⚡', badge: null,
      desc: 'Modified hGH fragment (176–191). Studied in lipid metabolism research.',
      purity: '≥98%', formula: 'C₇₈H₁₂₃N₂₃O₂₃S₂', size: '5 mg', price: 7500 },
    { id: 'ipamorelin', name: 'Ipamorelin', category: 'research', icon: '🧫', badge: null,
      desc: 'Selective ghrelin receptor agonist used in endocrine research models.',
      purity: '≥99%', formula: 'C₃₈H₄₉N₉O₅', size: '5 mg', price: 6800 },
    { id: 'cjc1295', name: 'CJC-1295 (no DAC)', category: 'research', icon: '🔬', badge: 'popular',
      desc: 'Modified GHRH analogue. Investigated in growth hormone secretion studies.',
      purity: '≥98%', formula: 'C₁₅₂H₂₅₂N₄₄O₄₂', size: '2 mg', price: 8200 },
    { id: 'melanotan2', name: 'Melanotan II', category: 'cosmetic', icon: '☀️', badge: null,
      desc: 'α-MSH analogue. Studied in melanogenesis research.',
      purity: '≥98%', formula: 'C₅₀H₆₉N₁₅O₉', size: '10 mg', price: 5500 },
    { id: 'ghkcu', name: 'GHK-Cu (Copper Peptide)', category: 'cosmetic', icon: '✨', badge: 'premium',
      desc: 'Copper-binding tripeptide. Researched in collagen synthesis studies.',
      purity: '≥99%', formula: 'C₁₄H₂₄CuN₆O₄', size: '50 mg', price: 7200 },
    { id: 'pt141', name: 'PT-141 (Bremelanotide)', category: 'research', icon: '🧠', badge: 'new',
      desc: 'Melanocortin receptor agonist used in CNS research.',
      purity: '≥98%', formula: 'C₅₀H₆₈N₁₄O₁₀', size: '10 mg', price: 11000 },
    { id: 'sermorelin', name: 'Sermorelin (GHRH 1-29)', category: 'research', icon: '📊', badge: null,
      desc: 'Growth hormone-releasing hormone analogue. Classic endocrinology research tool.',
      purity: '≥98%', formula: 'C₁₄₉H₂₄₆N₄₄O₄₂S', size: '2 mg', price: 6000 },
    { id: 'epithalon', name: 'Epithalon (Epitalon)', category: 'cosmetic', icon: '⏳', badge: null,
      desc: 'Tetrapeptide studied in telomerase and cellular ageing research.',
      purity: '≥99%', formula: 'C₁₄H₂₂N₄O₉', size: '10 mg', price: 7800 },
  ];

  /** Shipping cost in cents for a subtotal (cents) and ISO country code. */
  function shippingFor(subtotal, country) {
    if (!country) return null;
    const zone = country === 'IE' ? SHOP.shipping.IE : SHOP.shipping.EU;
    return subtotal >= zone.freeOver ? 0 : zone.rate;
  }

  /**
   * Price a cart of [{id, qty}] purely from catalogue data.
   * Unknown ids and bad quantities are dropped. Returns cents.
   */
  function priceCart(items, country) {
    const lines = [];
    for (const raw of Array.isArray(items) ? items : []) {
      const product = raw && PRODUCTS.find((p) => p.id === raw.id);
      const qty = Math.floor(Number(raw && raw.qty));
      if (!product || !Number.isFinite(qty) || qty < 1 || qty > 50) continue;
      lines.push({ id: product.id, name: product.name, qty, unit: product.price, total: product.price * qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const shipping = lines.length ? shippingFor(subtotal, country) : 0;
    const total = subtotal + (shipping || 0);
    // VAT already included in prices; this is the VAT portion for display.
    const vatIncluded = Math.round(total - total / (1 + SHOP.vatRate));
    return { lines, subtotal, shipping, total, vatIncluded };
  }

  function formatMoney(cents) {
    return new Intl.NumberFormat(SHOP.locale, { style: 'currency', currency: SHOP.currency.toUpperCase() })
      .format(cents / 100);
  }

  root.HPL = { SHOP, PRODUCTS, shippingFor, priceCart, formatMoney };
})(typeof globalThis !== 'undefined' ? globalThis : window);

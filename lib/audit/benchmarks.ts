// Benchmark data for the free ecommerce audit.
//
// Every number here is traceable to one named source, one stated period and
// one stated sample. That matters more than having a figure for every sector:
// the published benchmarks disagree by two to five times depending on whether
// the sample is Shopify only, a multi-platform aggregate or an enterprise
// panel, so blending them silently (which most calculators do) produces a
// number that cannot be defended when a client asks where it came from.
//
// Primary set is Littledata's Shopify medians. Reasons: the sample is Shopify
// stores, which is who uses this tool; add-to-cart, cart abandonment and
// conversion all come from one dataset over one window; and the set composes
// correctly, so the three metrics describe the same funnel. All stores sit at
// 6.8% add to cart and 1.4% conversion, which implies 79.4% cart abandonment
// against their stated 79%.
//
// Sectors Littledata does not break out carry Dynamic Yield figures instead,
// labelled per row. Dynamic Yield's own benchmark pages now redirect to
// Mastercard, so those were read second hand and the add-to-cart window
// differs from the conversion window. Both caveats are printed in the report.
//
// Note on medians: each metric is an independently computed median, so the
// three do not multiply out exactly within a sector. Compare each metric to
// its own benchmark and never derive one stage from another.

export interface Source {
  name: string
  period: string
  sample: string
  url: string
  /** Shown when a figure needs a health warning of its own. */
  caveat?: string
}

export const SOURCES = {
  littledataFunnel: {
    name: 'Littledata Shopify benchmarks',
    period: '6 July to 3 October 2026',
    sample: '423 Shopify stores',
    url: 'https://www.littledata.io/benchmarks',
  },
  littledataAov: {
    name: 'Littledata Shopify benchmarks',
    period: 'August to November 2026',
    sample: '449 Shopify stores',
    url: 'https://www.littledata.io/benchmarks/average-order-value',
    caveat: 'Reported in US dollars. Convert before reading across.',
  },
  dynamicYield: {
    name: 'Dynamic Yield ecommerce benchmarks',
    period: 'Add to cart, 12 months to September 2026. Conversion and order value, September 2026.',
    sample: 'Dynamic Yield merchant panel, read via secondary sources',
    url: 'https://retentionedge.co/articles/average-add-to-cart-rate-in-ecommerce',
    caveat: 'Dynamic Yield withdrew its public benchmark pages, so these were read second hand and the add-to-cart window is not the same as the conversion window.',
  },
  baymard: {
    name: 'Baymard Institute',
    period: 'Meta analysis, last updated September 2025',
    sample: '50 published studies',
    url: 'https://baymard.com/lists/cart-abandonment-rate',
  },
  contentsquare: {
    name: 'Contentsquare',
    period: '2026',
    sample: 'Cross industry digital experience data',
    url: 'https://contentsquare.com/guides/cart-abandonment/stats/',
  },
  klaviyo: {
    name: 'Klaviyo benchmarks, via Gosh Digital and SciGrowth',
    period: '2026',
    sample: 'Klaviyo customer base, reported at 183,000+ brands',
    url: 'https://www.goshdigital.co/blog/klaviyo-benchmarks-by-industry',
    caveat: 'Email revenue share moves a lot with attribution window, so treat it as a direction rather than a target.',
  },
} satisfies Record<string, Source>

export type SourceKey = keyof typeof SOURCES

/** `satisfies` keeps the key names but narrows each entry to its own shape,
 *  which hides the optional `caveat`. Read sources through here. */
export const sourceOf = (k: SourceKey): Source => SOURCES[k]

export interface Sector {
  id: string
  label: string
  /** Sessions that add to cart, as a percentage. */
  addToCart: number
  /** Sessions that end in an order, as a percentage. */
  conversion: number
  /** Carts that never become an order, as a percentage. Not published for every sector. */
  cartAbandonment?: number
  /** Median order value, in US dollars. */
  aovUsd?: number
  funnelSource: SourceKey
  aovSource?: SourceKey
}

export const SECTORS: Sector[] = [
  { id: 'beauty', label: 'Beauty and skincare', addToCart: 13, conversion: 2.8, cartAbandonment: 75, aovUsd: 67, funnelSource: 'littledataFunnel', aovSource: 'littledataAov' },
  { id: 'food', label: 'Food and drink', addToCart: 11, conversion: 2.3, cartAbandonment: 73, funnelSource: 'littledataFunnel' },
  { id: 'supplements', label: 'Health and supplements', addToCart: 7.8, conversion: 2.5, cartAbandonment: 67, aovUsd: 71, funnelSource: 'littledataFunnel', aovSource: 'littledataAov' },
  { id: 'fashion', label: 'Fashion and apparel', addToCart: 6.8, conversion: 1.3, cartAbandonment: 79, aovUsd: 114, funnelSource: 'littledataFunnel', aovSource: 'littledataAov' },
  { id: 'home', label: 'Home and furniture', addToCart: 4.6, conversion: 0.9, cartAbandonment: 79, aovUsd: 220, funnelSource: 'littledataFunnel', aovSource: 'littledataAov' },
  { id: 'pet', label: 'Pet care', addToCart: 5.16, conversion: 1.65, aovUsd: 61, funnelSource: 'dynamicYield', aovSource: 'dynamicYield' },
  { id: 'luxury', label: 'Jewellery and luxury', addToCart: 1.7, conversion: 0.54, aovUsd: 569, funnelSource: 'dynamicYield', aovSource: 'dynamicYield' },
  { id: 'multibrand', label: 'Multi category retail', addToCart: 6.98, conversion: 2.55, aovUsd: 124, funnelSource: 'dynamicYield', aovSource: 'dynamicYield' },
  { id: 'consumer', label: 'Consumer goods', addToCart: 4.68, conversion: 1.81, aovUsd: 62, funnelSource: 'dynamicYield', aovSource: 'dynamicYield' },
  { id: 'other', label: 'Something else', addToCart: 6.8, conversion: 1.4, cartAbandonment: 79, aovUsd: 111, funnelSource: 'littledataFunnel', aovSource: 'littledataAov' },
]

export const sector = (id: string) => SECTORS.find(s => s.id === id) ?? SECTORS[SECTORS.length - 1]

/** Checkouts that end in an order. Cross industry, not per sector: the
 *  published range for abandoning inside checkout is 25% to 40%. */
export const CHECKOUT_COMPLETION = { low: 60, mid: 68, high: 75, source: 'contentsquare' as SourceKey }

/** Cart level abandonment across all published studies, for context. */
export const CART_ABANDONMENT_ALL = { value: 70.22, source: 'baymard' as SourceKey }

/** Contribution margin bands. Several independent sources land on the same
 *  shape: above 35% is healthy, the mid twenties is workable, below that the
 *  business cannot fund its own growth. */
export const MARGIN_BANDS = [
  { min: 35, grade: 'healthy', line: 'You can fund your own growth.' },
  { min: 25, grade: 'workable', line: 'It works, but it will not absorb a mistake.' },
  { min: 15, grade: 'tight', line: 'Growth has to come from margin before it comes from spend.' },
  { min: -Infinity, grade: 'broken', line: 'Every extra order makes the problem bigger.' },
] as const

/** Email and SMS share of revenue, by monthly revenue band. */
export const EMAIL_SHARE_TARGETS = [
  { maxMonthlyRevenue: 83_000, low: 15, high: 25 },
  { maxMonthlyRevenue: 416_000, low: 25, high: 35 },
  { maxMonthlyRevenue: Infinity, low: 30, high: 40 },
]
export const EMAIL_SHARE_COHORT = 27

/** Operating buffer above break even. A heuristic, not an industry standard. */
export const OPERATING_BUFFER = { low: 1.3, high: 1.5 }

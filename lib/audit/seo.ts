// The SEO half of the audit, from the Ahrefs API.
//
// Scope is deliberately narrow: Ahrefs is used only for what it measures
// rather than models. Domain Rating is Ahrefs' own metric, so it is exact by
// definition, and the competitor set and their keyword counts come from its
// index. Its organic TRAFFIC figure is a model built from indexed keywords,
// and for small or newer domains it routinely reads zero: lengmedia.com comes
// back as 0 organic traffic while its own analytics records hundreds of
// organic sessions a month. Those small brands are exactly who uses this tool,
// so presenting that estimate as fact next to a visitor's real analytics would
// destroy trust in the whole report. It is kept here only as a like-for-like
// basis for comparing one site against another inside the same index, and the
// money in the report is always worked out from the visitor's own figures.
//
// Cost, measured rather than assumed: every request bills a 50 unit minimum,
// so cost is driven by the number of calls, not the amount of data. Three
// calls is about 175 units, which on a 200,000 unit monthly plan is roughly
// 1,140 audits. Results are cached per domain so a repeat costs nothing.
//
// FAILS OPEN. No key, a timeout, a bad domain or an Ahrefs outage all return
// null, and the report falls back to saying plainly that it cannot see the
// SEO picture, exactly as it did before this existed.

const BASE = 'https://api.ahrefs.com/v3/site-explorer'
const TIMEOUT_MS = 6000
const CACHE_MS = 30 * 24 * 60 * 60 * 1000

export interface SeoCompetitor {
  domain: string
  domainRating: number
  /** Ahrefs' modelled organic traffic. Comparison basis only. */
  traffic: number
  keywords: number
}

export interface SeoInsight {
  domain: string
  country: string
  domainRating: number
  organicKeywords: number
  /** Ahrefs' modelled figure for this site. Never shown as their real traffic. */
  ahrefsOrganicTraffic: number
  competitors: SeoCompetitor[]
  medianCompetitorDr: number
  medianCompetitorKeywords: number
  /** True when Ahrefs can see no organic footprint at all, which is a finding
   *  in itself rather than a gap in the data. */
  invisible: boolean
}

/** Domain Rating is global, but the competitor set and keyword counts are not. */
export function countryFor(currency: string): string {
  return currency === 'USD' ? 'us' : currency === 'EUR' ? 'de' : 'gb'
}

/** Host only: no protocol, no path, no port, lowercase. */
export function normaliseDomain(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase()
  if (!trimmed) return null
  const withProtocol = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    // Drop www: the lookups use mode=subdomains, so the root covers it, and
    // the bare domain reads better in the report.
    const host = new URL(withProtocol).hostname.replace(/^www\./, '')
    // Needs at least one dot and a plausible TLD to be worth an API call.
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return null
    return host
  } catch {
    return null
  }
}

const median = (xs: number[]): number => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

const cache = new Map<string, { at: number; value: SeoInsight | null }>()

async function ahrefs(path: string, params: Record<string, string>, key: string): Promise<Record<string, unknown> | null> {
  const url = new URL(`${BASE}/${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) {
      console.error(`Ahrefs ${path} responded ${res.status}`)
      return null
    }
    return await res.json()
  } catch (err) {
    console.error(`Ahrefs ${path} unreachable`, err)
    return null
  }
}

export async function fetchSeoInsight(rawDomain: string, currency: string): Promise<SeoInsight | null> {
  const key = process.env.AHREFS_API_KEY
  if (!key) return null

  const domain = normaliseDomain(rawDomain)
  if (!domain) return null

  const country = countryFor(currency)
  const cacheKey = `${domain}|${country}`
  const hit = cache.get(cacheKey)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value

  const date = new Date().toISOString().slice(0, 10)
  const common = { target: domain, date }

  // Three calls in parallel: one round trip's worth of latency, 175 units.
  const [drRes, metricsRes, compRes] = await Promise.all([
    ahrefs('domain-rating', common, key),
    ahrefs('metrics', { ...common, mode: 'subdomains', country }, key),
    ahrefs('organic-competitors', {
      ...common,
      mode: 'subdomains',
      country,
      select: 'competitor_domain,domain_rating,traffic,keywords_competitor,share',
      order_by: 'share:desc',
      limit: '5',
    }, key),
  ])

  // Domain Rating is the one figure the whole section rests on. Without it
  // there is nothing worth showing.
  const dr = (drRes?.domain_rating as { domain_rating?: number } | undefined)?.domain_rating
  if (typeof dr !== 'number') {
    cache.set(cacheKey, { at: Date.now(), value: null })
    return null
  }

  const m = (metricsRes?.metrics ?? {}) as Record<string, number>
  const rawCompetitors = (compRes?.competitors ?? []) as Record<string, unknown>[]
  const competitors: SeoCompetitor[] = rawCompetitors
    .map(c => ({
      domain: String(c.competitor_domain ?? ''),
      domainRating: Number(c.domain_rating ?? 0),
      traffic: Number(c.traffic ?? 0),
      keywords: Number(c.keywords_competitor ?? 0),
    }))
    .filter(c => c.domain && c.domain !== domain)

  // Median, not mean: a competitor set for a small brand often contains one
  // giant retailer, and an average against Boots tells nobody anything.
  const insight: SeoInsight = {
    domain,
    country,
    domainRating: dr,
    organicKeywords: Number(m.org_keywords ?? 0),
    ahrefsOrganicTraffic: Number(m.org_traffic ?? 0),
    competitors,
    medianCompetitorDr: median(competitors.map(c => c.domainRating)),
    medianCompetitorKeywords: median(competitors.map(c => c.keywords)),
    invisible: Number(m.org_keywords ?? 0) === 0,
  }

  cache.set(cacheKey, { at: Date.now(), value: insight })
  if (cache.size > 2000) cache.clear()
  return insight
}

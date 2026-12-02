// The audit engine. Pure functions, no React, so the API route can recompute
// a report from the raw inputs rather than trusting numbers posted by a
// browser. Same inputs always produce the same report: a founder who runs
// this twice and gets two answers stops believing the first one.

import {
  SECTORS, sector, SOURCES, CHECKOUT_COMPLETION, MARGIN_BANDS,
  EMAIL_SHARE_TARGETS, EMAIL_SHARE_COHORT, OPERATING_BUFFER,
  type SourceKey,
} from './benchmarks'
import type { SeoInsight } from './seo'

export { SECTORS }

export type Currency = 'GBP' | 'USD' | 'EUR'
export const CURRENCY_SYMBOL: Record<Currency, string> = { GBP: '£', USD: '$', EUR: '€' }

export interface Channels {
  paid: number
  organicSearch: number
  social: number
  email: number
  direct: number
  /** GA4's AI Assistant channel: arrivals from ChatGPT, Perplexity and the
   *  like. Counted inside organicSearch as well, because SEO and AEO are one
   *  element here, but kept separately so the AEO verdict has real evidence
   *  rather than an admission that it cannot see anything. */
  aiAssistant?: number
}

export interface Swot { s: string; w: string; o: string; t: string }

export interface AuditInput {
  sectorId: string
  currency: Currency
  sessions: number
  addToCartRate: number
  /** Share of sessions that reach the checkout. Optional: plenty of founders
   *  cannot find it, and a guessed number is worse than a skipped stage. */
  checkoutRate?: number
  conversionRate: number
  aov: number
  cogsPct: number
  shippingPerOrder: number
  feesPct: number
  returnsPct: number
  adSpend: number
  fixedCosts: number
  channels?: Channels
  emailRevenueShare?: number
  swot?: Swot
}

export type Verdict = 'strong' | 'onPar' | 'below' | 'wellBelow' | 'unknown'

export interface MetricRow {
  label: string
  value: number
  benchmark?: number
  unit: '%' | 'money' | 'x' | 'count'
  verdict: Verdict
  /** What the benchmark actually is, for the verdict pill and the figure line.
   *  Not every row is measured against a sector median: some are measured
   *  against the brand's own break even or its own cost per order. */
  benchmarkLabel?: string
  /** Extra monthly contribution from closing this one gap to the benchmark. */
  opportunity?: number
  note: string
  source?: SourceKey
}

export interface Economics {
  orders: number
  revenue: number
  cogsPerOrder: number
  shippingPerOrder: number
  feesPerOrder: number
  returnsCostPerOrder: number
  preMarketingContribution: number
  preMarketingMarginPct: number
  cpa: number
  contributionPerOrder: number
  contributionMarginPct: number
  monthlyContribution: number
  operatingProfit: number
  breakEvenRoas: number
  actualMer: number
  maxCpa: number
  targetCpa: number
  breakEvenOrders: number
  marginBand: (typeof MARGIN_BANDS)[number]
}

export interface Priority {
  rank: number
  element: 'Website and CRO' | 'SEO and AEO' | 'Organic social' | 'Paid ads' | 'Email and SMS'
  headline: string
  evidence: string
  action: string
  /** Monthly contribution on the table, where the inputs can support a figure. */
  value?: number
  confidence: 'high' | 'medium' | 'needsData'
}

export interface Report {
  sectorLabel: string
  /** Null whenever Ahrefs could not be reached, had no key, or the domain was
   *  not usable. The report then says so rather than guessing. */
  seo: SeoInsight | null
  seoRows: MetricRow[]
  seoImplications: string[]
  currency: Currency
  score: number
  grade: string
  verdictLine: string
  economics: Economics
  funnel: MetricRow[]
  margin: MetricRow[]
  channels: MetricRow[]
  marginImplications: string[]
  swotSynthesis: string[]
  priorities: Priority[]
  limits: string[]
  sourcesUsed: SourceKey[]
  assumptions: string[]
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const safeDiv = (a: number, b: number) => (b === 0 || !Number.isFinite(b) ? 0 : a / b)

/** Higher is better unless `lowerIsBetter`. */
function judge(actual: number, benchmark: number, lowerIsBetter = false): Verdict {
  if (!Number.isFinite(actual) || !Number.isFinite(benchmark) || benchmark === 0) return 'unknown'
  const ratio = lowerIsBetter ? safeDiv(benchmark, actual) : safeDiv(actual, benchmark)
  if (ratio >= 1.1) return 'strong'
  if (ratio >= 0.9) return 'onPar'
  if (ratio >= 0.7) return 'below'
  return 'wellBelow'
}

export function computeEconomics(input: AuditInput): Economics {
  const { aov, cogsPct, shippingPerOrder, feesPct, returnsPct, adSpend, fixedCosts } = input
  const r = clamp(returnsPct, 0, 95) / 100
  const orders = input.sessions * (input.conversionRate / 100)
  const revenue = orders * aov

  // Returns model, stated in the report so nobody has to guess it: returned
  // goods come back resellable so the cost of goods is recovered, both legs of
  // the shipping are paid, and the payment fee is not refunded.
  const retainedRevenue = aov * (1 - r)
  const cogsPerOrder = aov * (cogsPct / 100) * (1 - r)
  const shipping = shippingPerOrder * (1 + r)
  const feesPerOrder = aov * (feesPct / 100)
  const returnsCostPerOrder = aov * r + shippingPerOrder * r

  const preMarketingContribution = retainedRevenue - cogsPerOrder - shipping - feesPerOrder
  const preMarketingMarginPct = safeDiv(preMarketingContribution, aov) * 100

  const cpa = safeDiv(adSpend, orders)
  const contributionPerOrder = preMarketingContribution - cpa
  const contributionMarginPct = safeDiv(contributionPerOrder, aov) * 100
  const monthlyContribution = contributionPerOrder * orders
  const operatingProfit = monthlyContribution - fixedCosts

  const breakEvenRoas = preMarketingContribution > 0 ? safeDiv(aov, preMarketingContribution) : Infinity
  const actualMer = safeDiv(revenue, adSpend)
  const maxCpa = preMarketingContribution
  const targetCpa = preMarketingContribution / OPERATING_BUFFER.low
  const breakEvenOrders = contributionPerOrder > 0 ? safeDiv(fixedCosts, contributionPerOrder) : Infinity

  const marginBand = MARGIN_BANDS.find(b => contributionMarginPct >= b.min) ?? MARGIN_BANDS[MARGIN_BANDS.length - 1]

  return {
    orders, revenue, cogsPerOrder, shippingPerOrder: shipping, feesPerOrder, returnsCostPerOrder,
    preMarketingContribution, preMarketingMarginPct, cpa, contributionPerOrder, contributionMarginPct,
    monthlyContribution, operatingProfit, breakEvenRoas, actualMer, maxCpa, targetCpa, breakEvenOrders,
    marginBand,
  }
}

function funnelRows(input: AuditInput, econ: Economics): MetricRow[] {
  const sec = sector(input.sectorId)
  const rows: MetricRow[] = []
  const unitValue = econ.preMarketingContribution // extra orders from CRO need no extra ad spend

  // 1. Sessions to add to cart
  const atcVerdict = judge(input.addToCartRate, sec.addToCart)
  const atcOpportunity = input.addToCartRate < sec.addToCart
    ? (input.sessions * (sec.addToCart / 100) * (input.conversionRate / input.addToCartRate) - econ.orders) * unitValue
    : undefined
  rows.push({
    label: 'Sessions that add to cart',
    value: input.addToCartRate,
    benchmark: sec.addToCart,
    unit: '%',
    verdict: atcVerdict,
    opportunity: atcOpportunity && atcOpportunity > 0 ? atcOpportunity : undefined,
    source: sec.funnelSource,
    note: atcVerdict === 'strong' || atcVerdict === 'onPar'
      ? 'People who land are finding something they want. The problem, if there is one, is further down.'
      : 'This is a product page and offer problem, not a checkout problem. Price clarity, imagery, reviews and delivery promise all live here.',
  })

  // 2. Carts that never become orders, derived from their own two rates
  const abandonment = (1 - safeDiv(input.conversionRate, input.addToCartRate)) * 100
  if (sec.cartAbandonment !== undefined && Number.isFinite(abandonment)) {
    const abVerdict = judge(abandonment, sec.cartAbandonment, true)
    const atBench = input.sessions * (input.addToCartRate / 100) * (1 - sec.cartAbandonment / 100)
    const abOpportunity = abandonment > sec.cartAbandonment ? (atBench - econ.orders) * unitValue : undefined
    rows.push({
      label: 'Carts abandoned before an order',
      value: abandonment,
      benchmark: sec.cartAbandonment,
      unit: '%',
      verdict: abVerdict,
      opportunity: abOpportunity && abOpportunity > 0 ? abOpportunity : undefined,
      source: sec.funnelSource,
      note: 'Worked out from your own add to cart and conversion rates, so it needs no separate figure from you. Shipping cost shown late, forced account creation and payment options are the usual three causes.',
    })
  }

  // 3. Checkout completion, only when they had the number
  if (input.checkoutRate && input.checkoutRate > 0) {
    const completion = safeDiv(input.conversionRate, input.checkoutRate) * 100
    const cVerdict = judge(completion, CHECKOUT_COMPLETION.mid)
    const atBench = input.sessions * (input.checkoutRate / 100) * (CHECKOUT_COMPLETION.mid / 100)
    const cOpportunity = completion < CHECKOUT_COMPLETION.mid ? (atBench - econ.orders) * unitValue : undefined
    rows.push({
      label: 'Checkouts that complete',
      value: completion,
      benchmark: CHECKOUT_COMPLETION.mid,
      unit: '%',
      verdict: cVerdict,
      opportunity: cOpportunity && cOpportunity > 0 ? cOpportunity : undefined,
      source: CHECKOUT_COMPLETION.source,
      note: 'The most expensive stage to lose anyone at, because they had their card out. This is the one to fix first when it is red.',
    })
  }

  // 4. Overall conversion
  const cvrVerdict = judge(input.conversionRate, sec.conversion)
  const cvrOpportunity = input.conversionRate < sec.conversion
    ? (input.sessions * (sec.conversion / 100) - econ.orders) * unitValue
    : undefined
  rows.push({
    label: 'Sessions that end in an order',
    value: input.conversionRate,
    benchmark: sec.conversion,
    unit: '%',
    verdict: cvrVerdict,
    opportunity: cvrOpportunity && cvrOpportunity > 0 ? cvrOpportunity : undefined,
    source: sec.funnelSource,
    note: 'The headline number. Worth reading last, because the three rows above tell you which part of it to go and fix.',
  })

  return rows
}

function marginRows(input: AuditInput, econ: Economics): MetricRow[] {
  const sec = sector(input.sectorId)
  const rows: MetricRow[] = [
    {
      label: 'Contribution margin per order',
      value: econ.contributionPerOrder,
      unit: 'money',
      benchmarkLabel: 'a healthy margin',
      verdict: econ.contributionMarginPct >= 35 ? 'strong' : econ.contributionMarginPct >= 25 ? 'onPar' : econ.contributionMarginPct >= 15 ? 'below' : 'wellBelow',
      note: `What is left of an order once goods, shipping, fees, returns and the cost of acquiring it are paid. ${econ.marginBand.line}`,
    },
    {
      label: 'Contribution margin',
      value: econ.contributionMarginPct,
      benchmark: 35,
      unit: '%',
      benchmarkLabel: 'a healthy margin',
      verdict: judge(econ.contributionMarginPct, 35),
      note: 'Above 35% is healthy, the mid twenties is workable, below 15% and the business cannot fund its own growth.',
    },
    {
      label: 'Break even ROAS',
      value: econ.breakEvenRoas,
      unit: 'x',
      verdict: 'unknown',
      note: 'One divided by your margin before marketing. Below this number, every order loses money. This is the single most useful figure in the report and almost nobody knows theirs.',
    },
    {
      label: 'Your blended return on ad spend',
      value: econ.actualMer,
      benchmark: input.adSpend > 0 ? econ.breakEvenRoas : undefined,
      unit: 'x',
      benchmarkLabel: 'your break even',
      verdict: input.adSpend <= 0 ? 'unknown'
        : econ.actualMer >= econ.breakEvenRoas * OPERATING_BUFFER.low ? 'strong'
        : econ.actualMer >= econ.breakEvenRoas ? 'onPar' : 'wellBelow',
      note: input.adSpend <= 0
        ? 'You are spending nothing on ads, so there is no return to measure. Worth knowing anyway: the break even figure above is what a pound of ad spend would have to clear from the day you start.'
        : 'Total revenue divided by total ad spend. It needs to clear break even by roughly 1.3 to 1.5 times to cover the overheads as well, which is a rule of thumb rather than a published standard.',
    },
    {
      label: 'Most you can pay for an order',
      value: econ.maxCpa,
      benchmark: input.adSpend > 0 ? econ.cpa : undefined,
      unit: 'money',
      benchmarkLabel: 'your cost per order',
      verdict: input.adSpend <= 0 ? 'unknown'
        : econ.cpa <= econ.targetCpa ? 'strong' : econ.cpa <= econ.maxCpa ? 'onPar' : 'wellBelow',
      note: input.adSpend <= 0
        ? 'With no ad spend running, this is the budget an order can carry the moment you turn something on.'
        : `You are paying ${CURRENCY_SYMBOL[input.currency]}${Math.round(econ.cpa)} to get one. Anything above the figure on the left is bought at a loss before a single overhead is paid.`,
    },
  ]

  if (sec.aovUsd) {
    rows.push({
      label: 'Average order value',
      value: input.aov,
      benchmark: sec.aovUsd,
      unit: 'money',
      verdict: input.currency === 'USD' ? judge(input.aov, sec.aovUsd) : 'unknown',
      source: sec.aovSource,
      note: input.currency === 'USD'
        ? 'Order value is the cheapest lever in the report, because lifting it costs nothing in traffic.'
        : `The benchmark is published in US dollars and you are reporting in ${input.currency}, so this one is shown for context rather than graded. Convert before reading across. Order value is still the cheapest lever in the report, because lifting it costs nothing in traffic.`,
    })
  }

  return rows
}

function marginImplications(input: AuditInput, econ: Economics): string[] {
  const cm = econ.contributionMarginPct
  const sym = CURRENCY_SYMBOL[input.currency]
  const out: string[] = []

  if (cm < 15) {
    out.push(`At ${cm.toFixed(1)}% contribution margin you cannot buy your way to growth. Every new order funded by ads makes the monthly loss larger, not smaller, which is why spending more usually feels like it is working right up to the point the bank balance says otherwise.`)
    out.push(`A business at this margin has exactly three moves, in this order: put the price up, take cost out of the order, or convert more of the traffic you already pay for. All three raise the margin on the orders you are already getting, and none of them needs another pound of ad spend.`)
    out.push('Discounting is off the table. A 10% off code at this margin hands away most of what is left of the order, and it trains the audience to wait for the next one.')
  } else if (cm < 25) {
    out.push(`At ${cm.toFixed(1)}% the business works, but it will not absorb a mistake. A bad creative test, a supplier price rise or a quiet month and the month goes negative, because there is no cushion between contribution and the fixed costs.`)
    out.push(`Your break even return on ad spend is ${econ.breakEvenRoas.toFixed(2)}x. That is the real number to steer the ad accounts on, and it means a campaign at 2x is losing money even though most dashboards would call it a success.`)
    out.push('Conversion work is worth more than ad work at this margin, because a better converting site lifts every order you have already paid for rather than buying new ones at the same thin margin.')
  } else if (cm < 35) {
    out.push(`At ${cm.toFixed(1)}% you have a working engine and a little room to push. The constraint is not margin any more, it is how much traffic you can buy before the cost per order climbs past ${sym}${Math.round(econ.targetCpa)}.`)
    out.push(`Break even sits at ${econ.breakEvenRoas.toFixed(2)}x. Spend against that number rather than a ROAS target borrowed from a case study, because a competitor at a different margin has a completely different break even to yours.`)
    out.push('This is the margin band where retention starts paying for acquisition. A second order from the same customer carries no acquisition cost at all, so it lands almost entirely in contribution.')
  } else {
    out.push(`At ${cm.toFixed(1)}% you can out pay almost everyone in the category for a customer and still make money. That is a genuine strategic weapon, and most brands in your position under use it by holding ROAS targets that are far too conservative.`)
    out.push(`Break even is ${econ.breakEvenRoas.toFixed(2)}x, so you can afford to pay up to ${sym}${Math.round(econ.maxCpa)} for an order before losing money. The question stops being whether the ads are efficient and becomes whether there is enough demand to spend into.`)
    out.push('At this margin your ceiling is traffic volume, not traffic efficiency. That moves the priority to demand creation: search, social and anything that puts the brand in front of people who are not looking for you yet.')
  }

  if (econ.operatingProfit < 0 && Number.isFinite(econ.breakEvenOrders)) {
    out.push(`Fixed costs of ${sym}${Math.round(input.fixedCosts).toLocaleString()} a month need ${Math.ceil(econ.breakEvenOrders).toLocaleString()} orders to cover them at your current margin. You are doing ${Math.round(econ.orders).toLocaleString()}, which is why the month ends ${sym}${Math.abs(Math.round(econ.operatingProfit)).toLocaleString()} short.`)
  }

  return out
}

function channelRows(input: AuditInput, econ: Economics): MetricRow[] {
  if (!input.channels) return []
  const c = input.channels
  const rows: MetricRow[] = []

  // No reliable published benchmark exists for channel share: the sources
  // disagree between 19% and 33% for paid search alone, and one widely cited
  // table is 2020 data. So these rows read structure and risk, not a league
  // table against an invented average.
  rows.push({
    label: 'Traffic you are renting',
    value: c.paid,
    unit: '%',
    benchmarkLabel: 'a resilient mix',
    verdict: c.paid >= 70 ? 'wellBelow' : c.paid >= 50 ? 'below' : c.paid >= 25 ? 'onPar' : 'strong',
    note: c.paid >= 50
      ? `More than half your traffic stops the day the cards stop. At a ${econ.breakEvenRoas.toFixed(2)}x break even, that makes your whole business a bet on the ad auction staying as cheap as it is today.`
      : 'A healthy share of your traffic arrives without a media bill attached, which is what gives you the room to be patient in the ad accounts.',
  })

  rows.push({
    label: 'Organic search',
    value: c.organicSearch,
    unit: '%',
    benchmarkLabel: 'where it should sit',
    verdict: c.organicSearch >= 30 ? 'strong' : c.organicSearch >= 15 ? 'onPar' : 'below',
    note: c.organicSearch < 15
      ? 'Under indexed. Organic search is the one channel whose cost per visit falls over time, and yours is currently carrying almost none of the load.'
      : 'Organic is doing real work here, which is an asset that compounds rather than resets each month.',
  })

  // The one part of AEO that can be measured from a form. No published
  // benchmark exists yet, so this reports the number and what it implies
  // rather than grading it against an invented average.
  if (c.aiAssistant !== undefined) {
    rows.push({
      label: 'Arrivals from AI assistants',
      value: c.aiAssistant,
      unit: '%',
      verdict: 'unknown',
      note: c.aiAssistant >= 2
        ? `People are already arriving having asked an AI about your category, and they convert like a recommendation rather than an ad. There is no published benchmark to grade this against yet, which is itself the point: the brands measuring it now are the ones who will own it before the rest of the category notices.`
        : 'Barely registering yet. That is the current normal, and it is exactly why the ground is still open: almost nobody in your category is writing for the questions an AI gets asked about products like yours.',
    })
  }

  if (input.emailRevenueShare !== undefined) {
    const band = EMAIL_SHARE_TARGETS.find(b => econ.revenue <= b.maxMonthlyRevenue) ?? EMAIL_SHARE_TARGETS[EMAIL_SHARE_TARGETS.length - 1]
    const gap = band.low - input.emailRevenueShare
    rows.push({
      label: 'Email and SMS share of revenue',
      value: input.emailRevenueShare,
      benchmark: band.low,
      unit: '%',
      benchmarkLabel: 'brands your size',
      verdict: judge(input.emailRevenueShare, band.low),
      opportunity: gap > 0 ? econ.revenue * (gap / 100) * (econ.preMarketingMarginPct / 100) : undefined,
      source: 'klaviyo',
      note: `Brands at your revenue are typically between ${band.low}% and ${band.high}%, against a reported cohort average of ${EMAIL_SHARE_COHORT}%. Revenue through a list you already own carries no acquisition cost, so it converts almost entirely into contribution.`,
    })
  }

  return rows
}

/** Organic sessions a month, from their own analytics rather than an estimate. */
function organicSessions(input: AuditInput): number {
  if (!input.channels) return 0
  return input.sessions * (input.channels.organicSearch / 100)
}

function seoRows(seo: SeoInsight | null): MetricRow[] {
  if (!seo) return []
  return [
    {
      label: 'Domain Rating',
      value: seo.domainRating,
      benchmark: seo.medianCompetitorDr || undefined,
      unit: 'count',
      benchmarkLabel: 'the sites you compete with',
      verdict: judge(seo.domainRating, seo.medianCompetitorDr),
      note: 'Ahrefs’ measure of how much authority your backlinks carry, on a log scale from 0 to 100. Getting from 20 to 30 is far easier than 60 to 70. This is the number that decides what you are allowed to rank for.',
    },
    {
      label: 'Keywords you rank for',
      value: seo.organicKeywords,
      benchmark: seo.medianCompetitorKeywords || undefined,
      unit: 'count',
      benchmarkLabel: 'the sites you compete with',
      verdict: judge(seo.organicKeywords, seo.medianCompetitorKeywords),
      note: seo.invisible
        ? 'Ahrefs can find no keywords for you at all. For a small or newer site that is common, and it is a finding rather than a fault: nothing you publish is currently earning a position worth measuring.'
        : 'Every one of these is a page already earning its place. The gap against the median competitor is the size of the ground still uncovered.',
    },
  ]
}

function seoImplications(input: AuditInput, econ: Economics, seo: SeoInsight | null): string[] {
  if (!seo) return []
  const sym = CURRENCY_SYMBOL[input.currency]
  const out: string[] = []
  const peers = seo.competitors.length

  if (peers) {
    out.push(`We looked at the ${peers} sites competing for the same keywords as ${seo.domain}. Their median Domain Rating is ${seo.medianCompetitorDr.toFixed(0)} against your ${seo.domainRating.toFixed(1)}, and the median one ranks for ${Math.round(seo.medianCompetitorKeywords).toLocaleString()} keywords against your ${seo.organicKeywords.toLocaleString()}. Median rather than average on purpose: a competitor set almost always contains one national retailer, and an average against them tells you nothing.`)
  }

  if (seo.domainRating < seo.medianCompetitorDr * 0.6) {
    out.push('Authority is your constraint, not content. Publishing more pages while the gap in Domain Rating stays this wide mostly produces pages nobody finds. Links and digital PR come before volume.')
  } else if (seo.domainRating >= seo.medianCompetitorDr) {
    out.push('You have the authority to rank and are not using it. When Domain Rating is at or above the people you compete with but the keyword count is not, the bottleneck is coverage: there are not enough pages answering the things buyers search for.')
  }

  // The money comes from their own analytics, never from a modelled estimate.
  const organic = organicSessions(input)

  // Ahrefs seeing nothing while their analytics records real organic sessions
  // looks like a contradiction, so it gets explained rather than left to
  // undermine the rest. It is also the most useful thing in this section: that
  // traffic is almost certainly people searching the brand name, which means
  // none of the category's demand is being captured.
  if (seo.invisible && organic > 0) {
    out.push(`Worth reconciling two numbers that look like they disagree. Your analytics records ${Math.round(organic).toLocaleString()} organic sessions a month, and Ahrefs can see no keywords at all. Both are right. Ahrefs indexes positions for category terms, so what it cannot see is almost always brand search: people who already knew your name and typed it in. That is the finding. You are capturing demand you already created and almost none of the demand that exists in the category.`)
  }
  if (organic > 0) {
    const perSession = (input.conversionRate / 100) * econ.preMarketingContribution
    const today = organic * perSession
    out.push(`On your own numbers, organic is bringing ${Math.round(organic).toLocaleString()} sessions a month, and at your conversion rate and margin that is worth about ${sym}${Math.round(today).toLocaleString()} a month in contribution. Every further ${sym}${Math.round(today / 10).toLocaleString()} of it is a 10% improvement in organic, and unlike ads it does not stop when you stop paying.`)
  } else {
    out.push('You did not give a channel split, so we cannot put a figure on what organic is worth to you today. Add it and the next run will.')
  }

  return out
}

function swotSynthesis(input: AuditInput, econ: Economics, funnel: MetricRow[]): string[] {
  if (!input.swot) return []
  const out: string[] = []
  const worst = [...funnel].filter(r => r.opportunity).sort((a, b) => (b.opportunity ?? 0) - (a.opportunity ?? 0))[0]
  const sym = CURRENCY_SYMBOL[input.currency]
  const s = input.swot

  if (s.w && worst) {
    out.push(`You named "${s.w.trim()}" as the weakness. The numbers agree with you about where it is costing the most: ${worst.label.toLowerCase()} is the single largest gap against your sector, and closing it is worth about ${sym}${Math.round(worst.opportunity ?? 0).toLocaleString()} a month in contribution.`)
  }
  if (s.s) {
    out.push(`The strength you named, "${s.s.trim()}", is only worth something if the traffic sees it before it decides. Most brands bury their strongest proof below the fold or on an about page. At a ${econ.contributionMarginPct.toFixed(1)}% margin, moving it to the top of the product page is the cheapest test available to you.`)
  }
  if (s.o) {
    out.push(`On the opportunity you named, "${s.o.trim()}": score it against your break even of ${econ.breakEvenRoas.toFixed(2)}x before committing to it. An opportunity that cannot clear that number is a hobby, however exciting it looks in a planning meeting.`)
  }
  if (s.t) {
    out.push(`The threat you named, "${s.t.trim()}", matters most through your cost per order. Your margin can absorb a cost per order up to ${sym}${Math.round(econ.maxCpa)}, so the practical question is how much of that headroom the threat eats, and how quickly.`)
  }
  return out
}

function priorities(input: AuditInput, econ: Economics, funnel: MetricRow[], channels: MetricRow[], seo: SeoInsight | null): Priority[] {
  const sym = CURRENCY_SYMBOL[input.currency]
  const raw: (Omit<Priority, 'rank'> & { score: number })[] = []

  // Website and CRO, sized from the largest funnel gap
  const funnelGaps = funnel.filter(r => r.opportunity && r.opportunity > 0).sort((a, b) => (b.opportunity ?? 0) - (a.opportunity ?? 0))
  const croValue = funnelGaps.reduce((acc, r) => Math.max(acc, r.opportunity ?? 0), 0)
  if (funnelGaps.length) {
    raw.push({
      element: 'Website and CRO',
      headline: `Fix ${funnelGaps[0].label.toLowerCase()} before anything else`,
      evidence: `You are at ${funnelGaps[0].value.toFixed(1)}% against a sector benchmark of ${funnelGaps[0].benchmark?.toFixed(1)}%. Those orders are already paid for: the traffic is arriving and leaving without buying.`,
      action: funnelGaps[0].label.includes('checkout') || funnelGaps[0].label.includes('Carts')
        ? 'Put the delivery cost and timeline on the product page, allow guest checkout, add the payment methods your audience expects, and cut every field the order does not need.'
        : 'Rebuild the product page around the objection, not the product: price clarity, real imagery, reviews in view, delivery promise above the fold.',
      value: croValue,
      confidence: 'high',
      score: 100 + croValue / Math.max(econ.revenue, 1) * 500,
    })
  }

  // Paid ads, judged against break even rather than a borrowed ROAS target
  const overspending = econ.cpa > econ.maxCpa
  raw.push({
    element: 'Paid ads',
    headline: overspending
      ? 'Stop buying orders at a loss'
      : econ.actualMer >= econ.breakEvenRoas * OPERATING_BUFFER.low
        ? 'There is room to spend more than you are'
        : 'Hold spend flat until the margin moves',
    evidence: overspending
      ? `Your cost per order is ${sym}${Math.round(econ.cpa)} and the most an order can carry is ${sym}${Math.round(econ.maxCpa)}. Every additional order at this cost widens the loss.`
      : `You are returning ${econ.actualMer.toFixed(2)}x against a break even of ${econ.breakEvenRoas.toFixed(2)}x, so you have ${sym}${Math.round(econ.maxCpa - econ.cpa)} of headroom per order before an order stops paying for itself.`,
    action: overspending
      ? 'Cut the campaigns above break even cost per order this week, then rebuild around the products with the highest contribution rather than the highest revenue.'
      : econ.operatingProfit <= 0 && Number.isFinite(econ.breakEvenOrders)
        ? `Volume is what closes the gap here. You need ${Math.ceil(econ.breakEvenOrders).toLocaleString()} orders a month to cover the fixed costs and you are doing ${Math.round(econ.orders).toLocaleString()}, and the headroom per order means those extra orders can be bought rather than waited for.`
        : 'Scale against break even cost per order, not a ROAS target, and let the ceiling be set by the point cost per order reaches it.',
    confidence: 'high',
    score: overspending ? 120 : econ.actualMer >= econ.breakEvenRoas * OPERATING_BUFFER.low ? (econ.operatingProfit <= 0 ? 85 : 70) : 55,
  })

  // Email and SMS
  const emailRow = channels.find(r => r.label.startsWith('Email'))
  if (emailRow?.opportunity) {
    raw.push({
      element: 'Email and SMS',
      headline: 'The fastest money in this report',
      evidence: `Email and SMS are ${emailRow.value.toFixed(0)}% of your revenue against ${emailRow.benchmark?.toFixed(0)}% for brands your size. The list is already yours, so the gap is unsent revenue rather than unbought traffic.`,
      action: 'Build the five flows that do the work before touching campaigns: welcome, browse abandon, cart abandon, post purchase and winback. Reported Klaviyo data has flows producing about 41% of email revenue from about 5% of sends.',
      value: emailRow.opportunity,
      confidence: 'high',
      score: 90 + emailRow.opportunity / Math.max(econ.revenue, 1) * 500,
    })
  } else if (input.emailRevenueShare === undefined) {
    raw.push({
      element: 'Email and SMS',
      headline: 'Measure it before you judge it',
      evidence: 'You did not have the email share of revenue to hand, which is usually a sign nobody owns the channel.',
      action: 'Pull the last 90 days of attributed email and SMS revenue as a share of store revenue. If it is under 15%, the flows are the first fix.',
      confidence: 'needsData',
      score: 45,
    })
  }

  // SEO and AEO. Still honest about what a form cannot support, but the AI
  // assistant figure is real evidence when it is given, so the verdict stops
  // being a shrug.
  const organic = input.channels?.organicSearch
  const ai = input.channels?.aiAssistant
  const organicEvidence = organic !== undefined
    ? `Organic search is ${organic.toFixed(0)}% of your sessions. ${organic < 15 ? 'In most categories that is well under where it should sit, and it is the only channel whose cost per visit falls as it grows.' : 'That is a real asset, and the question becomes whether it is growing or coasting.'}`
    : 'You skipped the channel split, so nothing here can tell us whether organic is under indexed or already working.'
  const aiEvidence = ai !== undefined
    ? ` ${ai.toFixed(1)}% of your traffic now arrives from an AI assistant. ${ai >= 2 ? 'That is already a channel rather than a rounding error, and it is growing from a base of nothing.' : 'Small, but it is the number to watch: it was zero for everyone not long ago.'}`
    : ''
  const drGap = seo && seo.medianCompetitorDr > 0 ? seo.medianCompetitorDr - seo.domainRating : 0
  const authorityBound = Boolean(seo && seo.medianCompetitorDr > 0 && seo.domainRating < seo.medianCompetitorDr * 0.6)
  const seoEvidence = seo
    ? ` Your Domain Rating is ${seo.domainRating.toFixed(1)} against a median of ${seo.medianCompetitorDr.toFixed(0)} across the sites competing for your keywords, and you rank for ${seo.organicKeywords.toLocaleString()} against their ${Math.round(seo.medianCompetitorKeywords).toLocaleString()}.`
    : ''
  raw.push({
    element: 'SEO and AEO',
    headline: authorityBound
      ? 'Authority is the ceiling. Earn links before publishing more'
      : seo && seo.domainRating >= seo.medianCompetitorDr && seo.organicKeywords < seo.medianCompetitorKeywords
        ? 'You can rank and are not. Cover the ground'
        : organic !== undefined && organic < 15
          ? 'Your cheapest channel is carrying almost nothing'
          : ai !== undefined && ai >= 2
            ? 'You are already being recommended by AI. Build on it'
            : 'Worth a proper look, but not from these numbers',
    evidence: organicEvidence + aiEvidence + seoEvidence,
    action: authorityBound
      ? `Close the ${drGap.toFixed(0)} point Domain Rating gap before scaling content: digital PR, supplier and stockist links, and anything that earns a mention rather than a placement. Publishing volume into a gap this size mostly produces pages nobody finds.`
      : seo
        ? 'Build pages for the questions buyers actually ask, including the ones they now ask an assistant rather than type into a search box, and make sure those pages are crawlable and quotable.'
        : ai !== undefined
          ? 'Write the answers to the questions buyers ask an assistant about your category, not the keywords they used to type. Then make sure the pages carrying those answers are crawlable and quotable.'
          : 'A real verdict needs your rankings, the search volume in your category and who currently gets cited in AI answers for your buying questions. None of that can be typed into a form, and anyone who grades your SEO without it is guessing.',
    confidence: seo ? 'high' : ai !== undefined ? 'medium' : 'needsData',
    score: authorityBound ? 88 : seo ? 78 : organic !== undefined && organic < 15 ? 75 : ai !== undefined && ai >= 2 ? 65 : 40,
  })

  // Organic social
  const social = input.channels?.social
  raw.push({
    element: 'Organic social',
    headline: econ.contributionMarginPct >= 35 ? 'Use the margin to create demand' : 'Lowest priority this quarter',
    evidence: social !== undefined
      ? `Social is ${social.toFixed(0)}% of your sessions. ${econ.contributionMarginPct >= 35 ? 'With your margin, creating demand rather than harvesting it is a reasonable use of time.' : 'At your margin, the work needed here pays back too slowly to come before the funnel and the flows.'}`
      : econ.contributionMarginPct >= 35
        ? 'Your margin can fund demand creation, which is what organic social is actually for.'
        : 'At your margin this pays back too slowly to come first.',
    action: econ.contributionMarginPct >= 35
      ? 'Treat it as a creative testing ground that feeds the ad account, so nothing produced is used only once.'
      : 'Keep it ticking with repurposed ad creative and revisit once contribution margin clears 30%.',
    confidence: 'medium',
    score: econ.contributionMarginPct >= 35 ? 50 : 25,
  })

  return raw
    .sort((a, b) => b.score - a.score)
    .map(({ score: _score, ...p }, i) => ({ ...p, rank: i + 1 }))
}

function scoreAndGrade(econ: Economics, funnel: MetricRow[]): { score: number; grade: string; verdictLine: string } {
  const weight: Record<Verdict, number> = { strong: 100, onPar: 75, below: 45, wellBelow: 20, unknown: 60 }
  const funnelScore = funnel.length ? funnel.reduce((a, r) => a + weight[r.verdict], 0) / funnel.length : 60
  const marginScore = clamp((econ.contributionMarginPct / 40) * 100, 0, 100)
  const profitScore = econ.operatingProfit > 0 ? 100 : econ.monthlyContribution > 0 ? 55 : 15
  const score = Math.round(funnelScore * 0.35 + marginScore * 0.4 + profitScore * 0.25)

  const grade = score >= 80 ? 'Strong' : score >= 65 ? 'Solid' : score >= 50 ? 'Mixed' : score >= 35 ? 'Fragile' : 'At risk'
  const verdictLine =
    econ.contributionPerOrder <= 0
      ? 'Every order loses money before a single overhead is paid. Nothing else in this report matters until that is fixed.'
      : econ.operatingProfit <= 0
        ? 'The orders are profitable but there are not enough of them to carry the overheads yet.'
        : econ.contributionMarginPct >= 35 && funnelScore < 60
          ? 'Good economics, leaky site. You are paying full price for traffic the site then loses.'
          : funnelScore >= 75 && econ.contributionMarginPct < 25
            ? 'The site converts well, the order does not earn enough. Price and cost per order are the constraint, not conversion.'
            : 'A working business with one clear constraint rather than several. The ranked list below starts with it.'

  return { score, grade, verdictLine }
}

export function buildReport(input: AuditInput, seo: SeoInsight | null = null): Report {
  const econ = computeEconomics(input)
  const funnel = funnelRows(input, econ)
  const margin = marginRows(input, econ)
  const channels = channelRows(input, econ)
  const seoMetrics = seoRows(seo)
  const { score, grade, verdictLine } = scoreAndGrade(econ, funnel)

  const sourcesUsed = Array.from(new Set(
    [...funnel, ...margin, ...channels].map(r => r.source).filter((s): s is SourceKey => Boolean(s)),
  ))

  return {
    sectorLabel: sector(input.sectorId).label,
    currency: input.currency,
    score,
    grade,
    verdictLine,
    economics: econ,
    funnel,
    margin,
    channels,
    marginImplications: marginImplications(input, econ),
    swotSynthesis: swotSynthesis(input, econ, funnel),
    seo,
    seoRows: seoMetrics,
    seoImplications: seoImplications(input, econ, seo),
    priorities: priorities(input, econ, funnel, channels, seo),
    limits: [
      seo
        ? 'The SEO picture here is authority and coverage, not rankings. We can see your Domain Rating, what you rank for and who you compete with, but not which specific keywords are winnable, nor who gets cited in AI answers for your buying questions.'
        : input.channels?.aiAssistant !== undefined
          ? 'SEO and AEO are still only half visible here. We can see how much traffic arrives from search and from AI assistants, but not what you rank for, how big the category is, or who gets cited instead of you.'
          : 'SEO and AEO cannot be graded from these inputs. That needs your rankings, your category search volume and who currently owns the AI answers for your buying questions.',
      'Lifetime value and repeat rate are missing, so every figure here is a first order view. A brand whose customers buy three times a year can pay far more for the first order than this report allows for.',
      'Benchmarks are medians across many stores. Your own last twelve months is a better comparison than any of them, and it is the first thing we pull on a real audit.',
      'Nothing here has seen your site, your ad accounts or your competitors.',
    ],
    sourcesUsed,
    assumptions: [
      'Returned goods are assumed to come back resellable, so the cost of goods is recovered on a return.',
      'Both legs of the shipping are paid on a returned order, and the payment processing fee is not refunded.',
      'Cost per order is your total monthly ad spend divided by total orders, so it includes the orders that would have arrived anyway.',
      'Gains from fixing the funnel are valued at contribution before marketing, because those extra orders need no extra ad spend.',
    ],
  }
}

export { SOURCES, CURRENCY_SYMBOL as SYMBOLS }

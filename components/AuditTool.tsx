'use client'

import { useMemo, useRef, useState } from 'react'
import { HONEYPOT_FIELD, pageAge } from '@/lib/formGuard'
import { SECTORS, buildReport, CURRENCY_SYMBOL, type AuditInput, type Currency, type Report } from '@/lib/audit/engine'
import type { SeoInsight } from '@/lib/audit/seo'
import AuditReport from './AuditReport'
import styles from './AuditTool.module.css'

type Fields = Record<string, string>

const STEPS = ['Your store', 'The funnel', 'The numbers', 'Channels', 'SWOT', 'Your report'] as const

const START: Fields = {
  sectorId: 'fashion', currency: 'GBP', siteUrl: '',
  sessions: '', addToCartRate: '', checkoutRate: '', conversionRate: '', aov: '',
  cogsPct: '', shippingPerOrder: '', feesPct: '3', returnsPct: '', adSpend: '', fixedCosts: '',
  // GA4's own channel names, taking session counts straight off the screen.
  // Asking for percentages meant everyone had to divide first, which is the
  // step people got wrong or gave up on.
  gaPaidSearch: '', gaPaidSocial: '', gaCrossNetwork: '', gaOtherPaid: '',
  gaOrganicSearch: '', gaAiAssistant: '', gaOrganicSocial: '',
  gaEmail: '', gaReferral: '', gaDirect: '', gaUnassigned: '', gaOtherFree: '',
  emailRevenueShare: '',
  swotS: '', swotW: '', swotO: '', swotT: '',
  name: '', company: '', contactEmail: '',
}

const num = (v: string) => {
  const n = parseFloat(String(v).replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? n : NaN
}
const has = (v: string) => v.trim() !== '' && Number.isFinite(num(v))
/** 0 for a blank box, so a skipped channel is simply no sessions. */
const count = (v: string) => (has(v) ? Math.max(0, num(v)) : 0)

/** GA4 channels we collect, grouped the way the step presents them. */
const GA_PAID = ['gaPaidSearch', 'gaPaidSocial', 'gaCrossNetwork', 'gaOtherPaid'] as const
const GA_FREE = ['gaOrganicSearch', 'gaAiAssistant', 'gaOrganicSocial', 'gaEmail', 'gaReferral', 'gaDirect', 'gaUnassigned', 'gaOtherFree'] as const
const GA_KEYS: string[] = [...GA_PAID, ...GA_FREE]

interface FieldDef {
  key: string
  label: string
  hint?: string
  suffix?: '%' | 'money'
  optional?: boolean
  placeholder?: string
}

function Field({ def, value, error, currency, onChange }: {
  def: FieldDef; value: string; error?: string; currency: Currency; onChange: (v: string) => void
}) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>
        {def.label}
        {def.optional && <span className={styles.optional}>optional</span>}
      </span>
      <span className={styles.inputWrap}>
        {def.suffix === 'money' && <span className={styles.affix}>{CURRENCY_SYMBOL[currency]}</span>}
        <input
          className={`${styles.input} ${error ? styles.inputError : ''}`}
          inputMode="decimal"
          value={value}
          placeholder={def.placeholder}
          onChange={e => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
        />
        {def.suffix === '%' && <span className={styles.affixRight}>%</span>}
      </span>
      {def.hint && !error && <span className={styles.hint}>{def.hint}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  )
}

export default function AuditTool() {
  const [step, setStep] = useState(0)
  const [f, setF] = useState<Fields>(START)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  const [sending, setSending] = useState(false)
  const [report, setReport] = useState<Report | null>(null)
  const [submitError, setSubmitError] = useState('')
  /** ZeroBounce's correction for an obvious typo, offered as one click. */
  const [suggestion, setSuggestion] = useState('')
  const openedAt = useRef(typeof performance !== 'undefined' ? pageAge() : 0)
  const topRef = useRef<HTMLDivElement>(null)

  const set = (k: string) => (v: string) => {
    setF(prev => ({ ...prev, [k]: v }))
    setErrors(prev => (prev[k] ? { ...prev, [k]: '' } : prev))
  }
  const currency = f.currency as Currency

  /** Total sessions across the GA4 boxes, for the cross-check against step 2. */
  const gaTotal = useMemo(
    () => GA_KEYS.reduce((a, k) => a + count(f[k]), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    GA_KEYS.map(k => f[k]),
  )

  /** Running total so the form rewards finishing it. */
  const peek = useMemo(() => {
    if (!has(f.sessions) || !has(f.conversionRate) || !has(f.aov)) return null
    const orders = num(f.sessions) * (num(f.conversionRate) / 100)
    return { orders, revenue: orders * num(f.aov) }
  }, [f.sessions, f.conversionRate, f.aov])

  function validate(which: number): boolean {
    const e: Record<string, string> = {}
    if (which === 1) {
      if (!has(f.sessions) || num(f.sessions) < 1) e.sessions = 'We need your monthly sessions to work anything out.'
      if (!has(f.addToCartRate) || num(f.addToCartRate) <= 0) e.addToCartRate = 'Required, as a percentage of sessions.'
      if (!has(f.conversionRate) || num(f.conversionRate) <= 0) e.conversionRate = 'Required, as a percentage of sessions.'
      if (!has(f.aov) || num(f.aov) <= 0) e.aov = 'Required.'
      for (const k of ['addToCartRate', 'checkoutRate', 'conversionRate']) {
        if (has(f[k]) && num(f[k]) > 100) e[k] = 'That is a percentage of sessions, so it cannot be over 100.'
      }
      // A funnel only narrows. Catching this here beats producing a report built on it.
      if (!e.addToCartRate && !e.conversionRate && num(f.conversionRate) > num(f.addToCartRate)) {
        e.conversionRate = 'Your conversion rate is higher than your add to cart rate, which cannot happen: every order passes through a cart. Check both figures are a share of sessions.'
      }
      if (has(f.checkoutRate) && !e.checkoutRate) {
        if (num(f.checkoutRate) > num(f.addToCartRate)) e.checkoutRate = 'More sessions reach checkout than add to cart, which cannot happen. Leave it blank if you are not sure.'
        else if (num(f.conversionRate) > num(f.checkoutRate)) e.checkoutRate = 'Fewer sessions reach checkout than complete an order, which cannot happen. Leave it blank if you are not sure.'
      }
    }
    if (which === 2) {
      if (!has(f.cogsPct)) e.cogsPct = 'Required. An estimate is fine.'
      else if (num(f.cogsPct) >= 100) e.cogsPct = 'At 100% or more you are selling below cost. Check this one.'
      if (!has(f.shippingPerOrder)) e.shippingPerOrder = 'Required. Enter 0 if the customer always pays it.'
      if (!has(f.feesPct)) e.feesPct = 'Required. Around 3% covers most card and platform fees.'
      if (!has(f.returnsPct)) e.returnsPct = 'Required. Enter 0 if you take none.'
      if (!has(f.adSpend)) e.adSpend = 'Required. Enter 0 if you are not running ads.'
      if (!has(f.fixedCosts)) e.fixedCosts = 'Required. Rent, salaries, software, warehousing.'
    }
    if (which === 3) {
      // Counts, so there is no total to police. The only thing that breaks the
      // maths is every box being zero.
      const given = GA_KEYS.filter(k => has(f[k]))
      if (given.length && given.reduce((a, k) => a + num(f[k]), 0) <= 0) {
        e.gaOrganicSearch = 'Those are all zero, so there is nothing to work out. Put your session counts in, or skip the step.'
      }
    }
    if (which === 5) {
      if (!f.name.trim()) e.name = 'Required.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.contactEmail.trim())) e.contactEmail = 'We need a working email to send the report to.'
      if (!consent) e.consent = 'Please tick the box so we know we can email you the report.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  /** GA4 session counts mapped onto the five elements, as percentages.
   *  Cross-network is paid: that is where Performance Max and Demand Gen land.
   *  AI Assistant counts inside organic search, because SEO and AEO are one
   *  element, and is also passed on its own so the AEO verdict has evidence. */
  const toChannels = () => {
    if (!GA_KEYS.some(k => has(f[k]))) return undefined
    const c = Object.fromEntries(GA_KEYS.map(k => [k, count(f[k])])) as Record<string, number>
    const total = GA_KEYS.reduce((a, k) => a + c[k], 0)
    if (total <= 0) return undefined
    const pct = (v: number) => (v / total) * 100
    return {
      paid: pct(c.gaPaidSearch + c.gaPaidSocial + c.gaCrossNetwork + c.gaOtherPaid),
      organicSearch: pct(c.gaOrganicSearch + c.gaAiAssistant),
      social: pct(c.gaOrganicSocial),
      email: pct(c.gaEmail),
      direct: pct(c.gaDirect + c.gaReferral + c.gaUnassigned + c.gaOtherFree),
      aiAssistant: has(f.gaAiAssistant) ? pct(c.gaAiAssistant) : undefined,
    }
  }

  const toInput = (): AuditInput => {
    const anySwot = [f.swotS, f.swotW, f.swotO, f.swotT].some(v => v.trim())
    return {
      sectorId: f.sectorId,
      currency,
      sessions: num(f.sessions),
      addToCartRate: num(f.addToCartRate),
      checkoutRate: has(f.checkoutRate) ? num(f.checkoutRate) : undefined,
      conversionRate: num(f.conversionRate),
      aov: num(f.aov),
      cogsPct: num(f.cogsPct),
      shippingPerOrder: num(f.shippingPerOrder),
      feesPct: num(f.feesPct),
      returnsPct: num(f.returnsPct),
      adSpend: num(f.adSpend),
      fixedCosts: num(f.fixedCosts),
      channels: toChannels(),
      emailRevenueShare: has(f.emailRevenueShare) ? num(f.emailRevenueShare) : undefined,
      swot: anySwot ? { s: f.swotS, w: f.swotW, o: f.swotO, t: f.swotT } : undefined,
    }
  }

  const go = (to: number) => {
    setStep(to)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const next = () => { if (validate(step)) go(step + 1) }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validate(5)) return
    setSending(true)
    setSubmitError('')
    const input = toInput()
    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          name: f.name.trim(),
          company: f.company.trim(),
          email: f.contactEmail.trim(),
          siteUrl: f.siteUrl.trim(),
          [HONEYPOT_FIELD]: f[HONEYPOT_FIELD] ?? '',
          elapsed: pageAge() - openedAt.current,
        }),
      })
      // 422 is the address itself being undeliverable. Hold the report back
      // and say so on the field, because an emailed copy they never receive is
      // worse than being told now.
      if (res.status === 422) {
        const data = await res.json().catch(() => ({} as Record<string, string>))
        setErrors(prev => ({ ...prev, contactEmail: data.error ?? 'We could not deliver to that address.' }))
        setSuggestion(typeof data.didYouMean === 'string' ? data.didYouMean : '')
        setSending(false)
        return
      }
      if (!res.ok) throw new Error(String(res.status))
      // The SEO half comes back from the server, because the Ahrefs key lives
      // there. Rendering it here with the same engine the API used keeps the
      // page and the emailed copy identical.
      const data = await res.json().catch(() => ({} as { seo?: SeoInsight | null }))
      setReport(buildReport(input, data.seo ?? null))
      go(5)
    } catch {
      // Their numbers are already in hand, so show the report regardless and
      // say plainly that only the emailed copy failed.
      setReport(buildReport(input))
      setSubmitError('Your report is below, but we could not email a copy. Worth saving this page.')
      go(5)
    } finally {
      setSending(false)
    }
  }

  if (report) {
    return (
      <div ref={topRef} className={styles.wrap}>
        {submitError && <p className={styles.notice}>{submitError}</p>}
        <AuditReport report={report} name={f.name.trim()} company={f.company.trim()} />
      </div>
    )
  }

  return (
    <div ref={topRef} className={styles.wrap}>
      <ol className={styles.steps}>
        {STEPS.slice(0, 5).map((s, i) => (
          <li key={s} className={`${styles.stepDot} ${i === step ? styles.stepOn : ''} ${i < step ? styles.stepDone : ''}`}>
            <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.stepName}>{s}</span>
          </li>
        ))}
      </ol>

      <form className={styles.card} onSubmit={submit} noValidate>
        <input
          type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off"
          className={styles.honeypot} aria-hidden="true"
          value={f[HONEYPOT_FIELD] ?? ''} onChange={e => set(HONEYPOT_FIELD)(e.target.value)}
        />

        {step === 0 && (
          <>
            <h2 className={styles.stepTitle}>What do you sell, and in what currency?</h2>
            <p className={styles.stepIntro}>The sector sets which benchmarks you are measured against. A 1.3% conversion rate is good in furniture and poor in beauty, so a single cross industry average would tell you nothing useful.</p>
            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Your sector</span>
                <select className={styles.input} value={f.sectorId} onChange={e => set('sectorId')(e.target.value)}>
                  {SECTORS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
                <span className={styles.hint}>Pick the closest. Every benchmark in the report names its source and date.</span>
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Currency</span>
                <select className={styles.input} value={f.currency} onChange={e => set('currency')(e.target.value)}>
                  <option value="GBP">GBP, pounds</option>
                  <option value="USD">USD, dollars</option>
                  <option value="EUR">EUR, euros</option>
                </select>
                <span className={styles.hint}>Used for your figures. Published order value benchmarks are in dollars, and the report says so where it matters.</span>
              </label>
            </div>
            <div className={styles.grid2} style={{ marginTop: 22 }}>
              <label className={`${styles.field} ${styles.span2}`}>
                <span className={styles.fieldLabel}>Your website<span className={styles.optional}>optional</span></span>
                <input
                  className={styles.input}
                  value={f.siteUrl}
                  placeholder="yourstore.com"
                  autoComplete="url"
                  onChange={e => set('siteUrl')(e.target.value)}
                />
                <span className={styles.hint}>Give us this and the report adds your Domain Rating, what you rank for, and how both compare to the sites competing for your keywords. Leave it out and everything else still works.</span>
              </label>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className={styles.stepTitle}>Your funnel, last full month</h2>
            <p className={styles.stepIntro}>In Shopify these are all on one screen: Analytics, then Reports, then Conversion over time. In GA4 it is Reports, then Monetisation, then Ecommerce purchases. Use a full month, not a week.</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'sessions', label: 'Monthly sessions', hint: 'Total visits, not users.', placeholder: '24800' }} value={f.sessions} error={errors.sessions} currency={currency} onChange={set('sessions')} />
              <Field def={{ key: 'aov', label: 'Average order value', suffix: 'money', hint: 'Revenue divided by orders.', placeholder: '100' }} value={f.aov} error={errors.aov} currency={currency} onChange={set('aov')} />
              <Field def={{ key: 'addToCartRate', label: 'Sessions that add to cart', suffix: '%', hint: 'Shopify calls this "added to cart".', placeholder: '5.2' }} value={f.addToCartRate} error={errors.addToCartRate} currency={currency} onChange={set('addToCartRate')} />
              <Field def={{ key: 'checkoutRate', label: 'Sessions that reach checkout', suffix: '%', optional: true, hint: 'Leave blank if you cannot find it. A guess here is worse than nothing.', placeholder: '3.5' }} value={f.checkoutRate} error={errors.checkoutRate} currency={currency} onChange={set('checkoutRate')} />
              <Field def={{ key: 'conversionRate', label: 'Conversion rate', suffix: '%', hint: 'Sessions that ended in an order.', placeholder: '1.7' }} value={f.conversionRate} error={errors.conversionRate} currency={currency} onChange={set('conversionRate')} />
            </div>
            {peek && (
              <p className={styles.peek}>
                That works out at <strong>{Math.round(peek.orders).toLocaleString()} orders</strong> and{' '}
                <strong>{CURRENCY_SYMBOL[currency]}{Math.round(peek.revenue).toLocaleString()}</strong> a month. If that is wrong, one of the figures above is.
              </p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className={styles.stepTitle}>What an order actually costs you</h2>
            <p className={styles.stepIntro}>This is the half most founders have never put on one page, and it decides everything else: how much you can afford to pay for a customer, and whether growth funds itself. Estimates are fine, as long as they are honest ones.</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'cogsPct', label: 'Cost of goods, as a share of order value', suffix: '%', hint: 'What the product costs you landed, before any marketing.', placeholder: '38' }} value={f.cogsPct} error={errors.cogsPct} currency={currency} onChange={set('cogsPct')} />
              <Field def={{ key: 'shippingPerOrder', label: 'Shipping and fulfilment per order', suffix: 'money', hint: 'Your net cost after any delivery the customer pays.', placeholder: '11' }} value={f.shippingPerOrder} error={errors.shippingPerOrder} currency={currency} onChange={set('shippingPerOrder')} />
              <Field def={{ key: 'feesPct', label: 'Payment and platform fees', suffix: '%', hint: 'Card fees plus your platform cut. Around 3% for most.', placeholder: '3' }} value={f.feesPct} error={errors.feesPct} currency={currency} onChange={set('feesPct')} />
              <Field def={{ key: 'returnsPct', label: 'Orders returned', suffix: '%', hint: 'Enter 0 if you take none.', placeholder: '10' }} value={f.returnsPct} error={errors.returnsPct} currency={currency} onChange={set('returnsPct')} />
              <Field def={{ key: 'adSpend', label: 'Monthly ad spend', suffix: 'money', hint: 'Everything paid, across every platform. Enter 0 if none.', placeholder: '8800' }} value={f.adSpend} error={errors.adSpend} currency={currency} onChange={set('adSpend')} />
              <Field def={{ key: 'fixedCosts', label: 'Monthly fixed costs', suffix: 'money', hint: 'Rent, salaries, software, warehousing, your own drawings.', placeholder: '14000' }} value={f.fixedCosts} error={errors.fixedCosts} currency={currency} onChange={set('fixedCosts')} />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className={styles.stepTitle}>Where the traffic comes from</h2>
            <p className={styles.stepIntro}>
              Skippable, but it is the step that earns its place. Without it the report can only grade your site and your margins, and the ranking of the five channels has nothing to stand on.
              In GA4 it is Reports, then Acquisition, then Traffic acquisition. These are GA4&apos;s own channel names, so copy the session counts straight across and leave anything you do not have blank.
            </p>

            <p className={styles.groupLabel}>// Paid</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'gaPaidSearch', label: 'Paid Search', optional: true, hint: 'Google and Bing ads.', placeholder: '0' }} value={f.gaPaidSearch} error={errors.gaPaidSearch} currency={currency} onChange={set('gaPaidSearch')} />
              <Field def={{ key: 'gaPaidSocial', label: 'Paid Social', optional: true, hint: 'Meta, TikTok, Pinterest ads.', placeholder: '0' }} value={f.gaPaidSocial} error={errors.gaPaidSocial} currency={currency} onChange={set('gaPaidSocial')} />
              <Field def={{ key: 'gaCrossNetwork', label: 'Cross-network', optional: true, hint: 'Performance Max and Demand Gen.', placeholder: '0' }} value={f.gaCrossNetwork} error={errors.gaCrossNetwork} currency={currency} onChange={set('gaCrossNetwork')} />
              <Field def={{ key: 'gaOtherPaid', label: 'Any other paid', optional: true, hint: 'Display, Paid Shopping, Paid Video.', placeholder: '0' }} value={f.gaOtherPaid} error={errors.gaOtherPaid} currency={currency} onChange={set('gaOtherPaid')} />
            </div>

            <p className={styles.groupLabel}>// Everything else</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'gaOrganicSearch', label: 'Organic Search', optional: true, hint: 'Free clicks from Google and Bing.', placeholder: '404' }} value={f.gaOrganicSearch} error={errors.gaOrganicSearch} currency={currency} onChange={set('gaOrganicSearch')} />
              <Field def={{ key: 'gaAiAssistant', label: 'AI Assistant', optional: true, hint: 'ChatGPT, Perplexity and the like. Worth finding: it is the only AEO figure this report can use.', placeholder: '26' }} value={f.gaAiAssistant} error={errors.gaAiAssistant} currency={currency} onChange={set('gaAiAssistant')} />
              <Field def={{ key: 'gaOrganicSocial', label: 'Organic Social', optional: true, hint: 'Unpaid posts and profile links.', placeholder: '129' }} value={f.gaOrganicSocial} error={errors.gaOrganicSocial} currency={currency} onChange={set('gaOrganicSocial')} />
              <Field def={{ key: 'gaEmail', label: 'Email', optional: true, hint: 'Your campaigns and flows.', placeholder: '15' }} value={f.gaEmail} error={errors.gaEmail} currency={currency} onChange={set('gaEmail')} />
              <Field def={{ key: 'gaReferral', label: 'Referral', optional: true, hint: 'Links from other sites.', placeholder: '0' }} value={f.gaReferral} error={errors.gaReferral} currency={currency} onChange={set('gaReferral')} />
              <Field def={{ key: 'gaDirect', label: 'Direct', optional: true, hint: 'Typed the address or used a bookmark.', placeholder: '216' }} value={f.gaDirect} error={errors.gaDirect} currency={currency} onChange={set('gaDirect')} />
              <Field def={{ key: 'gaUnassigned', label: 'Unassigned', optional: true, hint: 'GA4 could not place it.', placeholder: '36' }} value={f.gaUnassigned} error={errors.gaUnassigned} currency={currency} onChange={set('gaUnassigned')} />
              <Field def={{ key: 'gaOtherFree', label: 'Any other', optional: true, hint: 'The small ones: Organic Shopping, Organic Video, Affiliates, SMS.', placeholder: '3' }} value={f.gaOtherFree} error={errors.gaOtherFree} currency={currency} onChange={set('gaOtherFree')} />
            </div>

            {gaTotal > 0 && (
              <p className={styles.peek}>
                That is <strong>{gaTotal.toLocaleString()} sessions</strong> across all channels.
                {has(f.sessions) && Math.abs(gaTotal - num(f.sessions)) / Math.max(num(f.sessions), 1) > 0.2 && (
                  <> You entered <strong>{Math.round(num(f.sessions)).toLocaleString()}</strong> earlier, so these two are covering different periods. Worth making them the same month before you go on.</>
                )}
              </p>
            )}

            <p className={styles.groupLabel}>// From your email platform</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'emailRevenueShare', label: 'Email and SMS share of revenue', suffix: '%', optional: true, hint: 'From Klaviyo or whatever you send with, last 90 days. This one is a percentage, not a session count.', placeholder: '11' }} value={f.emailRevenueShare} error={errors.emailRevenueShare} currency={currency} onChange={set('emailRevenueShare')} />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className={styles.stepTitle}>Your own read on the business</h2>
            <p className={styles.stepIntro}>Also skippable. Where you fill it in, the report holds what you wrote against what your numbers say, which is usually the most useful page of the lot. One line each is plenty.</p>
            <div className={styles.grid2}>
              {([['swotS', 'Strength', 'What you genuinely do better than the category'], ['swotW', 'Weakness', 'The thing you already know needs fixing'], ['swotO', 'Opportunity', 'The move you have not made yet'], ['swotT', 'Threat', 'What could take your margin away']] as const).map(([k, label, hint]) => (
                <label key={k} className={styles.field}>
                  <span className={styles.fieldLabel}>{label}<span className={styles.optional}>optional</span></span>
                  <textarea className={styles.textarea} rows={3} value={f[k]} placeholder={hint} onChange={e => set(k)(e.target.value)} />
                </label>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h2 className={styles.stepTitle}>Where should we send it?</h2>
            <p className={styles.stepIntro}>Your report appears on this page as soon as you submit, and we email you a copy so you still have it next week. We read these, and if something in your numbers stands out we will send you a note about it.</p>
            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Your name</span>
                <input className={`${styles.input} ${errors.name ? styles.inputError : ''}`} value={f.name} onChange={e => set('name')(e.target.value)} autoComplete="name" />
                {errors.name && <span className={styles.error}>{errors.name}</span>}
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Brand or store<span className={styles.optional}>optional</span></span>
                <input className={styles.input} value={f.company} onChange={e => set('company')(e.target.value)} autoComplete="organization" />
              </label>
              <label className={`${styles.field} ${styles.span2}`}>
                <span className={styles.fieldLabel}>Email</span>
                <input
                  className={`${styles.input} ${errors.contactEmail ? styles.inputError : ''}`}
                  type="email" value={f.contactEmail} autoComplete="email"
                  onChange={e => { set('contactEmail')(e.target.value); setSuggestion('') }}
                />
                {errors.contactEmail && <span className={styles.error}>{errors.contactEmail}</span>}
                {suggestion && (
                  <button
                    type="button"
                    className={styles.suggestion}
                    onClick={() => {
                      set('contactEmail')(suggestion)
                      setSuggestion('')
                    }}
                  >
                    Use {suggestion} instead
                  </button>
                )}
              </label>
            </div>
            <label className={styles.consent}>
              <input type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setErrors(p => ({ ...p, consent: '' })) }} />
              <span>
                Email me this report and follow up suggestions based on it. We store your answers so the suggestions are about your actual numbers. No list swapping, no daily newsletter, and you can tell us to delete the lot at any time. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a>.
              </span>
            </label>
            {errors.consent && <span className={styles.error}>{errors.consent}</span>}
          </>
        )}

        <div className={styles.nav}>
          {step > 0 && <button type="button" className="btn-ghost" onClick={() => go(step - 1)}>← Back</button>}
          <span className={styles.navSpacer} />
          {step < 5 && (
            <>
              {(step === 3 || step === 4) && (
                <button type="button" className={styles.skip} onClick={() => go(step + 1)}>Skip this step</button>
              )}
              <button type="button" className="btn-primary" onClick={next}>Continue →</button>
            </>
          )}
          {step === 5 && (
            <button type="submit" className="btn-primary" disabled={sending}>
              {sending ? 'Building your report…' : 'Get my report →'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

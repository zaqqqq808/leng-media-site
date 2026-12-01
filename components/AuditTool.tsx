'use client'

import { useMemo, useRef, useState } from 'react'
import { HONEYPOT_FIELD, pageAge } from '@/lib/formGuard'
import { SECTORS, buildReport, CURRENCY_SYMBOL, type AuditInput, type Currency, type Report } from '@/lib/audit/engine'
import AuditReport from './AuditReport'
import styles from './AuditTool.module.css'

type Fields = Record<string, string>

const STEPS = ['Your store', 'The funnel', 'The numbers', 'Channels', 'SWOT', 'Your report'] as const

const START: Fields = {
  sectorId: 'fashion', currency: 'GBP',
  sessions: '', addToCartRate: '', checkoutRate: '', conversionRate: '', aov: '',
  cogsPct: '', shippingPerOrder: '', feesPct: '3', returnsPct: '', adSpend: '', fixedCosts: '',
  paid: '', organicSearch: '', social: '', email: '', direct: '',
  emailRevenueShare: '',
  swotS: '', swotW: '', swotO: '', swotT: '',
  name: '', company: '', contactEmail: '',
}

const num = (v: string) => {
  const n = parseFloat(String(v).replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? n : NaN
}
const has = (v: string) => v.trim() !== '' && Number.isFinite(num(v))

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
      const keys = ['paid', 'organicSearch', 'social', 'email', 'direct']
      const given = keys.filter(k => has(f[k]))
      if (given.length) {
        const total = given.reduce((a, k) => a + num(f[k]), 0)
        if (Math.abs(total - 100) > 5) {
          e.paid = `Your channel split adds up to ${Math.round(total)}%. It needs to be within five points of 100, or leave the whole step blank.`
        }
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

  const toInput = (): AuditInput => {
    const channelKeys = ['paid', 'organicSearch', 'social', 'email', 'direct']
    const anyChannel = channelKeys.some(k => has(f[k]))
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
      channels: anyChannel ? {
        paid: has(f.paid) ? num(f.paid) : 0,
        organicSearch: has(f.organicSearch) ? num(f.organicSearch) : 0,
        social: has(f.social) ? num(f.social) : 0,
        email: has(f.email) ? num(f.email) : 0,
        direct: has(f.direct) ? num(f.direct) : 0,
      } : undefined,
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
      // The report is rendered from the same engine the API recomputes with,
      // so what they read on screen is what lands in their inbox.
      setReport(buildReport(input))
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
            <p className={styles.stepIntro}>Skippable, but it is the step that earns its place. Without it the report can only grade your site and your margins. With it, it can rank all five growth channels against each other instead of guessing. Roughly right is fine.</p>
            <div className={styles.grid2}>
              <Field def={{ key: 'paid', label: 'Paid ads', suffix: '%', optional: true, placeholder: '62' }} value={f.paid} error={errors.paid} currency={currency} onChange={set('paid')} />
              <Field def={{ key: 'organicSearch', label: 'Organic search', suffix: '%', optional: true, placeholder: '11' }} value={f.organicSearch} error={errors.organicSearch} currency={currency} onChange={set('organicSearch')} />
              <Field def={{ key: 'social', label: 'Organic social', suffix: '%', optional: true, placeholder: '9' }} value={f.social} error={errors.social} currency={currency} onChange={set('social')} />
              <Field def={{ key: 'email', label: 'Email and SMS', suffix: '%', optional: true, placeholder: '8' }} value={f.email} error={errors.email} currency={currency} onChange={set('email')} />
              <Field def={{ key: 'direct', label: 'Direct and everything else', suffix: '%', optional: true, placeholder: '10' }} value={f.direct} error={errors.direct} currency={currency} onChange={set('direct')} />
              <Field def={{ key: 'emailRevenueShare', label: 'Email and SMS share of revenue', suffix: '%', optional: true, hint: 'From Klaviyo or your email platform, last 90 days.', placeholder: '8' }} value={f.emailRevenueShare} error={errors.emailRevenueShare} currency={currency} onChange={set('emailRevenueShare')} />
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

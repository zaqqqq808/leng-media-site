import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { sameOrigin, looksLikeBot, clientIp, rateLimited, escapeHtml, EMAIL_RE, HONEYPOT_FIELD } from '@/lib/formGuard'
import { appendAuditRow, appendLeadRow } from '@/lib/googleSheets'
import { validateEmail } from '@/lib/emailValidation'
import { buildReport, CURRENCY_SYMBOL, type AuditInput, type Currency } from '@/lib/audit/engine'

/** Sent from Zaq's own address, because the email ends by asking them to reply
 *  and a personal sender gets far more replies than a noreply ever will.
 *  The lengmedia.com domain is already verified in Resend, which is what makes
 *  this deliverable. Both can be overridden in Vercel without a code change. */
const FROM = process.env.AUDIT_FROM_EMAIL || 'Zaq Qureshi <zaq@lengmedia.com>'
const NOTIFY = process.env.AUDIT_NOTIFY_EMAIL || 'zaq@lengmedia.com'

const CURRENCIES: Currency[] = ['GBP', 'USD', 'EUR']

const n = (v: unknown): number => {
  const x = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(x) ? x : NaN
}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Rebuild the input from the payload rather than trusting a posted report:
 *  the browser could send anything, and the stored row has to be real. */
function parseInput(raw: unknown): AuditInput | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const required = ['sessions', 'addToCartRate', 'conversionRate', 'aov', 'cogsPct', 'shippingPerOrder', 'feesPct', 'returnsPct', 'adSpend', 'fixedCosts']
  const vals: Record<string, number> = {}
  for (const k of required) {
    const v = n(r[k])
    if (!Number.isFinite(v) || v < 0) return null
    vals[k] = v
  }
  if (vals.sessions < 1 || vals.conversionRate <= 0 || vals.aov <= 0 || vals.addToCartRate <= 0) return null
  if (vals.conversionRate > vals.addToCartRate || vals.addToCartRate > 100 || vals.cogsPct >= 100) return null

  const currency = CURRENCIES.includes(r.currency as Currency) ? (r.currency as Currency) : 'GBP'
  const checkout = n(r.checkoutRate)
  const ch = r.channels as Record<string, unknown> | undefined
  const sw = r.swot as Record<string, unknown> | undefined
  const emailShare = n(r.emailRevenueShare)

  return {
    sectorId: str(r.sectorId, 40) || 'other',
    currency,
    sessions: vals.sessions,
    addToCartRate: vals.addToCartRate,
    checkoutRate: Number.isFinite(checkout) && checkout > 0 && checkout <= 100 ? checkout : undefined,
    conversionRate: vals.conversionRate,
    aov: vals.aov,
    cogsPct: vals.cogsPct,
    shippingPerOrder: vals.shippingPerOrder,
    feesPct: vals.feesPct,
    returnsPct: Math.min(vals.returnsPct, 95),
    adSpend: vals.adSpend,
    fixedCosts: vals.fixedCosts,
    channels: ch ? {
      paid: n(ch.paid) || 0,
      organicSearch: n(ch.organicSearch) || 0,
      social: n(ch.social) || 0,
      email: n(ch.email) || 0,
      direct: n(ch.direct) || 0,
    } : undefined,
    emailRevenueShare: Number.isFinite(emailShare) && emailShare >= 0 && emailShare <= 100 ? emailShare : undefined,
    swot: sw ? {
      s: str(sw.s, 600), w: str(sw.w, 600), o: str(sw.o, 600), t: str(sw.t, 600),
    } : undefined,
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()

    // Silent success for bots: nothing stored, nothing sent, no signal back.
    if (looksLikeBot(body[HONEYPOT_FIELD], body.elapsed)) return NextResponse.json({ success: true })
    if (rateLimited(`audit:${clientIp(req)}`, 6)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const name = str(body.name, 120)
    const company = str(body.company, 160)
    const email = str(body.email, 200)
    if (!name || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const input = parseInput(body.input)
    if (!input) return NextResponse.json({ error: 'Those figures do not add up' }, { status: 400 })

    // Checked after the figures so a malformed payload never costs a credit,
    // and before anything is stored or sent so a dead address never enters the
    // list. Fails open: see lib/emailValidation.ts.
    const check = await validateEmail(email, clientIp(req))
    if (!check.ok) {
      return NextResponse.json(
        { error: check.reason ?? 'We could not deliver to that address.', field: 'email', didYouMean: check.didYouMean },
        { status: 422 },
      )
    }

    const report = buildReport(input)
    const e = report.economics
    const sym = CURRENCY_SYMBOL[input.currency]
    const money = (v: number) => `${v < 0 ? '-' : ''}${sym}${Math.abs(Math.round(v)).toLocaleString()}`
    const top = report.priorities[0]
    const gaps = [...report.funnel, ...report.channels]
      .filter(r => r.opportunity && r.opportunity > 0)
      .sort((a, b) => (b.opportunity ?? 0) - (a.opportunity ?? 0))

    // Store first. If the email fails we still have the lead and the numbers.
    const stored = await Promise.allSettled([
      appendAuditRow({
        name, email, company,
        sector: report.sectorLabel,
        currency: input.currency,
        score: report.score,
        grade: report.grade,
        sessions: input.sessions,
        conversionRate: input.conversionRate,
        aov: input.aov,
        orders: e.orders,
        revenue: e.revenue,
        cpa: e.cpa,
        adSpend: input.adSpend,
        fixedCosts: input.fixedCosts,
        contributionPerOrder: e.contributionPerOrder,
        contributionMarginPct: e.contributionMarginPct,
        breakEvenRoas: Number.isFinite(e.breakEvenRoas) ? e.breakEvenRoas : 0,
        operatingProfit: e.operatingProfit,
        topPriority: top ? `${top.element}: ${top.headline}` : '',
        biggestGap: gaps[0] ? `${gaps[0].label} (${money(gaps[0].opportunity ?? 0)}/mo)` : 'none against benchmark',
        channelMix: input.channels
          ? `paid ${input.channels.paid}% / organic ${input.channels.organicSearch}% / social ${input.channels.social}% / email ${input.channels.email}% / direct ${input.channels.direct}%`
          : 'not given',
        swotGiven: input.swot ? 'yes' : 'no',
        emailStatus: check.checked ? [check.status, check.subStatus].filter(Boolean).join(' / ') : check.status,
      }),
      appendLeadRow({
        name, email,
        service: 'Free ecommerce audit',
        source: '/free-tools/ecommerce-audit',
        message: `Score ${report.score} (${report.grade}). ${report.sectorLabel}. Contribution margin ${e.contributionMarginPct.toFixed(1)}%, break even ROAS ${e.breakEvenRoas.toFixed(2)}x, operating profit ${money(e.operatingProfit)}/mo. Priority: ${top ? top.headline : 'n/a'}.`,
      }),
    ])
    for (const s of stored) if (s.status === 'rejected') console.error('Audit storage failed', s.reason)

    if (FROM && process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY)
      const row = (label: string, value: string, note = '') =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #e6e6e6"><strong>${escapeHtml(label)}</strong>${note ? `<br><span style="color:#666;font-size:13px">${escapeHtml(note)}</span>` : ''}</td><td style="padding:10px 0;border-bottom:1px solid #e6e6e6;text-align:right;white-space:nowrap">${escapeHtml(value)}</td></tr>`

      const html = `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:620px;color:#1d1d1d;line-height:1.6">
<p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#888;margin:0 0 8px">Leng Media // Ecommerce audit</p>
<h1 style="font-size:26px;margin:0 0 6px">${escapeHtml(company || name)}: ${report.score}/100, ${escapeHtml(report.grade)}</h1>
<p style="font-size:16px;margin:0 0 26px">${escapeHtml(report.verdictLine)}</p>

<h2 style="font-size:17px;margin:0 0 10px">The four numbers that matter</h2>
<table style="width:100%;border-collapse:collapse;font-size:15px;margin-bottom:28px">
${row('Contribution margin', `${e.contributionMarginPct.toFixed(1)}%`, `${money(e.contributionPerOrder)} per order`)}
${row('Break even ROAS', Number.isFinite(e.breakEvenRoas) ? `${e.breakEvenRoas.toFixed(2)}x` : 'n/a', 'below this, orders lose money')}
${row('Most you can pay per order', money(e.maxCpa), input.adSpend > 0 ? `you pay ${money(e.cpa)}` : 'no ad spend running')}
${row('Monthly operating profit', money(e.operatingProfit), `on ${Math.round(e.orders).toLocaleString()} orders`)}
</table>

<h2 style="font-size:17px;margin:0 0 10px">Your funnel against ${escapeHtml(report.sectorLabel.toLowerCase())}</h2>
<table style="width:100%;border-collapse:collapse;font-size:15px;margin-bottom:28px">
${report.funnel.map(r => row(r.label, `${r.value.toFixed(1)}%`, r.benchmark !== undefined ? `sector ${r.benchmark.toFixed(1)}%${r.opportunity ? `, gap worth ${money(r.opportunity)}/mo` : ''}` : '')).join('')}
</table>

<h2 style="font-size:17px;margin:0 0 10px">What to do, in order</h2>
<ol style="font-size:15px;padding-left:20px;margin:0 0 28px">
${report.priorities.map(p => `<li style="margin-bottom:14px"><strong>${escapeHtml(p.element)}: ${escapeHtml(p.headline)}</strong>${p.value ? ` <span style="color:#666">(${escapeHtml(money(p.value))}/mo)</span>` : ''}<br>${escapeHtml(p.action)}</li>`).join('')}
</ol>

<h2 style="font-size:17px;margin:0 0 10px">What this cannot tell you</h2>
<ul style="font-size:14px;color:#555;padding-left:20px;margin:0 0 28px">
${report.limits.map(l => `<li style="margin-bottom:8px">${escapeHtml(l)}</li>`).join('')}
</ul>

<p style="font-size:15px">A real audit runs on your analytics, your ad accounts, your rankings and your competitors, and it ends with a plan rather than a ranked list. If you want that done properly, reply to this email and we will set up a call.</p>
<p style="font-size:13px;color:#888;margin-top:26px">You got this because you ran the free audit at lengmedia.com. Reply with the word delete and we will remove your data.</p>
</div>`

      const sends: Promise<unknown>[] = [
        resend.emails.send({
          from: FROM,
          to: email,
          replyTo: NOTIFY || undefined,
          subject: `Your ecommerce audit: ${report.score}/100, ${report.grade}`,
          html,
        }),
      ]
      if (NOTIFY) {
        sends.push(resend.emails.send({
          from: FROM,
          to: NOTIFY,
          replyTo: email,
          subject: `Audit: ${company || name}, ${report.score}/100, CM ${e.contributionMarginPct.toFixed(1)}%`,
          html: `<p>${escapeHtml(name)} (${escapeHtml(email)})${company ? `, ${escapeHtml(company)}` : ''} ran the free audit.</p>${html}`,
        }))
      }
      const sent = await Promise.allSettled(sends)
      for (const s of sent) if (s.status === 'rejected') console.error('Audit email failed', s.reason)
    } else {
      console.error('RESEND_API_KEY not set, audit report not emailed')
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Audit route failed', err)
    return NextResponse.json({ error: 'Failed to build report' }, { status: 500 })
  }
}

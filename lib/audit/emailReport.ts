// The audit report as an email.
//
// This carries every section that is on the page. The first version was a
// summary, on the assumption the page was the main event, which was wrong: the
// email is the copy that gets kept, re-read and forwarded to a business
// partner, so anything missing from it is effectively missing. In particular,
// someone who fills in their channel split and their SWOT must see both come
// back, or the tool looks like it ignored half of what they typed.
//
// Table based layout and inline styles throughout, because email clients do
// not reliably support flex, grid or stylesheets. Light palette only: a dark
// background would invert badly in several clients.

import { escapeHtml } from '@/lib/formGuard'
import { sourceOf } from './benchmarks'
import { CURRENCY_SYMBOL, type AuditInput, type MetricRow, type Report, type Verdict } from './engine'

const INK = '#1d1d1d'
const MUTED = '#6a6a6a'
const LINE = '#e6e6e6'
const ACCENT = '#D4FF00'
const BAD = '#c0392b'

const VERDICT_WORD: Record<Exclude<Verdict, 'unknown'>, string> = {
  strong: 'Ahead of', onPar: 'In line with', below: 'Below', wellBelow: 'Well below',
}
const pill = (v: Verdict, label = 'your sector') =>
  v === 'unknown' ? 'For context' : `${VERDICT_WORD[v]} ${label}`

const h2 = (text: string, note: string) =>
  `<tr><td style="padding:34px 0 4px"><p style="margin:0 0 6px;font:700 11px/1.4 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:${MUTED}">${escapeHtml(note)}</p>
<h2 style="margin:0;font:400 21px/1.25 Georgia,serif;color:${INK}">${escapeHtml(text)}</h2></td></tr>`

const para = (text: string) =>
  `<tr><td style="padding:10px 0 0"><p style="margin:0;font:400 15px/1.65 Arial,sans-serif;color:${INK}">${escapeHtml(text)}</p></td></tr>`

export function auditEmailHtml(
  report: Report,
  input: AuditInput,
  name: string,
  company: string,
): string {
  const e = report.economics
  const sym = CURRENCY_SYMBOL[report.currency]
  const money = (n: number) => `${n < 0 ? '-' : ''}${sym}${Math.abs(Math.round(n)).toLocaleString()}`
  const one = (r: MetricRow, v: number) =>
    r.unit === '%' ? `${v.toFixed(1)}%`
      : r.unit === 'x' ? `${v.toFixed(2)}x`
      : r.unit === 'count' ? Math.round(v).toLocaleString()
      : money(v)
  const fmt = (r: MetricRow) => one(r, r.value)
  const fmtBench = (r: MetricRow) => (r.benchmark === undefined ? '' : one(r, r.benchmark))

  /** One measured row: value, what it is measured against, and why it matters. */
  const metric = (r: MetricRow) => `
<tr><td style="padding:16px 0;border-bottom:1px solid ${LINE}">
  <table role="presentation" width="100%" style="border-collapse:collapse">
    <tr>
      <td style="font:700 15px/1.4 Arial,sans-serif;color:${INK}">${escapeHtml(r.label)}</td>
      <td align="right" style="font:700 10px/1.4 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${r.verdict === 'wellBelow' || r.verdict === 'below' ? BAD : MUTED};white-space:nowrap">${escapeHtml(pill(r.verdict, r.benchmarkLabel))}</td>
    </tr>
    <tr><td colspan="2" style="padding-top:6px">
      <span style="font:400 26px/1.1 Georgia,serif;color:${INK}">${escapeHtml(fmt(r))}</span>
      ${r.benchmark !== undefined ? `<span style="font:400 12px/1.4 Arial,sans-serif;color:${MUTED};padding-left:10px">${escapeHtml(r.benchmarkLabel ?? 'your sector')}: ${escapeHtml(fmtBench(r))}</span>` : ''}
    </td></tr>
    <tr><td colspan="2" style="padding-top:8px;font:400 14px/1.6 Arial,sans-serif;color:${INK}">${escapeHtml(r.note)}</td></tr>
    ${r.opportunity && r.opportunity > 0 ? `<tr><td colspan="2" style="padding-top:10px">
      <div style="border-left:3px solid ${ACCENT};background:#fafff0;padding:10px 12px;font:400 14px/1.55 Arial,sans-serif;color:${INK}">
        Closing this one gap to your sector benchmark is worth about <strong>${escapeHtml(money(r.opportunity))} a month</strong> in contribution, on the traffic you already have.
      </div></td></tr>` : ''}
    ${r.source ? `<tr><td colspan="2" style="padding-top:8px;font:400 11px/1.5 Arial,sans-serif;color:${MUTED}">Benchmark: ${escapeHtml(sourceOf(r.source).name)}, ${escapeHtml(sourceOf(r.source).period)}, ${escapeHtml(sourceOf(r.source).sample)}.${sourceOf(r.source).caveat ? ` ${escapeHtml(sourceOf(r.source).caveat!)}` : ''}</td></tr>` : ''}
  </table>
</td></tr>`

  const headline = (label: string, value: string, sub: string, bad = false) => `
<td width="50%" style="padding:14px 16px;border:1px solid ${LINE}">
  <p style="margin:0 0 8px;font:700 10px/1.3 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${MUTED}">${escapeHtml(label)}</p>
  <p style="margin:0;font:400 24px/1.1 Georgia,serif;color:${bad ? BAD : INK}">${escapeHtml(value)}</p>
  <p style="margin:6px 0 0;font:400 12px/1.4 Arial,sans-serif;color:${MUTED}">${escapeHtml(sub)}</p>
</td>`

  // Same sequential numbering as the page: optional sections that are absent
  // must not leave gaps.
  let counter = 0
  const n = () => String(++counter).padStart(2, '0')
  const nFunnel = n()
  const nMargin = n()
  const nImplications = n()
  const nChannels = report.channels.length ? n() : ''
  const nSeo = report.seo ? n() : ''
  const nSwot = report.swotSynthesis.length ? n() : ''
  const nPriorities = n()
  const nLimits = n()

  // Where an order's value goes, as a simple table.
  const aov = input.aov
  const slices = [
    ['Cost of goods', e.cogsPerOrder],
    ['Shipping and fulfilment', e.shippingPerOrder],
    ['Payment and platform fees', e.feesPerOrder],
    ['Returns', e.returnsCostPerOrder],
    ['Cost of winning the order', e.cpa],
  ].filter(([, v]) => (v as number) > 0.01) as [string, number][]

  const waterfall = `
<tr><td style="padding:14px 0 0">
  <table role="presentation" width="100%" style="border-collapse:collapse;border:1px solid ${LINE}">
    <tr><td colspan="2" style="padding:12px 14px;background:#fafafa;font:700 12px/1.4 Arial,sans-serif;color:${INK}">What is left of a ${escapeHtml(money(aov))} order</td></tr>
    ${slices.map(([label, v]) => `<tr>
      <td style="padding:9px 14px;font:400 14px/1.4 Arial,sans-serif;color:${INK};border-top:1px solid ${LINE}">${escapeHtml(label)}</td>
      <td align="right" style="padding:9px 14px;font:400 14px/1.4 Arial,sans-serif;color:${MUTED};border-top:1px solid ${LINE};white-space:nowrap">${escapeHtml(money(-v))}</td>
    </tr>`).join('')}
    <tr>
      <td style="padding:11px 14px;font:700 15px/1.4 Arial,sans-serif;color:${INK};border-top:2px solid ${INK}">Contribution left</td>
      <td align="right" style="padding:11px 14px;font:700 15px/1.4 Arial,sans-serif;color:${e.contributionPerOrder < 0 ? BAD : INK};border-top:2px solid ${INK};white-space:nowrap">${escapeHtml(money(e.contributionPerOrder))}</td>
    </tr>
  </table>
</td></tr>`

  const priorities = report.priorities.map(p => `
<tr><td style="padding:18px 0;border-bottom:1px solid ${LINE}">
  <table role="presentation" width="100%" style="border-collapse:collapse">
    <tr>
      <td style="font:700 10px/1.3 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${MUTED}">${String(p.rank).padStart(2, '0')} &nbsp;&middot;&nbsp; ${escapeHtml(p.element)}</td>
      ${p.value ? `<td align="right" style="font:400 18px/1.2 Georgia,serif;color:${INK};white-space:nowrap">${escapeHtml(money(p.value))}<span style="font:400 11px/1 Arial,sans-serif;color:${MUTED}">/mo</span></td>` : '<td></td>'}
    </tr>
    <tr><td colspan="2" style="padding-top:6px;font:400 18px/1.3 Georgia,serif;color:${INK}">${escapeHtml(p.headline)}</td></tr>
    <tr><td colspan="2" style="padding-top:8px;font:400 14px/1.6 Arial,sans-serif;color:${INK}">${escapeHtml(p.evidence)}</td></tr>
    <tr><td colspan="2" style="padding-top:8px;font:400 14px/1.6 Arial,sans-serif;color:${INK}"><strong>Do this:</strong> ${escapeHtml(p.action)}</td></tr>
  </table>
</td></tr>`).join('')

  const list = (items: string[]) =>
    `<tr><td style="padding:12px 0 0"><ul style="margin:0;padding-left:20px">${items
      .map(i => `<li style="font:400 14px/1.6 Arial,sans-serif;color:${INK};margin-bottom:9px">${escapeHtml(i)}</li>`)
      .join('')}</ul></td></tr>`

  return `<div style="background:#f4f4f4;padding:24px 0;margin:0">
<table role="presentation" width="100%" style="border-collapse:collapse;background:#f4f4f4">
<tr><td align="center">
<table role="presentation" width="640" style="width:640px;max-width:100%;border-collapse:collapse;background:#ffffff;padding:0">
<tr><td style="padding:32px 32px 40px">

  <p style="margin:0 0 20px;font:700 11px/1.4 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:${MUTED}">Leng Media &nbsp;//&nbsp; Ecommerce audit</p>

  <table role="presentation" style="border-collapse:collapse;margin-bottom:18px"><tr>
    <td style="background:${ACCENT};padding:14px 20px;font:400 40px/1 Georgia,serif;color:${INK}">${report.score}<span style="font:400 13px/1 Arial,sans-serif;color:${INK}">/100</span></td>
    <td style="padding-left:18px">
      <p style="margin:0;font:400 26px/1.15 Georgia,serif;color:${INK}">${escapeHtml(report.grade)}</p>
      <p style="margin:4px 0 0;font:400 13px/1.4 Arial,sans-serif;color:${MUTED}">${escapeHtml(company || name)} &nbsp;&middot;&nbsp; ${escapeHtml(report.sectorLabel)}</p>
    </td>
  </tr></table>

  <p style="margin:0 0 24px;font:400 16px/1.6 Arial,sans-serif;color:${INK}">${escapeHtml(report.verdictLine)}</p>

  <table role="presentation" width="100%" style="border-collapse:collapse">
    <tr>
      ${headline('Contribution margin', `${e.contributionMarginPct.toFixed(1)}%`, `${money(e.contributionPerOrder)} per order`, e.contributionMarginPct < 15)}
      ${headline('Break even ROAS', Number.isFinite(e.breakEvenRoas) ? `${e.breakEvenRoas.toFixed(2)}x` : 'n/a', 'below this, orders lose money')}
    </tr>
    <tr>
      ${headline('Most you can pay per order', money(e.maxCpa), input.adSpend > 0 ? `you pay ${money(e.cpa)}` : 'no ad spend running')}
      ${headline('Monthly operating profit', money(e.operatingProfit), `on ${Math.round(e.orders).toLocaleString()} orders`, e.operatingProfit < 0)}
    </tr>
  </table>

  <table role="presentation" width="100%" style="border-collapse:collapse">
    ${h2('Who arrives, who actually buys.', `${nFunnel} · Where the traffic leaks`)}
    ${para(`Each stage against the published median for ${report.sectorLabel.toLowerCase()}.`)}
    ${report.funnel.map(metric).join('')}

    ${h2(`What is left of a ${money(aov)} order.`, `${nMargin} · Where the margin goes`)}
    ${waterfall}
    ${report.margin.map(metric).join('')}

    ${h2('The part most reports leave out.', `${nImplications} · What your margin means`)}
    ${report.marginImplications.map(para).join('')}

    ${report.channels.length ? `
      ${h2('How much of this is yours.', `${nChannels} · Where the traffic comes from`)}
      ${para('No league table here on purpose. The published figures for channel share disagree too much to grade you against, so these read the structure of your mix and what it risks instead.')}
      ${report.channels.map(metric).join('')}
    ` : ''}

    ${report.seo ? `
      ${h2('Authority, and the ground you have not covered.', `${nSeo} · What search is worth to you`)}
      ${para(`Measured for ${report.seo.domain} against the sites competing for the same keywords. Domain Rating and keyword counts come from Ahrefs. The money below comes from your own analytics, never from an estimated traffic figure.`)}
      ${report.seoRows.map(metric).join('')}
      ${report.seo.competitors.length ? `
      <tr><td style="padding:16px 0 0">
        <table role="presentation" width="100%" style="border-collapse:collapse;border:1px solid ${LINE}">
          <tr>
            <td style="padding:10px 14px;background:#fafafa;font:700 10px/1.3 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${MUTED}">Competing for your keywords</td>
            <td align="right" style="padding:10px 14px;background:#fafafa;font:700 10px/1.3 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${MUTED}">DR</td>
            <td align="right" style="padding:10px 14px;background:#fafafa;font:700 10px/1.3 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:${MUTED}">Keywords</td>
          </tr>
          ${report.seo.competitors.map(c => `<tr>
            <td style="padding:9px 14px;border-top:1px solid ${LINE};font:400 13px/1.4 Arial,sans-serif;color:${INK}">${escapeHtml(c.domain)}</td>
            <td align="right" style="padding:9px 14px;border-top:1px solid ${LINE};font:400 13px/1.4 Arial,sans-serif;color:${MUTED}">${c.domainRating.toFixed(0)}</td>
            <td align="right" style="padding:9px 14px;border-top:1px solid ${LINE};font:400 13px/1.4 Arial,sans-serif;color:${MUTED}">${c.keywords.toLocaleString()}</td>
          </tr>`).join('')}
        </table>
      </td></tr>` : ''}
      ${report.seoImplications.map(para).join('')}
    ` : ''}

    ${report.swotSynthesis.length ? `
      ${h2('What you told us, tested.', `${nSwot} · Your read against your numbers`)}
      ${report.swotSynthesis.map(para).join('')}
    ` : ''}

    ${h2('Priority of action.', `${nPriorities} · What to do, in order`)}
    ${para('Ranked across the five things that grow an ecommerce brand, by what your own numbers say is on the table.')}
    ${priorities}

    ${h2('The honest limits.', `${nLimits} · What this cannot tell you`)}
    ${list(report.limits)}

    ${h2('How the numbers were worked out.', 'Method')}
    ${list(report.assumptions)}
  </table>

  <table role="presentation" width="100%" style="border-collapse:collapse;margin-top:34px;background:${INK}">
    <tr><td style="padding:26px 24px">
      <p style="margin:0 0 10px;font:400 20px/1.3 Georgia,serif;color:#ffffff">Want this done properly?</p>
      <p style="margin:0;font:400 15px/1.6 Arial,sans-serif;color:#d8d8d8">This ran on eleven numbers. A real audit runs on your analytics, your ad accounts, your rankings and your competitors, and it ends with a plan rather than a ranked list. Reply to this email and we will set up a call.</p>
    </td></tr>
  </table>

  <p style="margin:24px 0 0;font:400 12px/1.6 Arial,sans-serif;color:${MUTED}">
    You received this because you ran the free audit at lengmedia.com. Reply with the word delete and we will remove your data.
  </p>

</td></tr>
</table>
</td></tr>
</table>
</div>`
}

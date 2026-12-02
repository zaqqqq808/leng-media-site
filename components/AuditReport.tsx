'use client'

import CalendlyPopupLink from './CalendlyPopupLink'
import { calendlyUrl } from '@/lib/calendly'
import { SOURCES, sourceOf } from '@/lib/audit/benchmarks'
import { CURRENCY_SYMBOL, type MetricRow, type Report, type Verdict } from '@/lib/audit/engine'
import styles from './AuditTool.module.css'

// The pill names what the row is actually measured against, because that is
// not the sector median on every row: the ad spend rows are measured against
// the brand's own break even and its own cost per order.
const VERDICT_WORD: Record<Exclude<Verdict, 'unknown'>, string> = {
  strong: 'Ahead of',
  onPar: 'In line with',
  below: 'Below',
  wellBelow: 'Well below',
}
const pillText = (verdict: Verdict, benchmarkLabel = 'your sector') =>
  verdict === 'unknown' ? 'For context' : `${VERDICT_WORD[verdict]} ${benchmarkLabel}`

export default function AuditReport({ report, name, company }: { report: Report; name: string; company: string }) {
  const { economics: e, currency } = report
  const sym = CURRENCY_SYMBOL[currency]
  const money = (n: number) => `${n < 0 ? '-' : ''}${sym}${Math.abs(Math.round(n)).toLocaleString()}`
  const fmt = (r: MetricRow) =>
    r.unit === '%' ? `${r.value.toFixed(1)}%`
      : r.unit === 'x' ? `${r.value.toFixed(2)}x`
      : r.unit === 'count' ? Math.round(r.value).toLocaleString()
      : money(r.value)

  // Where an order's value goes, as shares of order value, for the waterfall.
  const slices = [
    { label: 'Cost of goods', value: e.cogsPerOrder },
    { label: 'Shipping and fulfilment', value: e.shippingPerOrder },
    { label: 'Payment and platform fees', value: e.feesPerOrder },
    { label: 'Returns', value: e.returnsCostPerOrder },
    { label: 'Cost of winning the order', value: e.cpa },
  ].filter(s => s.value > 0.01)
  const aov = e.revenue / Math.max(e.orders, 1)
  const topOpportunity = [...report.funnel, ...report.channels]
    .filter(r => r.opportunity && r.opportunity > 0)
    .sort((a, b) => (b.opportunity ?? 0) - (a.opportunity ?? 0))[0]

  // Sections are numbered as they appear, so skipping the optional ones does
  // not leave gaps in the sequence.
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

  const Row = ({ r }: { r: MetricRow }) => {
    const pct = r.benchmark ? Math.min(100, (r.value / Math.max(r.benchmark, r.value)) * 100) : 100
    const benchPct = r.benchmark ? Math.min(100, (r.benchmark / Math.max(r.benchmark, r.value)) * 100) : 0
    return (
      <div className={styles.metric}>
        <div className={styles.metricHead}>
          <span className={styles.metricLabel}>{r.label}</span>
          <span className={`${styles.pill} ${styles[`pill_${r.verdict}`]}`}>{pillText(r.verdict, r.benchmarkLabel)}</span>
        </div>
        <div className={styles.metricFigures}>
          <span className={styles.metricValue}>{fmt(r)}</span>
          {r.benchmark !== undefined && (
            <span className={styles.metricBench}>
              {r.benchmarkLabel ?? 'your sector'}: {r.unit === '%' ? `${r.benchmark.toFixed(1)}%` : r.unit === 'x' ? `${r.benchmark.toFixed(2)}x` : r.unit === 'count' ? Math.round(r.benchmark).toLocaleString() : money(r.benchmark)}
            </span>
          )}
        </div>
        {r.benchmark !== undefined && (
          <div className={styles.bar}>
            <span className={`${styles.barFill} ${styles[`fill_${r.verdict}`]}`} style={{ width: `${pct}%` }} />
            <span className={styles.barMark} style={{ left: `${benchPct}%` }} />
          </div>
        )}
        <p className={styles.metricNote}>{r.note}</p>
        {r.opportunity && r.opportunity > 0 && (
          <p className={styles.opportunity}>
            Closing this one gap to your sector benchmark is worth about <strong>{money(r.opportunity)} a month</strong> in contribution, on the traffic you already have.
          </p>
        )}
        {r.source && (
          <p className={styles.source}>
            Benchmark: {sourceOf(r.source).name}, {sourceOf(r.source).period}, {sourceOf(r.source).sample}.
            {sourceOf(r.source).caveat ? ` ${sourceOf(r.source).caveat}` : ''}
          </p>
        )}
      </div>
    )
  }

  return (
    <article className={styles.report}>
      <header className={styles.reportHead}>
        <p className={styles.sys}><span className={styles.accent}>REPORT:</span> {(company || name || 'YOUR STORE').toUpperCase()} // {report.sectorLabel.toUpperCase()}</p>
        <div className={styles.scoreRow}>
          <div className={styles.scoreBox}>
            <span className={styles.scoreNum}>{report.score}</span>
            <span className={styles.scoreOf}>/ 100</span>
          </div>
          <div>
            <h2 className={styles.grade}>{report.grade}</h2>
            <p className={styles.verdict}>{report.verdictLine}</p>
          </div>
        </div>
        <div className={styles.headline}>
          <div className={styles.headlineItem}>
            <span className={styles.headlineLabel}>Contribution margin</span>
            <span className={styles.headlineValue}>{e.contributionMarginPct.toFixed(1)}%</span>
            <span className={styles.headlineSub}>{money(e.contributionPerOrder)} per order</span>
          </div>
          <div className={styles.headlineItem}>
            <span className={styles.headlineLabel}>Break even ROAS</span>
            <span className={styles.headlineValue}>{Number.isFinite(e.breakEvenRoas) ? `${e.breakEvenRoas.toFixed(2)}x` : 'n/a'}</span>
            <span className={styles.headlineSub}>below this, orders lose money</span>
          </div>
          <div className={styles.headlineItem}>
            <span className={styles.headlineLabel}>Most you can pay per order</span>
            <span className={styles.headlineValue}>{money(e.maxCpa)}</span>
            <span className={styles.headlineSub}>{e.cpa > 0 ? `you pay ${money(e.cpa)}` : 'no ad spend running'}</span>
          </div>
          <div className={styles.headlineItem}>
            <span className={styles.headlineLabel}>Monthly operating profit</span>
            <span className={`${styles.headlineValue} ${e.operatingProfit < 0 ? styles.negative : ''}`}>{money(e.operatingProfit)}</span>
            <span className={styles.headlineSub}>after {money(e.monthlyContribution)} contribution</span>
          </div>
        </div>
      </header>

      <section className={styles.block}>
        <span className="section-label">{`// ${nFunnel} · Where the traffic leaks`}</span>
        <h3 className={styles.blockTitle}>Who arrives, who actually buys.</h3>
        <p className={styles.blockIntro}>Each stage against the published median for {report.sectorLabel.toLowerCase()}. The marker on each bar is the benchmark.</p>
        {report.funnel.map(r => <Row key={r.label} r={r} />)}
      </section>

      <section className={styles.block}>
        <span className="section-label">{`// ${nMargin} · Where the margin goes`}</span>
        <h3 className={styles.blockTitle}>What is left of a {money(aov)} order.</h3>
        <div className={styles.waterfall}>
          {slices.map(s => (
            <div key={s.label} className={styles.waterRow}>
              <span className={styles.waterLabel}>{s.label}</span>
              <span className={styles.waterBar}>
                <span className={styles.waterFill} style={{ width: `${Math.min(100, (s.value / aov) * 100)}%` }} />
              </span>
              <span className={styles.waterValue}>{money(-s.value)}</span>
            </div>
          ))}
          <div className={`${styles.waterRow} ${styles.waterTotal}`}>
            <span className={styles.waterLabel}>Contribution left</span>
            <span className={styles.waterBar}>
              <span className={`${styles.waterFill} ${e.contributionPerOrder < 0 ? styles.waterNeg : styles.waterGood}`} style={{ width: `${Math.min(100, Math.abs(e.contributionPerOrder / aov) * 100)}%` }} />
            </span>
            <span className={styles.waterValue}>{money(e.contributionPerOrder)}</span>
          </div>
        </div>
        {report.margin.map(r => <Row key={r.label} r={r} />)}
      </section>

      <section className={styles.block}>
        <span className="section-label">{`// ${nImplications} · What your margin means`}</span>
        <h3 className={styles.blockTitle}>The part most reports leave out.</h3>
        {report.marginImplications.map((line, i) => (
          <p key={i} className={styles.implication}>{line}</p>
        ))}
      </section>

      {report.channels.length > 0 && (
        <section className={styles.block}>
          <span className="section-label">{`// ${nChannels} · Where the traffic comes from`}</span>
          <h3 className={styles.blockTitle}>How much of this is yours.</h3>
          <p className={styles.blockIntro}>No league table here on purpose. The published figures for channel share disagree too much to grade you against, so these rows read the structure of your mix and what it risks instead.</p>
          {report.channels.map(r => <Row key={r.label} r={r} />)}
        </section>
      )}

      {report.seo && (
        <section className={styles.block}>
          <span className="section-label">{`// ${nSeo} · What search is worth to you`}</span>
          <h3 className={styles.blockTitle}>Authority, and the ground you have not covered.</h3>
          <p className={styles.blockIntro}>
            Measured for {report.seo.domain} against the sites competing for the same keywords.
            Domain Rating and keyword counts come from Ahrefs. The money below comes from your own analytics, never from an estimated traffic figure.
          </p>
          {report.seoRows.map(r => <Row key={r.label} r={r} />)}

          {report.seo.competitors.length > 0 && (
            <div className={styles.compTable}>
              <div className={`${styles.compRow} ${styles.compHead}`}>
                <span>Competing for your keywords</span><span>DR</span><span>Keywords</span>
              </div>
              {report.seo.competitors.map(c => (
                <div key={c.domain} className={styles.compRow}>
                  <span className={styles.compDomain}>{c.domain}</span>
                  <span>{c.domainRating.toFixed(0)}</span>
                  <span>{c.keywords.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          {report.seoImplications.map((line, i) => (
            <p key={i} className={styles.implication}>{line}</p>
          ))}
        </section>
      )}

      {report.swotSynthesis.length > 0 && (
        <section className={styles.block}>
          <span className="section-label">{`// ${nSwot} · Your read against your numbers`}</span>
          <h3 className={styles.blockTitle}>What you told us, tested.</h3>
          {report.swotSynthesis.map((line, i) => (
            <p key={i} className={styles.implication}>{line}</p>
          ))}
        </section>
      )}

      <section className={styles.block}>
        <span className="section-label">{`// ${nPriorities} · What to do, in order`}</span>
        <h3 className={styles.blockTitle}>Priority of action.</h3>
        <p className={styles.blockIntro}>
          Ranked across the five things that grow an ecommerce brand, by what your own numbers say is on the table.
          {topOpportunity && ` The largest single gap in your report is ${topOpportunity.label.toLowerCase()}.`}
        </p>
        <ol className={styles.priorities}>
          {report.priorities.map(p => (
            <li key={p.element} className={styles.priority}>
              <div className={styles.priorityHead}>
                <span className={styles.priorityRank}>{String(p.rank).padStart(2, '0')}</span>
                <div>
                  <span className={styles.priorityElement}>{p.element}</span>
                  <h4 className={styles.priorityHeadline}>{p.headline}</h4>
                </div>
                {p.value ? <span className={styles.priorityValue}>{money(p.value)}<small>/mo</small></span> : null}
              </div>
              <p className={styles.priorityEvidence}>{p.evidence}</p>
              <p className={styles.priorityAction}><strong>Do this:</strong> {p.action}</p>
              {p.confidence === 'needsData' && (
                <p className={styles.priorityFlag}>This one cannot be graded properly from a form. See the limits below.</p>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.block}>
        <span className="section-label">{`// ${nLimits} · What this cannot tell you`}</span>
        <h3 className={styles.blockTitle}>The honest limits.</h3>
        <ul className={styles.limits}>
          {report.limits.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
        <details className={styles.details}>
          <summary>How the numbers were worked out</summary>
          <ul className={styles.limits}>
            {report.assumptions.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </details>
        {report.sourcesUsed.length > 0 && (
          <details className={styles.details}>
            <summary>Every benchmark source used in your report</summary>
            <ul className={styles.limits}>
              {report.sourcesUsed.map(k => (
                <li key={k}>
                  <a href={SOURCES[k].url} target="_blank" rel="noopener noreferrer">{SOURCES[k].name}</a>. {SOURCES[k].period}. {SOURCES[k].sample}.
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className={`${styles.cta} theme-dark`}>
        <span className="section-label">// Next</span>
        <h3 className={styles.blockTitle}>Want this done properly?</h3>
        <p className={styles.blockIntro}>
          This report ran on eleven numbers. A real audit runs on your analytics, your ad accounts, your rankings and your competitors, and it ends with a plan rather than a ranked list. That is the first thing we do as your fractional CMO.
        </p>
        <div className={styles.ctaActions}>
          <CalendlyPopupLink href={calendlyUrl('fractionalCmo', 'Free Ecom Audit')} className="btn-primary">Book a call</CalendlyPopupLink>
          <a href="/services/fractional-cmo" className="btn-ghost">See what a full audit covers</a>
        </div>
      </section>
    </article>
  )
}

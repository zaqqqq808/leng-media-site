import Link from 'next/link'
import ScrollReveal from '@/components/ScrollReveal'
import AuditTool from '@/components/AuditTool'
import JsonLd from '@/components/JsonLd'
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo'
import { SECTORS, sourceOf, CART_ABANDONMENT_ALL, CHECKOUT_COMPLETION } from '@/lib/audit/benchmarks'
import styles from './page.module.css'

export const metadata = pageMetadata({
  title: 'Free Ecommerce Audit Tool: Funnel, Margin and Priorities – Leng Media',
  description: 'Put in your funnel metrics and your costs. Get a report that compares you to your sector, works out your contribution margin and break even ROAS, and ranks what to fix first across all five growth channels.',
  path: '/free-tools/ecommerce-audit',
})

const FAQS = [
  {
    q: 'What does the ecommerce audit actually measure?',
    a: 'Three things together. Your funnel against the published median for your sector, your unit economics including contribution margin and break even ROAS, and your channel mix. It then ranks what to fix first across website and CRO, SEO and AEO, organic social, paid ads, and email and SMS.',
  },
  {
    q: 'What is contribution margin, and why does it matter more than ROAS?',
    a: 'Contribution margin is what is left of an order once the goods, shipping, payment fees, returns and the cost of winning that order are paid. It sets your break even ROAS, which is one divided by your margin before marketing. A brand at 18% margin needs roughly a 5.6x return to stand still, so a campaign at 3x is losing money even though most dashboards would call it a success. Without your own margin, a ROAS target copied from a case study is meaningless.',
  },
  {
    q: 'Where do the benchmarks come from?',
    a: `Each one is named in your report with its source, period and sample. Funnel benchmarks are Littledata's Shopify medians for most sectors, because the sample is Shopify stores and the metrics come from one dataset over one window. Cart abandonment context is Baymard Institute at ${CART_ABANDONMENT_ALL.value}%. Checkout completion is a cross industry range from Contentsquare. Email revenue share is Klaviyo data. Published benchmarks disagree by two to five times depending on methodology, so nothing here is blended silently.`,
  },
  {
    q: 'How accurate is it if I estimate some of the numbers?',
    a: 'The funnel comparison is only as good as the rates you put in, and those are easy to pull exactly from Shopify or GA4. The cost figures tolerate estimates well, because contribution margin moves in bands rather than decimals: being a couple of points out will not change which band you land in or what the report tells you to do first.',
  },
  {
    q: 'Does it check my SEO?',
    a: 'Partly, and only where it can measure rather than guess. Give it your domain and it pulls your Domain Rating and how many keywords you rank for, then compares both against the median of the sites competing for your terms. That tells you whether authority is what is capping your organic growth. It does not do a technical crawl, keyword research, or an AEO verdict on who gets cited in AI answers. Those need work on your real site and search results, not a form.',
  },
  {
    q: 'Do you store what I enter?',
    a: 'Yes. We email you the report and keep your answers so any follow up we send is about your actual numbers rather than generic advice. We do not sell or share the data, and you can ask us to delete it at any time.',
  },
]

export default function EcommerceAudit() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Free Tools', path: '/free-tools' }, { name: 'Ecommerce Audit', path: '/free-tools/ecommerce-audit' }])} />
      <JsonLd data={faqJsonLd(FAQS)} />

      <section className={styles.hero}>
        <div className={styles.heroGrid} />
        <div className={styles.heroScanlines} />
        <div className={styles.heroContent}>
          <p className={styles.sys}><span className={styles.accent}>SYS:</span> FREE TOOL // ECOMMERCE AUDIT</p>
          <h1 className={styles.title}>Audit your<br />own store.</h1>
          <p className={styles.sub}>
            Your funnel against your sector. Your real contribution margin and the ROAS you actually break even at.
            Then a ranked list of what to fix first, and what it is worth.
          </p>
          <p className={styles.heroMeta}>Eleven numbers. No charge. Every benchmark sourced and dated.</p>
        </div>
      </section>

      <section className={styles.toolSection} id="audit">
        <ScrollReveal>
          <span className="section-label">// The audit</span>
          <h2 className="section-title">Start with<br />your numbers.</h2>
          <p className={styles.lede}>
            Most audits either grade the website and ignore the economics, or grade the economics and ignore the website.
            Neither tells you what to do, because the same funnel calls for the opposite action depending on what an order earns you.
            This one reads both, and the channel mix, before it ranks anything.
          </p>
        </ScrollReveal>
        <AuditTool />
      </section>

      <section className={styles.benchSection}>
        <ScrollReveal>
          <span className="section-label">// The benchmarks</span>
          <h2 className="section-title">What good<br />looks like.</h2>
          <p className={styles.lede}>
            The table your report measures you against. A 1.3% conversion rate is strong in furniture and poor in beauty,
            which is why a single cross industry average is worse than no benchmark at all.
          </p>
        </ScrollReveal>
        <ScrollReveal>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Sector</th>
                  <th scope="col">Add to cart</th>
                  <th scope="col">Cart abandoned</th>
                  <th scope="col">Conversion</th>
                  <th scope="col">Order value</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {SECTORS.filter(s => s.id !== 'other').map(s => (
                  <tr key={s.id}>
                    <th scope="row">{s.label}</th>
                    <td>{s.addToCart.toFixed(1)}%</td>
                    <td>{s.cartAbandonment !== undefined ? `${s.cartAbandonment.toFixed(0)}%` : 'not published'}</td>
                    <td>{s.conversion.toFixed(2)}%</td>
                    <td>{s.aovUsd ? `$${s.aovUsd}` : 'not published'}</td>
                    <td className={styles.sourceCell}>{sourceOf(s.funnelSource).name.split(' ')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.notes}>
            <p>
              <strong>Littledata</strong> rows are Shopify medians, {sourceOf('littledataFunnel').period}, {sourceOf('littledataFunnel').sample}.
              Order values are {sourceOf('littledataAov').period}, {sourceOf('littledataAov').sample}, reported in US dollars.
            </p>
            <p>
              <strong>Dynamic Yield</strong> rows cover the sectors Littledata does not break out. Dynamic Yield withdrew its public
              benchmark pages after the Mastercard acquisition, so these were read through secondary sources, and the add to cart
              window is not the same window as the conversion figure. Both caveats are printed in your report.
            </p>
            <p>
              Each metric is an independently calculated median, so the three columns do not multiply out exactly within a row.
              Compare each one to its own benchmark rather than deriving one stage from another. Across all published studies,
              Baymard Institute puts cart abandonment at {CART_ABANDONMENT_ALL.value}%, and abandoning inside the checkout itself
              runs at {100 - CHECKOUT_COMPLETION.high}% to {100 - CHECKOUT_COMPLETION.low}% on Contentsquare data.
            </p>
          </div>
        </ScrollReveal>
      </section>

      <section className={styles.faqSection}>
        <ScrollReveal>
          <span className="section-label">// Questions</span>
          <h2 className="section-title">Before you<br />start.</h2>
        </ScrollReveal>
        <div className={styles.faqs}>
          {FAQS.map((item, i) => (
            <ScrollReveal key={item.q} delay={(Math.min(i + 1, 6)) as 1 | 2 | 3 | 4 | 5 | 6}>
              <details className={styles.faq}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal>
          <p className={styles.back}><Link href="/free-tools">← Back to resources</Link></p>
        </ScrollReveal>
      </section>
    </>
  )
}

import styles from './page.module.css'
import BlobCanvas from '@/components/BlobCanvas'
import Ticker from '@/components/Ticker'
import ScrollReveal from '@/components/ScrollReveal'
import Typewriter from '@/components/Typewriter'
import ClientLogo from '@/components/ClientLogo'
import CalendlyPopupLink from '@/components/CalendlyPopupLink'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import { CALENDLY_INTRO } from '@/lib/calendly'

export const metadata = pageMetadata({
  title: 'Leng Media – Performance Marketing & AI Agency for Ecommerce Brands',
  description: 'London performance marketing agency scaling DTC brands through paid ads, SEO and fractional CMO work, trusted by Nat Geo Traveller and Skin+Me.',
  path: '/',
})

const SERVICES: { num: string; slug: string; name: string; desc: string; href?: string; gold?: boolean; kicker?: string; note?: string }[] = [
  { num:'01', slug:'direct-response',    name:'Paid Ads',           desc:'Meta, Google and ChatGPT ads, with creative that converts and scales.' },
  { num:'02', slug:'cro',               name:'CRO',                 desc:'Product page, checkout and offer testing that turns the traffic you already pay for into more sales.' },
  { num:'03', slug:'seo',               name:'D2C SEO',             desc:'Technical SEO, Google Business Profile and intent-driven growth for ambitious brands.' },
  { num:'04', slug:'organic-growth',    name:'Organic Growth',      desc:'SEO, Google Business Profile, Reddit and forums, clipping and organic content that keep selling after the ads stop.' },
  { num:'05', slug:'lead-generation',   name:'Lead Generation',     desc:'High-quality B2B & B2C prospecting that fills your pipeline.' },
  { num:'06', slug:'website-builds',    name:'Website Design',      desc:'High converting, performance first websites built to grow your brand online.' },
  { num:'07', slug:'fractional-cmo',    name:'Fractional CMO',      desc:'Senior marketing leadership that owns the whole plan, without a full time salary.', gold: true, kicker:'Leadership', note:'For brands doing $100k+ a month' },
  { num:'08', slug:'agency-assist',     name:'White Label',         desc:'We deliver the work for your clients, under your brand and under NDA.', gold: true, kicker:'For agencies', note:'Your clients never see our name' },
]

const CLIENTS = [
  { name: "Barry's Bootcamp",              domain: 'barrysbootcamp.com' },
  { name: 'National Geographic Traveller', domain: 'natgeo.com' },
  { name: 'Ninety Percent',               domain: 'ninetypercent.com' },
  { name: 'Horizon Group',                domain: 'horizongroup.co.uk' },
  { name: 'Haier',                        domain: 'haier.com' },
  { name: 'Skin + Me',                    domain: 'skinandme.com' },
  { name: 'Fox',                          domain: 'fox.com' },
  { name: 'WhichPodcast',                 domain: 'whichpodcast.com' },
  { name: 'Chesneys',                     domain: 'chesneys.co.uk' },
]

const RESOURCES = [
  { name:'GDN Ad Specs Cheat Sheet',             href:'/free-tools/gdn-ad-specs',                                                                           free:true },
  { name:'AI For Ecommerce Cheat Sheet',          href:'https://app.notion.com/p/AI-Cheat-Sheet-for-Ecom-DTC-2e74354e4a8880b8bc20f0e9ad6ba007',             free:true },
  { name:'Ecom Launch Protocol',                  href:'/ecommerce-protocol',                                                                                free:false, paid:true },
  { name:'AI for Ecom SKOOL',                     href:'https://www.skool.com/ai-for-ecommerce-8645',                                                free:false, paid:true },
]

export default function Home() {
  return (
    <>
      {/* ── HERO ── */}
      <section className={`${styles.hero} theme-dark`}>
        <div className={styles.heroGrid} />
        <div className={styles.heroScanlines} />
        <div className={styles.heroVignette} />
        <div className={styles.heroContent}>
          <h1>
            <span className={styles.heroLine1}>We scale</span>
            <span className={styles.heroLine2}>BRANDS.</span>
          </h1>
          <div className={styles.heroDivider} />
          <p className={styles.heroPrompt}>&gt; a track record of:</p>
          <Typewriter />
          <p className={styles.heroTagline}>One of the fastest growing performance marketing agencies for ambitious brands. Human strategy, modern tools.</p>
          <div className={styles.heroCtas}>
            <CalendlyPopupLink href={`${CALENDLY_INTRO}?utm_campaign=Homepage+Hero`} className="btn-primary">Let&apos;s Talk</CalendlyPopupLink>
            <Link href="#services" className="btn-ghost">Explore services <span>→</span></Link>
          </div>
          <p className={styles.heroNote}><span className={styles.heroNoteDot} aria-hidden="true" />We only take on a few new clients each month.</p>
        </div>
        <div className={styles.blobWrap}><BlobCanvas /></div>
        <div className={styles.heroFade} />
      </section>

      {/* ── CLIENTS ── */}
      <section className={styles.clients}>
        <ScrollReveal style={{marginBottom:36}}>
          <span className="section-label">// 01 · Trusted by</span>
        </ScrollReveal>
        <ScrollReveal delay={2}>
          <div className={styles.clientGrid}>
            {CLIENTS.map(c => (
              <div key={c.name} className={styles.clientLogo} data-domain={c.domain}>
                <ClientLogo name={c.name} domain={c.domain} />
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* ── TICKER ── */}
      <Ticker />

      {/* ── SERVICES ── */}
      <section className={styles.services} id="services">
        <ScrollReveal className={styles.servicesHeader}>
          <div>
            <span className="section-label">// 02 · What we do</span>
            <h2 className={styles.servicesTitle}>Our services.</h2>
          </div>
          <p className={styles.servicesSub}>Why are brands leaving bigger agencies for us? You deal directly with the people doing the work, not an account manager.</p>
        </ScrollReveal>
        <ScrollReveal>
          <ol className={styles.svcList}>
            {SERVICES.filter(s => !s.gold).map(s => (
              <li key={s.slug}>
                <Link href={s.href ?? `/services/${s.slug}`} className={styles.svcRow}>
                  <span className={styles.svcNum}>{s.num}</span>
                  <span className={styles.svcName}>{s.name}</span>
                  <span className={styles.svcDesc}>{s.desc}</span>
                  <span className={styles.svcArrow} aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </ScrollReveal>
        <div className={styles.svcPanels}>
          {SERVICES.filter(s => s.gold).map((s, i) => (
            <ScrollReveal key={s.slug} delay={(i + 1) as 1|2}>
              <Link href={s.href ?? `/services/${s.slug}`} className={`${styles.svcPanel} ${s.slug === 'fractional-cmo' ? styles.svcPanelCmo : styles.svcPanelAgency}`}>
                <span className={styles.svcPanelTop}>
                  <span>{s.num}</span>
                  <span>{s.kicker}</span>
                </span>
                <span className={styles.svcPanelName}>{s.name}</span>
                <span className={styles.svcPanelDesc}>{s.desc}</span>
                <span className={styles.svcPanelFoot}>
                  <span>{s.note}</span>
                  <span className={styles.svcPanelArrow} aria-hidden="true">→</span>
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ── STATS ── */}
      <section className={styles.stats}>
        <ScrollReveal>
          <span className="section-label">// 03 · Track record</span>
          <h2 className={styles.statsTitle}>Some numbers we&apos;re proud of.</h2>
        </ScrollReveal>
        <div className={styles.statsGrid}>
          <ScrollReveal className={styles.statHero}>
            <span className={styles.statHeroKicker}>The big one</span>
            <span className={styles.statHeroNum}>90%<em>+</em></span>
            <span className={styles.statHeroLabel}>Client retention rate</span>
            <span className={styles.statHeroNote}>Brands that start with us stay with us.</span>
          </ScrollReveal>
          {[
            { n: '0→6', s: 'fig', l: 'Brands grown from zero to six figures a month' },
            { n: '7→8', s: 'fig', l: 'Seven figure brands grown to eight figures a year' },
            { n: '$40', s: 'M+', l: 'In ad spend managed' },
            { n: '14+', s: 'yrs', l: 'Years of industry experience' },
          ].map((st, i) => (
            <ScrollReveal key={st.l} className={styles.stat} delay={(i + 1) as 1|2|3|4}>
              <span className={styles.statNum}>{st.n}<em>{st.s}</em></span>
              <span className={styles.statLabel}>{st.l}</span>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ── RESOURCES ── */}
      <section className={styles.resources} id="resources">
        <ScrollReveal className={styles.resourcesLeft}>
          <span className="section-label">// 04 · Resources</span>
          <h2 className="section-title">Free growth<br />tools.</h2>
          <p className={styles.resourcesSub}>Strategies &amp; templates used by our top-performing clients. No gatekeeping — this is just us showing how we think.</p>
          <Link href="/free-tools" className="btn-primary" style={{marginTop:36,display:'inline-block'}}>Access All Tools</Link>
        </ScrollReveal>
        <div className={styles.resourcesItems}>
          {RESOURCES.map(r=>(
            <Link key={r.name} href={r.href} className={styles.resourceRow}>
              <span className={styles.resourceName}>{r.name}</span>
              <span className={`${styles.resourceBadge} ${r.free ? styles.badgeFree : r.paid ? styles.badgePaid : styles.badgeSoon}`}>{r.free ? 'Free' : r.paid ? 'Paid ↗' : 'Coming Soon'}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`${styles.cta} theme-dark`} id="contact">
        <ScrollReveal>
          <span className="section-label">// 05 · Get in touch</span>
          <h2 className="section-title">Want to <em>chat?</em></h2>
          <p className={styles.ctaSub}>We only take on a few new clients each month. Book a call before this month&apos;s spots go.</p>
          <CalendlyPopupLink href={`${CALENDLY_INTRO}?utm_campaign=Homepage+Footer`} className="btn-primary" style={{fontSize:12,padding:'18px 52px'}}>Book a Call</CalendlyPopupLink>
        </ScrollReveal>
      </section>
    </>
  )
}

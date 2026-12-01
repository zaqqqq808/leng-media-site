import { Suspense } from 'react'
import ScrollReveal from '@/components/ScrollReveal'
import ContactForm from '@/components/ContactForm'
import BookingTopics from '@/components/BookingTopics'
import styles from './page.module.css'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Business Enquiry – Leng Media',
  description: 'Book a discovery call with the Leng Media team. Tell us about your goals and we\'ll show you how we can help.',
  path: '/business-enquiry',
})

export default function BusinessEnquiry() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroGrid} />
        <div className={styles.heroScanlines} />
        <div className={styles.heroContent}>
          <p className={styles.sys}><span className={styles.accent}>SYS:</span> ENQUIRY.LENG.MEDIA // INITIALISING</p>
          <h1 className={styles.title}>Let&apos;s talk.</h1>
        </div>
      </section>

      <section className={styles.body}>
        {/* Book a call */}
        <ScrollReveal className={styles.optionRow}>
          <div className={styles.optionLabel}>
            <span className="section-label">// Option 01</span>
            <h2 className={styles.optionTitle}>Book a call</h2>
            <p className={styles.optionDesc}>Pick what you want to talk about and choose a time. A focused 30-minute conversation about your goals and how we can help.</p>
          </div>
          <div className={styles.calendarSide}>
            <BookingTopics />
          </div>
        </ScrollReveal>

        <div className={styles.rowDivider} />

        {/* Send a message */}
        <ScrollReveal className={styles.optionRow} delay={2}>
          <div className={styles.optionLabel}>
            <span className="section-label">// Option 02</span>
            <h2 className={styles.optionTitle}>Send a message</h2>
            <p className={styles.optionDesc}>Prefer to write? Leave us a message and we&apos;ll get back to you within 72 hours.</p>
          </div>
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
        </ScrollReveal>
      </section>
    </>
  )
}

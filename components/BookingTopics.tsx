import CalendlyPopupLink from './CalendlyPopupLink'
import { BOOKING_TOPICS, calendlyUrl } from '@/lib/calendly'
import styles from './BookingTopics.module.css'

/**
 * "What do you want to discuss" chooser. Each option opens the Calendly
 * event for that topic, with the topic tagged on the URL either way, so a
 * booking is identifiable even while an event falls back (see lib/calendly).
 */
export default function BookingTopics() {
  return (
    <div className={styles.wrap}>
      <span className={styles.prompt}>What do you want to discuss?</span>
      <ul className={styles.grid}>
        {BOOKING_TOPICS.map(topic => (
          <li key={topic.key}>
            <CalendlyPopupLink
              href={calendlyUrl(topic.key, topic.label)}
              className={styles.card}
            >
              <span className={styles.label}>{topic.label}</span>
              <span className={styles.blurb}>{topic.blurb}</span>
              <span className={styles.arrow} aria-hidden="true">↗</span>
            </CalendlyPopupLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

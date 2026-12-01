// Every Calendly link the site uses, in one place.
//
// Calendly serves a "This Calendly URL is not valid" page (with a 200) for an
// event type that does not exist, so a wrong slug here is a silently dead CTA.
// That is exactly what happened to leng-media-intro-call: it was linked from 17
// places while the event itself was gone.
//
// So each event carries a `live` flag. Only flip one to true once the event
// type actually exists in Calendly. Anything not live falls back to the one
// event we know works, with the topic still tagged on the URL, so a visitor
// always lands on a real booking page.

const BASE = 'https://calendly.com/zaq-lengmedia'

export interface CalendlyEvent {
  slug: string
  /** True only when this event type exists in Calendly. Verify before flipping. */
  live: boolean
}

export const EVENTS = {
  /** The one event confirmed active. Everything else falls back to it. */
  websiteBuild: { slug: 'website-build-discovery-call', live: true },
  /**
   * General intro call, 60 min. The event still exists in Calendly but is
   * switched OFF, which is why the link went dead. Turn it back on in
   * Calendly, then flip this to true and the site-wide CTAs return to it.
   */
  intro: { slug: 'leng-media-intro-call', live: false },
  /* The calls worth preparing for. Create each in Calendly, then flip to true.
     Setup text and booking questions: Templates/calendly-call-setup.md */
  ecomLaunch: { slug: 'ecom-launch-call', live: false },
  seoAeo: { slug: 'seo-aeo-call', live: false },
  paidAds: { slug: 'paid-ads-call', live: false },
  leadGeneration: { slug: 'lead-generation-call', live: false },
  aiSolutions: { slug: 'ai-solutions-call', live: false },
  fractionalCmo: { slug: 'fractional-cmo-call', live: false },
} satisfies Record<string, CalendlyEvent>

export type EventKey = keyof typeof EVENTS

const FALLBACK: EventKey = 'websiteBuild'

/** The booking URL for an event, falling back while the event does not exist. */
export function calendlyUrl(key: EventKey, campaign?: string): string {
  const event = EVENTS[key]
  const slug = event.live ? event.slug : EVENTS[FALLBACK].slug
  const url = `${BASE}/${slug}`
  return campaign ? `${url}?utm_campaign=${encodeURIComponent(campaign)}` : url
}

/** The general enquiry call, used by every "Book a call" CTA site-wide. */
export const CALENDLY_INTRO = calendlyUrl('intro')

/** The website build discovery call. */
export const CALENDLY_WEBSITE = calendlyUrl('websiteBuild')

export interface BookingTopic {
  key: EventKey
  label: string
  blurb: string
}

/** The "what do you want to discuss" options on the enquiry page. */
export const BOOKING_TOPICS: BookingTopic[] = [
  { key: 'ecomLaunch', label: 'Ecom launch', blurb: 'Getting a new store open and selling.' },
  { key: 'paidAds', label: 'Paid ads', blurb: 'Google and Meta, run for profit not ROAS.' },
  { key: 'seoAeo', label: 'SEO and AEO', blurb: 'Google rankings and being cited by AI.' },
  { key: 'leadGeneration', label: 'Lead generation', blurb: 'Pay per lead. No management fee.' },
  { key: 'aiSolutions', label: 'AI solutions', blurb: 'Chatbots, agents and automation.' },
  { key: 'fractionalCmo', label: 'Fractional CMO', blurb: 'For brands over $100k a month.' },
  { key: 'websiteBuild', label: 'A new website', blurb: 'Design, build, CRO and speed.' },
  { key: 'intro', label: 'Something else', blurb: 'Not sure where it fits? Start here.' },
]

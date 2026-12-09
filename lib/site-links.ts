// Site-wide link lists shared by the nav menu and the footer.
// Anchor text is the keyword each page targets, which is also what
// Google reads as a signal of what the linked page is about.

export interface SiteLink {
  label: string
  href: string
  /** Plain name for the nav menu. The footer keeps the keyword label. */
  navLabel?: string
}

export const SERVICE_LINKS: SiteLink[] = [
  { label: 'Ecommerce Paid Media Agency', navLabel: 'Paid Ads', href: '/services/direct-response' },
  { label: 'Ecommerce CRO Agency', navLabel: 'CRO', href: '/services/cro' },
  { label: 'Ecommerce SEO Agency', navLabel: 'D2C SEO', href: '/services/seo' },
  { label: 'Organic Growth Agency', navLabel: 'Organic Growth', href: '/services/organic-growth' },
  { label: 'Reddit Marketing Agency', navLabel: 'Reddit Marketing', href: '/forum-marketing-agency' },
  { label: 'Lead Generation Agency', navLabel: 'Lead Generation', href: '/services/lead-generation' },
  { label: 'Ecommerce Web Design', navLabel: 'Website Design', href: '/services/website-builds' },
  { label: 'Fractional CMO Services', navLabel: 'Fractional CMO', href: '/services/fractional-cmo' },
  { label: 'White Label Marketing', navLabel: 'White Label', href: '/services/agency-assist' },
]

export const RESOURCE_LINKS: SiteLink[] = [
  { label: 'Blog', href: '/blog' },
  { label: 'Free Growth Tools', href: '/free-tools' },
  { label: 'Free Ecommerce Audit Tool', href: '/free-tools/ecommerce-audit' },
  { label: 'AI for Ecommerce Cheat Sheet', href: '/free-tools/ai-cheat-sheet' },
  { label: 'GDN Ad Specs Cheat Sheet', href: '/free-tools/gdn-ad-specs' },
  { label: 'PPC AI Skills for Claude', href: '/free-tools/ppc-ai-skills' },
]

export const COURSE_LINKS: SiteLink[] = [
  { label: 'The Ecommerce Protocol', href: '/ecommerce-protocol' },
  { label: 'AI for Ecommerce Course', href: '/ai-course' },
  { label: 'AI Software Tutorials', href: '/ai-software-tutorials' },
]

export const COMPANY_LINKS: SiteLink[] = [
  { label: 'Business Enquiry', href: '/business-enquiry' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Cookie Policy', href: '/cookies' },
]

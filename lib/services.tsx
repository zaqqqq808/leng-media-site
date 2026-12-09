import Link from 'next/link'
import { calendlyUrl, type EventKey } from '@/lib/calendly'

// Service page copy and config. Read by /services/[slug] and the sitemap.

export interface Service {
  num: string
  name: string
  /** The Calendly event this service's calls book into. See lib/calendly. */
  call: EventKey
  metaTitle?: string
  tagline: string
  metaDescription: string
  description: React.ReactNode[]
  /** A plain answer to the main question buyers search, shown under the overview. */
  definition?: { question: string; answer: string[] }
  outcomes: string[]
  /** Render the deliverables list as its own section near the foot of the page. */
  outcomesAtEnd?: boolean
  related: string[]
  /** Guides and tools to link from the service page ("Further reading"). */
  reading?: { label: string; href: string }[]
  descriptionHighlights?: string[]
  proof?: {
    funnelTagline: string
    statsLabel: string
    stats: { label: string; value: string; sub: string }[]
    proofImage?: string
  }
  /** Optional heading shown above the showcase blocks. */
  showcaseIntro?: { label: string; heading: string; intro: string }
  showcase?: {
    imageRevamp?: {
      before: string
      after: string
      heading: string
      copy: string
    }
    chatbot?: {
      image?: string
      heading: string
      copy: string
    }
    agents?: {
      image?: string
      heading: string
      copy: string
    }
  }
  portfolio?: {
    projects: {
      /** Card heading. The brand name only shows once the card is opened. */
      industry: string
      /** One key feature we built, shown under the industry on the card. */
      feature: string
      name: string
      /** Omit until the site is live; urlLabel then shows as plain text. */
      url?: string
      urlLabel: string
      /** One sentence: who they are and what they needed. */
      brief: string
      /** Two to four short points on what we did. */
      work: string[]
      desktopImg: string
      mobileImg: string
    }[]
  }
  websiteFaq?: { q: string; a: string }[]
  offer?: {
    heading: string
    /** Lead line under the heading. Used with `steps`. */
    intro?: string
    /** Numbered run-through of the engagement. Replaces what/time/risk. */
    steps?: { num: string; title: string; body: string }[]
    what?: string
    time?: string
    risk?: string
    qualifier?: string
    ctaLabel: string
    ctaHref: string
  }
  seoPillars?: {
    pillars: {
      num: string
      title: string
      body: string
      items?: string[]
    }[]
    proofImages?: { src: string; alt: string; label: string; caption: string; width: number; height: number }[]
  }
  /** Opening audit: the four charts we build before touching a channel. */
  audit?: {
    label: string
    heading: string
    intro: string
    funnel: {
      note: string
      heading: string
      steps: { label: string; count: string; pct: string; drop: string }[]
      caption: string
    }
    margin: {
      note: string
      heading: string
      /** Values must be money strings that add up to the whole order. */
      segments: { label: string; value: string; good?: boolean }[]
      caption: string
    }
    profit: {
      note: string
      heading: string
      /** pct is bar length against the biggest row in the panel, 0 to 100. */
      centres: {
        label: string
        rows: { label: string; value: string; pct: number; negative?: boolean; cost?: boolean }[]
      }[]
      footer: string
      caption: string
    }
    swot: {
      note: string
      heading: string
      cells: { key: string; title: string; line: string }[]
      caption: string
    }
    tilesLabel: string
    tiles: { key: string; title: string; line: string }[]
    close: string
  }
  /** The five growth levers, with the compounding calculator. */
  levers?: {
    label: string
    heading: string
    intro: string
    items: {
      name: string
      /** Icon key drawn by GrowthStack. */
      icon: 'web' | 'search' | 'social' | 'ads' | 'email'
      /** Which part of the revenue equation this lever moves. */
      moves: string
      summary: string
      plays: string[]
    }[]
    close: string[]
  }
  /** Short feature sections: copy on the left, key points on the right. */
  spotlights?: { id?: string; label: string; heading: string; copy: string[]; points: string[] }[]
  /** Screenshot-led case study shown after the overview. */
  caseStudy?: {
    /** Defaults to "// Case study". */
    label?: string
    /** 'grid' condenses the shots into squares instead of a long scroll. */
    layout?: 'grid'
    /** Render inside the showcase section instead of as its own section. */
    inShowcase?: boolean
    /** Small label shown above the heading when inShowcase. */
    showcaseLabel?: string
    heading: string
    intro: string
    items: { label: string; caption: string; src: string; alt: string; width: number; height: number }[]
    result: string
  }
}

export const SERVICES: Record<string, Service> = {
  'direct-response': {
    num: '01',
    call: 'paidAds',
    name: 'Ecommerce Paid Media Agency',
    metaTitle: 'Ecommerce Paid Media Agency | PPC, Meta & Google Ads',
    tagline: 'The paid media agency for ecommerce brands that fixes your funnel first, then drives consistent positive ROAS across Meta, Google, TikTok, display and AI ads.',
    metaDescription: 'Leng Media is an ecommerce paid media and PPC agency running Meta, Google, TikTok, display and ChatGPT ads for Shopify and DTC brands in the USA and UK.',
    description: [
      'We fix the funnel first. Most agencies will happily take your money and drive traffic to a site that converts at 0.3%. We refuse to do that. Before a penny is spent on ads, we audit and improve your user experience by moving key purchase drivers above the fold, implementing reviews, FAQs and clear guarantees, and simplifying the path to purchase.',
      "We don't identify as a \"Facebook Agency\" or a \"PPC Agency.\" We identify as a Revenue Agency. We go where your customers are: Meta, TikTok, Google, or wherever the data points. We fit the platform to the strategy, not the other way around. Whether it's DTC, Ecom or Lead Generation, we'll have the answer.",
    ],
    outcomes: ['Pre campaign landing page audit & CRO','Meta, Google, TikTok & display ads management','Creative strategy, production briefs & AI image revamping','Rapid A/B testing to find winners fast','Monthly performance reporting'],
    offer: {
      heading: 'We’ll tear down your ad account before you pay us a penny.',
      what: 'A recorded video teardown of your ad account and funnel: what’s wasting spend, what’s capping ROAS, and exactly what we’d fix first.',
      time: 'Delivered within 48 hours.',
      risk: 'Free. No call required. Keep the video and fix it yourself if you’d rather.',
      qualifier: 'For brands actively running paid traffic. Limited spots each month.',
      ctaLabel: 'Get Your Free Teardown →',
      ctaHref: '/business-enquiry',
    },
    related: ['lead-generation', 'seo', 'website-builds'],
    showcase: {
      imageRevamp: {
        before: '/ai-before.png',
        after: '/ai-after.jpg',
        heading: 'AI Product Image Revamping',
        copy: 'Ads live and die on the creative. We take your existing product photography and turn it into campaign-ready imagery with AI: new scenes, new angles, new seasons, without booking a shoot. You get more creative to test every month, for a fraction of the cost of a reshoot. Drag the slider to see the difference.',
      },
    },
    spotlights: [
      {
        id: 'chatgpt-ads',
        label: '// ChatGPT Ads',
        heading: 'Ads inside ChatGPT, while the channel is still cheap.',
        copy: [
          'ChatGPT now shows sponsored results when people ask it what to buy. These ads run through OpenAI and reach buyers in the middle of making a decision. Few brands are advertising there yet, so the cost per acquisition is a fraction of what it will be once everyone arrives.',
          'We run it like any other channel: separate campaigns for each stage of the buying journey, matched to the questions people actually ask, and judged on margin, not clicks.',
        ],
        points: [
          'Campaigns through the OpenAI ads platform',
          'Questions and prompts mapped to each funnel stage',
          'Ad copy and creative built and tested with AI',
          'Reported alongside Meta, TikTok and Google in one view',
        ],
      },
    ],
    reading: [
      { label: 'Free GDN ad specs cheat sheet', href: '/free-tools/gdn-ad-specs' },
      { label: 'PPC AI skills for Claude', href: '/free-tools/ppc-ai-skills' },
    ],
    proof: {
      funnelTagline: 'Platform Agnostic. Result Obsessed.',
      statsLabel: '// Real Results · May–Jun 2025',
      stats: [
        { label: 'Campaign ROAS', value: '3.59×', sub: '90 purchases · £1,450 spend' },
        { label: 'Revenue Returned', value: '£5,209', sub: 'From a single campaign' },
        { label: 'Best Ad Set ROAS', value: '4.74×', sub: 'Website purchases' },
        { label: 'Lowest CPA', value: '£16.11', sub: 'Per website purchase' },
      ],
      proofImage: '/roas-proof.png',
    },
  },
  'cro': {
    num: '02',
    call: 'intro',
    name: 'Ecommerce CRO Agency',
    metaTitle: 'Ecommerce CRO Agency | Shopify Conversion Rate Optimisation',
    tagline: 'Conversion rate optimisation for Shopify and D2C brands in the USA and UK. More sales from the traffic you already pay for.',
    metaDescription: 'Leng Media is an ecommerce CRO agency for Shopify and D2C brands: product page and checkout optimisation, split testing and heat map reviews that lift conversion rate.',
    description: [
      'Most brands try to fix slow sales by buying more traffic. Usually the cheaper fix is the store itself: product pages that bury the reasons to buy, a checkout with too many steps, an offer that gives nobody a reason to act today. Lift conversion rate from 1% to 1.5% and every channel you run gets 50% more sales on the same spend.',
      'We start with the numbers, not opinions. Analytics, heat maps and session recordings show where people drop out, then we fix the biggest leaks first and split test the changes so you know what actually moved revenue. Take CRO on its own, or alongside our paid ads, SEO and website work.',
    ],
    outcomes: [
      'Full funnel audit from landing page to order confirmation',
      'Heat maps and session recordings on real mobile traffic',
      'Product page rebuilds: imagery, proof, objections, delivery promise',
      'Checkout fixes: fields, payment methods, wallets and guest checkout',
      'Offer testing: bundles, thresholds, upsells and gifting',
      'Weekly split tests, with a monthly report on what moved revenue',
    ],
    caseStudy: {
      label: '// Real results',
      heading: 'Conversion rate from 0.35% to 1.75% in a year.',
      intro: 'No extra traffic, just more of it converting, one leak at a time.',
      items: [
        {
          label: '// Conversion rate · Jan to Dec 2026',
          caption: 'An ecommerce client over twelve months: 0.35% in January, 1.75% by December. Five times the sales from every visit they paid for.',
          src: '/cro-conversion-rate-2026.png',
          alt: 'Conversion rate over time climbing from 0.35% in January to 1.75% in December 2026',
          width: 564, height: 363,
        },
        {
          label: '// Conversion rate · Jan to Aug 2026',
          caption: 'Ayla Property over eight months: weekly split testing and heat map reviews took conversion rate from 0.2% to 1.1%.',
          src: '/conversion-rate-growth.png',
          alt: 'Conversion rate climbing steadily from 0.2% in January to 1.1% by August after weekly split testing and CRO work',
          width: 1744, height: 902,
        },
      ],
      result: 'Every channel they ran got cheaper per sale, because the site stopped wasting the visits they paid for.',
    },
    spotlights: [
      {
        id: 'what-we-test',
        label: '// What we test',
        heading: 'Product pages, checkout, then the offer.',
        copy: [
          'We work in the order that pays back fastest. Product pages first, because that is where most buyers decide. Then checkout, where people who already want to buy still leave. Then the offer, which beats design changes more often than anyone expects.',
        ],
        points: [
          'Key reasons to buy moved above the fold on mobile',
          'Reviews, guarantees and delivery dates where the doubt is',
          'Fewer checkout steps and the payment methods buyers expect',
          'Free shipping thresholds, bundles and upsells that lift order value',
        ],
      },
    ],
    offer: {
      heading: 'Your store’s biggest conversion leaks, on video, free.',
      what: 'A recorded CRO audit of your product pages and checkout: where buyers drop out, why, and the first three fixes we would test.',
      time: 'Delivered within 72 hours.',
      risk: 'Free. No call required. Run the fixes yourself if you’d rather.',
      qualifier: 'For Shopify and ecommerce stores with steady traffic. Limited audits each month.',
      ctaLabel: 'Get Your Free CRO Audit →',
      ctaHref: '/business-enquiry',
    },
    related: ['direct-response', 'website-builds', 'seo'],
  },
  'seo': {
    num: '03',
    call: 'seoAeo',
    name: 'Ecommerce & Shopify SEO Agency',
    metaTitle: 'Ecommerce & Shopify SEO Agency for D2C Brands',
    tagline: 'The ecommerce SEO agency for Shopify and D2C brands in the USA and UK. Based in London. We rank you for the searches where people are ready to buy, grow organic revenue, and get your brand cited by AI.',
    metaDescription: 'Leng Media is an ecommerce and Shopify SEO agency in London for D2C brands in the USA and UK: technical SEO, collection pages, link building and AI search.',
    description: [
      'Ecommerce SEO is not the same as regular SEO. For a Shopify store or DTC brand, the pages that drive revenue are your collection pages and product pages. Informational blog content sits at the top of the funnel, and in 2026 AI has already taken that territory. We focus entirely on transactional keywords where people are ready to buy. That is where rankings convert directly into revenue.',
      'We cover the full stack: technical SEO, collection and product page optimisation, and link building that actually moves domain authority. We research and identify relevant contacts in your industry, create genuinely linkable assets worth pointing to, and build authority through editorial outreach and digital PR. The result is a site that earns trust over time and compounds in organic traffic.',
      <>Search is no longer just Google. ChatGPT, Gemini and Perplexity build their answers from what people say on Reddit, Quora and other forums, so a brand nobody discusses rarely gets recommended. Our <Link href="/forum-marketing-agency" style={{color:'var(--neon)',textDecoration:'underline'}}>Reddit and forum marketing</Link> service puts your brand into those conversations, and it is one of the fastest ways to get cited by AI. It works alongside SEO or as a standalone service.</>,
    ],
    outcomes: [
      'Technical SEO audit, crawl fixes and Core Web Vitals optimisation',
      'Keyword strategy focused on mid and bottom of funnel buyer intent',
      'Competitor gap analysis: find where you can rank fast',
      'Link building: finding relevant contacts, creating linkable assets, editorial outreach',
      'Generative Engine Optimisation (GEO): get cited by ChatGPT and Perplexity',
      'Reddit and forum presence, the sources AI answers cite most',
      'Google Business Profile setup, optimisation and review management',
      'Monthly reporting tied to organic revenue, not just keyword rankings',
    ],
    offer: {
      heading: 'Your store’s 10 biggest SEO leaks, on video, free.',
      what: 'A personal video teardown of your store: the technical issues, content gaps and quick wins costing you organic revenue.',
      time: 'Delivered within 72 hours.',
      risk: 'Free. No call required. The findings are yours either way.',
      qualifier: 'For Shopify and ecommerce stores. Limited audits each month.',
      ctaLabel: 'Get Your Free Teardown →',
      ctaHref: '/business-enquiry',
    },
    related: ['website-builds', 'direct-response', 'agency-assist'],
    spotlights: [
      {
        id: 'google-business-profile',
        label: '// Google Business Profile',
        heading: 'Your Google Business Profile is your other homepage.',
        copy: [
          'For any brand with a showroom, stockists or a local service area, the Business Profile is often the first thing a buyer sees, before your website. It decides whether you appear in the map pack and in Google\u2019s AI answers for nearby searches, and it costs nothing. Most profiles are half filled in and never touched again.',
        ],
        points: [
          'Categories chosen against the competitors who outrank you',
          'Services, products, hours and photos filled in completely',
          'Regular posts so the profile never looks abandoned',
          'A steady flow of reviews, every one answered',
        ],
      },
    ],
    reading: [
      { label: 'Reddit and forum marketing: the forums ranked by audience income', href: '/forum-marketing-agency' },
      { label: 'How to start an ecommerce business in 2026', href: '/blog/how-to-start-an-ecommerce-business' },
      { label: 'How to start dropshipping (an honest guide)', href: '/blog/how-to-start-dropshipping' },
    ],
    seoPillars: {
      proofImages: [
        {
          src: '/gsc-search-performance.png',
          alt: 'Google Search Console: clicks and impressions climbing over 3 months',
          label: '// Google Search Console · 3 months',
          caption: 'Ayla Property, three months after their new site went live: 6.28K clicks and 448K impressions, still climbing week over week.',
          width: 1818, height: 865,
        },
        {
          src: '/gsc-wordpress-switch.png',
          alt: 'Google Search Console clicks and impressions climbing after switching from WordPress to a custom build',
          label: '// Google Search Console · 6 months',
          caption: 'We were already running Ayla Property’s SEO on WordPress. When we moved them to a custom Next.js build in May, clicks and impressions jumped again: the platform was the bottleneck, not the strategy.',
          width: 2222, height: 944,
        },
      ],
      pillars: [
        {
          num: '01',
          title: 'Technical SEO',
          body: 'The foundation everything else is built on. Crawl errors, slow load times, duplicate content from faceted navigation, broken internal links or indexation issues will silently kill your rankings regardless of how strong your content is. We run a full technical audit and fix every issue first: Core Web Vitals, schema markup, canonical tags, sitemap health and crawl budget optimisation.',
        },
        {
          num: '02',
          title: 'Collection and Product Page SEO',
          body: 'For ecommerce brands, collection pages are where organic revenue lives. Most SEO agencies optimise blog content. We optimise the pages that actually convert. We target transactional keywords with high buyer intent, strengthen on page signals, and build internal linking structures that push authority to the pages that drive sales. AI has taken the top of the funnel. We win the bottom.',
        },
        {
          num: '03',
          title: 'Competitor Intelligence',
          body: 'We map exactly where your competitors are winning: which keywords they rank for, which sites link to them, and which gaps in their coverage you can exploit quickly. Every strategy we build is informed by what is already working in your niche. We do not guess. We reverse engineer rankings that exist and find you the fastest path to the same results.',
        },
        {
          num: '04',
          title: 'Link Building and GEO',
          body: 'Most ecommerce link building is ignored or handed to someone buying cheap links that actively damage your domain. We research relevant contacts, create genuinely linkable assets and earn authority through editorial outreach, guest posting and digital PR. We also apply Generative Engine Optimisation so your brand gets cited when AI tools generate recommendations in your category.',
        },
      ],
    },
  },
  'organic-growth': {
    num: '04',
    call: 'intro',
    name: 'Organic Growth Agency',
    metaTitle: 'Organic Growth Agency | SEO, Reddit, Google Business Profile & Content',
    tagline: 'Growth that doesn’t stop the day you stop paying for ads. Search, Google Business Profile, Reddit and forums, clipping and organic content, run as one system.',
    metaDescription: 'Leng Media is an organic growth agency for DTC brands: ecommerce SEO, Google Business Profile, Reddit and forum marketing, clipping and organic content that drive sales and AI citations.',
    description: [
      'Paid ads rent attention. Organic growth owns it. Every ranking, review, thread, clip and post we put out keeps working after it goes live: it gets found on Google, it gets quoted by ChatGPT and Claude when buyers ask for a recommendation, and it gives your ads warmer audiences to retarget.',
      'We run the channels together because they feed each other. Search data tells us what buyers want. A founder answer on Reddit becomes a clip. A clip that takes off becomes a post. The questions people argue about in the comments become the next page we rank. One system, built around the questions your buyers are already asking.',
      'Everything is done in the open. We post from named, disclosed accounts, we follow every community’s rules, and we never buy links, upvotes, views or reviews. It is slower than faking it, and it is the only version that lasts.',
    ],
    outcomes: [
      'Ecommerce SEO on the collection and product pages that drive revenue',
      'Google Business Profile set up, filled in and kept active, with every review answered',
      'Reddit and forum presence on the five communities that matter in the UK and US',
      'Short form clips cut from your founder, podcast and customer content',
      'Organic content and UGC for TikTok, Instagram and YouTube Shorts',
      'One monthly plan across every channel, built from real buyer questions',
      'Tracking for organic revenue and AI mentions, not just views and rankings',
      'Disclosed accounts only. No bought links or engagement, ever',
    ],
    caseStudy: {
      label: '// Real results',
      heading: 'Organic clicks, straight from Google Search Console.',
      intro: 'Ayla Property: SEO, a faster site and steady content, with no ad spend behind the clicks.',
      items: [
        {
          label: '// Google Search Console · 3 months',
          caption: 'Three months after their new site went live: 6.28K clicks and 448K impressions, still climbing week over week.',
          src: '/gsc-search-performance.png',
          alt: 'Google Search Console: clicks and impressions climbing over 3 months',
          width: 1818, height: 865,
        },
        {
          label: '// Google Search Console · 6 months',
          caption: 'Moving them from WordPress to a custom Next.js build in May made clicks and impressions jump again: the platform was the bottleneck, not the strategy.',
          src: '/gsc-wordpress-switch.png',
          alt: 'Google Search Console clicks and impressions climbing after switching from WordPress to a custom build',
          width: 2222, height: 944,
        },
      ],
      result: 'Every one of those visits arrived without a click cost, and keeps arriving.',
    },
    spotlights: [
      {
        id: 'search',
        label: '// Search',
        heading: 'Rank where people are ready to buy.',
        copy: [
          'For a Shopify store or DTC brand, the pages that make money are collection and product pages. AI has already taken most top of funnel blog traffic, so we go after the transactional searches where a ranking turns straight into revenue, then build the authority to hold it.',
        ],
        points: [
          'Technical fixes first: crawl errors, Core Web Vitals, schema',
          'Collection and product pages built around buyer intent',
          'Competitor gaps where you can rank fast',
          'Links earned through outreach and digital PR, never bought',
        ],
      },
      {
        id: 'google-business-profile',
        label: '// Google Business Profile',
        heading: 'Your Google Business Profile is your other homepage.',
        copy: [
          'For any brand with a showroom, stockists or a local service area, the Business Profile is often the first thing a buyer sees, before your website. It decides whether you appear in the map pack and in Google’s AI answers for nearby searches, and it costs nothing. Most profiles are half filled in and never touched again.',
        ],
        points: [
          'Categories chosen against the competitors who outrank you',
          'Services, products, hours and photos filled in completely',
          'Regular posts so the profile never looks abandoned',
          'A steady flow of reviews, every one answered',
        ],
      },
      {
        id: 'reddit-forum-marketing',
        label: '// Reddit and forums',
        heading: 'Be the brand people recommend in the thread.',
        copy: [
          'AI recommends what real people say. We ranked the 50 biggest forums on the internet down to the five that matter for UK and US brands, scored on how affluent and ready to buy their readers are: Reddit, Mumsnet, Hacker News, Quora and PistonHeads. Then we take part in the conversations in your category as your team, openly.',
        ],
        points: [
          'Replies where your product is the honest answer',
          'Comments on threads that already rank on Google and feed AI answers',
          'Conversations about your industry, its problems and its future',
          'Reddit and Quora ads layered on once organic proof exists',
        ],
      },
      {
        id: 'clipping',
        label: '// Clipping',
        heading: 'One long video, thirty short ones.',
        copy: [
          'You already have hours of content: founder interviews, podcasts, webinars, customer calls. We cut it into short clips built for each platform and post them across a network of accounts, so one good hour keeps paying out for weeks.',
        ],
        points: [
          'Clips cut, captioned and hooked for each platform',
          'Posted across TikTok, Reels and YouTube Shorts',
          'Winning clips handed to the paid team as ad creative',
          'Reporting on views that turned into visits and sales',
        ],
      },
      {
        id: 'organic-content',
        label: '// Organic content and UGC',
        heading: 'Content that looks like it belongs on the feed.',
        copy: [
          'Polished brand content gets scrolled past. We plan and produce native organic posts and creator style UGC that answer the questions your buyers ask, then use what performs to sharpen the next round.',
        ],
        points: [
          'A content plan built from Reddit threads and search data',
          'Creator style UGC for your brand accounts',
          'Native posts for TikTok, Instagram and YouTube',
          'Monthly review of what moved sales, not just reach',
        ],
      },
    ],
    reading: [
      { label: 'Ecommerce and Shopify SEO, in depth', href: '/services/seo' },
      { label: 'Reddit marketing: the forums ranked by audience income', href: '/forum-marketing-agency' },
      { label: 'Reddit SEO for AI search: the forum advertising guide', href: '/blog/reddit-seo-ai-search' },
    ],
    offer: {
      heading: 'We’ll show you where your buyers are searching and talking before you pay us a penny.',
      what: 'A recorded walkthrough of your search gaps, your Google Business Profile and the threads in your category, with the first ten conversations we’d join.',
      time: 'Delivered within a week.',
      risk: 'Free. Keep the list and run it yourself if you’d rather.',
      qualifier: 'For DTC brands with a product people already buy. Limited spots each month.',
      ctaLabel: 'Get Your Free Walkthrough →',
      ctaHref: '/business-enquiry',
    },
    related: ['seo', 'direct-response', 'cro'],
  },
  'lead-generation': {
    num: '05',
    call: 'leadGeneration',
    name: 'Lead Generation Agency',
    metaTitle: 'Lead Generation Agency | Performance Based Lead Gen',
    tagline: 'The lead generation agency that only gets paid when you do. Zero monthly retainer, revenue share or fixed CPA.',
    metaDescription: 'Leng Media is a performance based lead generation agency for high ticket businesses. Zero retainer — you fund the ad spend.',
    description: [
      'This service is built for high ticket businesses. Trading and investment coaches, online course creators, business consultants, property educators, financial advisors. If your product or service sells for £2,000 or more and you need a consistent pipeline of qualified prospects, this is designed for you.',
      'The model is straightforward. You fund the ad spend directly. We build the creatives, write the copy, set up the landing pages and manage the campaigns. No monthly retainer. We agree a revenue share or fixed cost per acquisition and we only earn when you do. If we do not perform, we do not eat.',
      'High ticket businesses are the perfect fit for this model because the numbers work. One closed deal can be worth thousands. We build funnels designed to attract serious prospects and filter out the wrong ones, so your sales team spends time on conversations that are likely to convert. We are not chasing volume. We want qualified leads that your closers can close.',
    ],
    outcomes: ['Zero monthly retainer, performance based only','You fund the ad spend directly (Google, Meta, LinkedIn)','We build creatives, copy and landing pages at no charge','Revenue share or fixed CPA model','You own all data and the client relationship'],
    offer: {
      heading: 'Zero retainer. We only get paid when you do.',
      what: 'We build the creatives, write the copy and manage the campaigns. You pay per qualified lead or a revenue share, whichever you prefer.',
      time: 'Campaigns live within 2 weeks.',
      risk: 'No monthly fees. If the leads don’t come, we don’t get paid.',
      qualifier: 'High-ticket products and services only. You fund the ad spend. Limited spots each month.',
      ctaLabel: 'Apply to Partner With Us →',
      ctaHref: calendlyUrl('leadGeneration'),
    },
    related: ['direct-response', 'fractional-cmo', 'seo'],
  },
  'website-builds': {
    num: '06',
    call: 'websiteBuild',
    name: 'Ecommerce Web Design Agency',
    metaTitle: 'Ecommerce Web Design Agency',
    tagline: 'Custom ecommerce web design in Next.js from $2,000. Fast, mobile-first and built to convert.',
    metaDescription: 'Leng Media builds custom performance-first ecommerce sites for Shopify and DTC brands. Scroll animation, Next.js, SEO from day one.',
    description: [
      'We build performance-first websites from scratch, starting with your commercial goals. What you see on this page is what we build for you. While your competitors run Squarespace templates, you get a fully custom site that loads faster, ranks higher and gets noticed.',
      'Every site is SEO-ready and Core Web Vitals optimised from day one. CRM integration and backend architecture are available as add-ons. Projects from $2,000, delivered in days. Book a call and we will send a quote within 24 hours.',
    ],
    outcomes: [
      'Built in Next.js from $2,000, the same stack powering this site',
      'Fully custom build: no templates, no page builders, no Squarespace',
      'Scroll animations that make your brand impossible to forget',
      'SEO-ready and Core Web Vitals optimised from day one',
      'Mobile-first, fully responsive across all devices',
      'CRM integration and backend architecture available as add-ons',
    ],
    offer: {
      heading: 'Book your discovery call now.',
      intro: 'Your much better site is a short call away.',
      steps: [
        { num: '01', title: 'Discovery call', body: 'We work out exactly what you need: what the site has to do, who it has to convince, and what it is worth to you.' },
        { num: '02', title: 'Mockups', body: 'We prepare mockups so you can see the direction before a line of code is written.' },
        { num: '03', title: 'Build', body: 'You pay 50% and we get to work until you are happy. Then we add pixels, tags, Google Analytics, Search Console, your Google Business Profile and the rest, all set up ready for scaling.' },
        { num: '04', title: 'Launch', body: 'On final payment we put the site live. Anywhere you want it hosted.' },
      ],
      qualifier: 'The whole process can be as quick as two weeks.',
      ctaLabel: 'Book Your Discovery Call →',
      ctaHref: calendlyUrl('websiteBuild'),
    },
    related: ['seo', 'direct-response', 'lead-generation'],
    reading: [
      { label: 'How to start an ecommerce business in 2026', href: '/blog/how-to-start-an-ecommerce-business' },
      { label: 'How to start dropshipping (an honest guide)', href: '/blog/how-to-start-dropshipping' },
    ],
    websiteFaq: [
      { q: 'How long does a build take?', a: 'It depends on scope. We run discovery, design and build in tight sequence with regular check-ins so nothing stalls. Most projects complete in days, not months.' },
      { q: 'What is included in the price?', a: 'Discovery, custom design in Figma, development, SEO setup, mobile optimisation, and 30 days of post-launch support. CRM and backend integrations are available as add-ons, quoted separately based on your needs.' },
      { q: 'Can I update the site myself after launch?', a: 'Yes. We can integrate a headless CMS so you can edit content without touching code. We also offer a post-launch retainer if you would prefer we manage updates.' },
      { q: 'What do I need to provide?', a: 'Brand assets (logo, colours, fonts), copy for the main pages, and any photography. We can advise on copy and help source imagery if needed.' },
      { q: 'What platform is it built on?', a: 'Next.js, the same stack powering this site. Fast, SEO-friendly, and scales without hitting the platform limits that Shopify and WordPress regularly hit.' },
      { q: 'How is this different from Squarespace or Wix?', a: 'No shared templates. No platform constraints. No monthly subscription to a builder. You own the code outright. The performance, SEO and visual quality are in a completely different league.' },
    ],
    portfolio: {
      projects: [
        {
          industry: 'Art Studio & Classes',
          feature: 'Bilingual booking synced to Google Calendar',
          name: 'Inspire Art Lab',
          url: 'https://inspireartlab.com',
          urlLabel: 'inspireartlab.com',
          brief: 'A Santa Fe art studio needed to fill its Saturday classes with English and Spanish speakers.',
          work: [
            'English and Spanish site with a one-tap language switch',
            'Booking flow that writes straight into the studio’s Google Calendar, with live seat counts',
            'Local SEO for Santa Fe art classes',
          ],
          desktopImg: '/portfolio-inspireartlab-desktop.jpg',
          mobileImg: '/portfolio-inspireartlab-mobile.jpg',
        },
        {
          industry: 'Media & Podcasts',
          feature: 'AI search by mood, topic or guest',
          name: 'WhichPodcast',
          url: 'https://www.whichpodcast.com',
          urlLabel: 'whichpodcast.com',
          brief: 'A podcast discovery platform that helps people find their next show.',
          work: [
            'One searchable index of 41,000+ shows from Apple Podcasts, Spotify and YouTube',
            'AI search you ask like a friend: by mood, topic, guest or feeling',
            'Three-question quiz for listeners who don’t know what they want yet',
          ],
          desktopImg: '/portfolio-whichpodcast-desktop.jpg',
          mobileImg: '/portfolio-whichpodcast-mobile-v2.jpg',
        },
        {
          industry: 'Real Estate',
          feature: 'Scroll animation of a villa being built',
          name: 'Ayla Property',
          url: 'https://www.aylaproperty.com',
          urlLabel: 'aylaproperty.com',
          brief: 'A Bali property developer needed leads, not a listings browser.',
          work: [
            'Replaced property search with one high-converting landing page',
            'Custom scroll animation of a villa being constructed',
          ],
          desktopImg: '/portfolio-aylaproperty-desktop.png',
          mobileImg: '/portfolio-ayla-mobile.jpg',
        },
        {
          industry: 'Health & Retail',
          feature: 'Mobile Lighthouse score from 67 to 100',
          name: 'Ideal Feet',
          urlLabel: 'idealfeetgroup.com · launching soon',
          brief: 'A Texas arch support brand whose WordPress site took 35 seconds to load on mobile.',
          work: [
            'Rebuilt by hand around one action: booking a free fitting',
            'Scroll animation of the product at work',
            'Local SEO for both store cities, with every old URL redirected',
          ],
          desktopImg: '/portfolio-idealfeet-desktop.jpg',
          mobileImg: '/portfolio-idealfeet-mobile.jpg',
        },
        {
          industry: 'Luxury Home & Interiors',
          feature: 'French trade site for distributors',
          name: 'Chesneys France',
          urlLabel: 'Chesneys France · launching soon',
          brief: 'A London fireplace and stove maker bringing its wood stoves to France.',
          work: [
            'French site with an editorial, luxury feel',
            'Built to recruit distributors, architects and specifiers, not sell to the public',
            'Both collections and the engineering story, with a clear route in for dealers',
          ],
          desktopImg: '/portfolio-chesneys-fr-desktop.jpg',
          mobileImg: '/portfolio-chesneys-fr-mobile.jpg',
        },
        {
          industry: 'Kids Dance School',
          feature: 'A page and a timetable for each town',
          name: 'Dance Station',
          url: 'https://dancestationmb.com',
          urlLabel: 'dancestationmb.com',
          brief: 'A non-competitive kids dance school in regional Victoria, teaching two towns from one studio brand.',
          work: [
            'Classes split by town first, then by age, from Kinder Dance to Grade 8',
            'Its own page and timetable for Maryborough and for Ballarat, so each town ranks on its own',
            'Built around one question a parent actually asks: which class suits my child',
          ],
          desktopImg: '/portfolio-dancestation-desktop.jpg',
          mobileImg: '/portfolio-dancestation-mobile.jpg',
        },
        {
          industry: 'Event Production',
          feature: 'Scrolling brings the stage lights up',
          name: 'Jam Pro Events',
          url: 'https://jamproevents.com',
          urlLabel: 'jamproevents.com',
          brief: 'An AV, lighting and event production crew covering Cairns and Far North Queensland.',
          work: [
            'Hero that opens on a dark room and lifts haze, uplight, pin spot and movers as you scroll',
            'Drag-to-compare slider putting the lighting render next to the finished room',
            'A landing page per service and city for AV hire, event lighting and corporate events',
          ],
          desktopImg: '/portfolio-jampro-desktop.jpg',
          mobileImg: '/portfolio-jampro-mobile.jpg',
        },
        {
          industry: 'Marketing Agency',
          feature: 'Custom canvas animation',
          name: 'Leng Media',
          url: 'https://www.lengmedia.com',
          urlLabel: 'lengmedia.com',
          brief: 'Our own site, rebuilt to look nothing like an agency template.',
          work: [
            'Built from scratch in Next.js with a dark design system',
            'Custom canvas animation',
            'Core Web Vitals optimised and ready for paid traffic from day one',
          ],
          desktopImg: '/portfolio-lengmedia-desktop.png',
          mobileImg: '/portfolio-lengmedia-mobile.jpg',
        },
      ],
    },
  },
  'fractional-cmo': {
    num: '07',
    call: 'fractionalCmo',
    outcomesAtEnd: true,
    name: 'Fractional CMO Services',
    metaTitle: 'Fractional CMO Services for Ecommerce & DTC Brands',
    tagline: 'For ecommerce and DTC brands doing over $100,000 a month. Senior marketing leadership in the USA and UK, without the full time salary.',
    metaDescription: 'Fractional CMO services for ecommerce and DTC brands over $100,000 a month, in the USA and UK. $10,000 to $20,000 a month, for one to six months.',
    description: [
      'For businesses doing over $100K a month, a one to six month intense marketing overhaul. We take control, revamp, set protocols, then set the direction of every channel, and if need be, sit in with your leadership.',
    ],
    definition: {
      question: 'What is a fractional CMO?',
      answer: [
        'A fractional CMO is a senior marketing leader you bring in part time, for a set period, instead of hiring a full time Chief Marketing Officer. They own the marketing strategy, the budget and the direction of every channel, so you get senior judgement without a six figure salary, equity or a long notice period.',
        'At Leng Media that means one to six months of hands on work: we audit the business, fix what is leaking, set the plan for every channel and stay until your team can run it.',
      ],
    },
    outcomes: [
      'Marketing strategy, annual planning and full budget allocation',
      'Campaign ideation and creative direction across every channel',
      'Media buying across Meta, Google, TikTok and LinkedIn',
      'Management or advisory of your existing marketing team, or full takeover',
      'Tech stack audit, AI tools and marketing automation setup',
      'Brand positioning, messaging and go to market strategy',
      'Board-level reporting, OKR frameworks and growth roadmaps',
      'CRO, funnel optimisation and landing page strategy',
      'Weekly performance reviews and ongoing strategic pivots',
    ],
    audit: {
      label: '// Week one',
      heading: 'When you hire us as your fractional CMO, this is what we do first.',
      intro: 'Before we touch a single channel, we build a commercial picture of the business. Four charts, your numbers in them, and a ranked list of where the next pound of profit is hiding.',
      funnel: {
        note: '// 01 · Where the traffic leaks',
        heading: 'Who arrives, who actually buys.',
        steps: [
          { label: 'Sessions', count: '24,800', pct: '100%', drop: 'What you paid to get here' },
          { label: 'Added to cart', count: '1,290', pct: '5.2%', drop: '94.8% leave with nothing' },
          { label: 'Reached checkout', count: '880', pct: '3.5%', drop: '32% of carts never start' },
          { label: 'Completed', count: '430', pct: '1.7%', drop: '51% of checkouts never finish' },
        ],
        caption: 'Lift checkout completion ten points on this store and it is 88 more orders a month, on the same ad spend.',
      },
      margin: {
        note: '// 02 · Where the margin goes',
        heading: 'What is left of a £100 order.',
        segments: [
          { label: 'Cost of goods', value: '£38' },
          { label: 'Shipping and fulfilment', value: '£11' },
          { label: 'Payment and platform fees', value: '£4' },
          { label: 'Ad cost per order', value: '£21' },
          { label: 'Rent, staff, software', value: '£14' },
          { label: 'Contribution left', value: '£12', good: true },
        ],
        caption: 'Rent, staff, warehousing and the apps nobody cancelled all come out of this. Most founders have never seen the last bar.',
      },
      profit: {
        note: '// 03 · Profit centres and cost centres',
        heading: 'What earns, what it costs to trade.',
        centres: [
          {
            label: '// Profit centres · contribution a month',
            rows: [
              { label: 'DTC site, full price', value: '£86k', pct: 100 },
              { label: 'Marketplaces', value: '£24k', pct: 28 },
              { label: 'Wholesale and trade', value: '£19k', pct: 22 },
              { label: 'Clearance range', value: '−£6k', pct: 7, negative: true },
            ],
          },
          {
            label: '// Cost centres · cost a month',
            rows: [
              { label: 'Warehouse and fulfilment', value: '£31k', pct: 36, cost: true },
              { label: 'Service and returns', value: '£14k', pct: 16, cost: true },
              { label: 'Office, finance, admin', value: '£12k', pct: 14, cost: true },
              { label: 'Software and apps', value: '£7k', pct: 8, cost: true },
            ],
          },
        ],
        footer: '£123k earned, £64k to keep the lights on, £59k left to fund growth.',
        caption: 'Cost centres are not waste, they are the price of trading. They only have to be sized against what the profit centres throw off. And some profit centres turn out to be cost centres once you load them with discounts and returns, like the clearance range above.',
      },
      swot: {
        note: '// 04 · Where you sit',
        heading: 'SWOT, written as actions.',
        cells: [
          { key: 'S', title: 'Strengths', line: 'Repeat rate and reviews beat the category. Lead with it.' },
          { key: 'W', title: 'Weaknesses', line: 'Mobile product pages lose half the traffic that lands on them.' },
          { key: 'O', title: 'Opportunities', line: 'No brand in the category owns the AI answers yet.' },
          { key: 'T', title: 'Threats', line: 'Two competitors are buying your brand terms at a loss.' },
        ],
        caption: 'Plus competitor benchmarking on price, offer and share of search, and what your reviews say people really buy.',
      },
      tilesLabel: '// Also in week one',
      tiles: [
        { key: 'data', title: 'Data you can trust', line: 'Tracking, attribution and reporting rebuilt before any decision rests on them.' },
        { key: 'cash', title: 'Cash and inventory', line: 'Stock cover, supplier terms and the ceiling on spend your working capital can fund.' },
        { key: 'team', title: 'Team and capability', line: 'Who owns what today, and what to hire, train or outsource.' },
        { key: 'stack', title: 'Tech and tooling', line: 'The stack audited, the duplicate subscriptions cut, AI used where it saves hours.' },
      ],
      close: 'That is the picture. Your real numbers, your real costs, and the point at which most of our clients stop guessing.',
    },
    levers: {
      label: '// The levers',
      heading: 'Then we pull five levers. Five percent on each is not twenty five percent.',
      intro: 'Growth is almost never one big win. It is small, boring gains on every lever at once. Each lever moves a different part of the revenue equation, so the gains land on top of each other instead of beside each other. Drag the sliders and see what that does to a year.',
      items: [
        {
          name: 'Website and CRO',
          icon: 'web',
          moves: 'Conversion rate',
          summary: 'The same traffic, buying more often. The cheapest growth in the business, and the one most brands skip because it is not new.',
          plays: [
            'Speed and Core Web Vitals, measured on real mobile devices',
            'Product page rebuilds: imagery, proof, objections, delivery promise',
            'Checkout friction: fields, payment methods, wallets, guest checkout',
            'Offer architecture: bundles, thresholds, upsells and gifting',
            'Split testing and heat map reviews on a weekly cycle',
          ],
        },
        {
          name: 'SEO, AI SEO and GMB',
          icon: 'search',
          moves: 'Qualified traffic',
          summary: 'Demand that does not switch off when the ad spend does. Now split across Google and the AI answers that increasingly sit in front of it.',
          plays: [
            'Technical foundations: crawl, index, schema, internal linking',
            'Content built against commercial intent, not traffic for its own sake',
            'Digital PR and link acquisition that survives an audit',
            'AI search visibility: being the brand cited in ChatGPT and Perplexity answers',
            'Google Business Profile: categories, services, photos, posts and Q and A',
          ],
        },
        {
          name: 'Organic social',
          icon: 'social',
          moves: 'Reach and trust',
          summary: 'The cheapest creative testing ground you have, and the reason paid ads get cheaper over time.',
          plays: [
            'Platform choice based on where your buyers already are',
            'Hook libraries and formats tested in public before you pay to boost them',
            'Creator seeding and affiliate programmes that pay on performance',
            'UGC pipelines so the content never runs dry',
            'Community management and DM flows that close sales',
          ],
        },
        {
          name: 'Paid ads',
          icon: 'ads',
          moves: 'Volume at a price you can pay',
          summary: 'The accelerator, not the engine. It works when the margin maths and the landing pages behind it already work.',
          plays: [
            'Account structure rebuilt around contribution margin, not ROAS',
            'Creative volume: enough new angles each month to keep CPMs honest',
            'Offer testing, which beats audience testing nine times out of ten',
            'Landing pages built for the ad, not the homepage',
            'Incrementality and geo testing, so you know what spend is really buying',
          ],
        },
        {
          name: 'Email and SMS',
          icon: 'email',
          moves: 'Repeat purchases and AOV',
          summary: 'The margin channel. You have already paid to acquire these people once, and most brands take one bite at them.',
          plays: [
            'Core flows: welcome, abandoned browse, abandoned cart, post purchase, winback',
            'Campaign calendar built around margin, not just promotions',
            'Segmentation by behaviour, value and purchase cycle',
            'Deliverability: authentication, list hygiene, inbox placement',
            'List growth on site, in pack and from paid social',
          ],
        },
      ],
      close: [
        'Each of the five is a deep industry, with its own specialists, its own tooling and hundreds of possible strategies.',
        'Nobody is world class at all five. That is why brands end up with five agencies who never speak to each other, and a founder trying to referee.',
        'A fractional CMO owns the whole equation and decides which five percent is cheapest to buy next.',
        'Put the audit and the levers together and you have the complete picture.',
      ],
    },
    offer: {
      heading: 'A 90-day growth roadmap. Yours to keep, either way.',
      what: 'A 60-minute strategy session with a senior marketer, followed by a written 90-day roadmap: channels, budget split, and priorities for your brand.',
      time: 'Roadmap delivered within a week of the call.',
      risk: 'If you don’t hire us, keep the roadmap and run it yourself.',
      qualifier: 'For brands doing $100k+/month. Limited spots each quarter.',
      ctaLabel: 'Book Your Strategy Session →',
      ctaHref: calendlyUrl('fractionalCmo'),
    },
    caseStudy: {
      layout: 'grid',
      inShowcase: true,
      showcaseLabel: '// Revenue opportunities',
      heading: 'An affiliate programme with no monthly fee and no cut of sales.',
      intro: 'A UK ecommerce client was running its affiliate programme on an off the shelf app: a monthly fee plus up to 2% of every referral sale, on a page that looked nothing like their brand. So we built them their own.',
      items: [
        {
          label: '// 01 · The old way',
          caption: 'A monthly plan, plus up to 2% of every referral sale, forever.',
          src: '/case-affiliate-problem-pricing.png',
          alt: 'Affiliate app pricing: monthly plans plus 1% to 2% of referral sales',
          width: 1600, height: 431,
        },
        {
          label: '// 02 · Branded sign up',
          caption: 'Creators apply on the brand\u2019s own subdomain.',
          src: '/case-affiliate-apply.png',
          alt: 'Affiliate application page with benefits and an apply form',
          width: 1600, height: 1000,
        },
        {
          label: '// 03 · Affiliate dashboard',
          caption: 'Link, code, live stats and a feed of real payouts.',
          src: '/case-affiliate-dashboard.png',
          alt: 'Affiliate dashboard showing a referral link, discount code, stats and a payout feed',
          width: 1600, height: 1100,
        },
        {
          label: '// 04 · Trade price stock',
          caption: 'A one time 50% code, once a month, for their own kit.',
          src: '/case-affiliate-stock.png',
          alt: 'Stock page showing a one-time 50% off code',
          width: 1600, height: 650,
        },
        {
          label: '// 05 · Friday payouts',
          caption: 'Orders sync from Shopify. Paid and recorded in one click.',
          src: '/case-affiliate-admin-payouts.png',
          alt: 'Admin payout screen listing affiliates owed this Friday',
          width: 1600, height: 1075,
        },
      ],
      result: 'No monthly plan, no cut of the sales, and a programme that looks like the brand. Finding openings like this and shipping them in days is the part of the job that pays for itself. Screens show sample data, client details hidden.',
    },
    showcaseIntro: {
      label: '// Built along the way',
      heading: 'We build tools that save money and increase revenue.',
      intro: 'A strategy deck only gets you so far. The audit almost always turns up growth that is not on anyone’s channel plan, and work that AI can take off the team. Where it pays, we build it as part of the engagement. Four examples of what that looks like.',
    },
    showcase: {
      imageRevamp: {
        before: '/ai-before.png',
        after: '/ai-after.jpg',
        heading: 'AI product image revamping',
        copy: 'We take your existing product photography and turn it into campaign ready imagery with AI: new scenes, new angles, new seasons, without booking a shoot. More creative to test every month, for a fraction of the cost of a reshoot. Drag the slider to see the difference.',
      },
      chatbot: {
        image: '/ai-chatbot-leads.webp',
        heading: 'An AI chatbot that qualifies and books',
        copy: 'A chatbot trained on the business that answers questions, qualifies visitors and books calls straight into the calendar, around the clock. Every conversation lands in a Google Sheet or the CRM, so sales has the full context before the first call. For ecommerce brands it also handles FAQs, order queries and post-purchase support.',
      },
      agents: {
        image: '/ai-automation-make.webp',
        heading: 'AI agents that take work off the team',
        copy: 'Software that watches inboxes, processes orders, updates spreadsheets, writes the weekly report and only escalates to a human when it has to. We map the workflows, find the repetitive ones that cost the most hours, and automate them. For a growing brand that can be the difference between hiring three more people or not.',
      },
    },
    related: ['direct-response', 'lead-generation', 'agency-assist'],
  },
  'agency-assist': {
    num: '08',
    call: 'intro',
    name: 'White Label Marketing Agency',
    metaTitle: 'White Label Marketing Agency | Agency Fulfilment',
    tagline: 'Scale your agency without increasing your headcount.',
    metaDescription: 'Leng Media is a white label marketing agency for agencies that need a trusted execution partner, delivered under your brand.',
    description: [
      'Leng Media acts as your silent execution partner. When your internal resources are stretched or you land a client requiring specialised skills you don\'t have in house, we step in and integrate seamlessly to deliver white label excellence, so you never have to turn down a contract again.',
      'We do the work. You get the credit. You receive weekly white label reports and analysis while maintaining 100% control of the client relationship. We can also execute campaigns and train your junior staff to take them over.',
    ],
    outcomes: ['Overflow execution: never turn down a client again','White label AI, CRO & Paid Media fulfilment','Training & handoffs to your in house team','Weekly white label reports & analysis','Full NDA: you maintain 100% client ownership'],
    offer: {
      heading: 'Send us one brief. The first task is on us.',
      what: 'Pick a real task (ad creative, a landing page section, an SEO audit) and we deliver it white-label, under NDA.',
      time: 'First deliverable back within a week.',
      risk: 'Free. Judge the quality before your clients ever see our work.',
      qualifier: 'For agencies with active client accounts. Limited spots each month.',
      ctaLabel: 'Send Us a Brief →',
      ctaHref: '/business-enquiry',
    },
    related: ['fractional-cmo', 'seo', 'direct-response'],
  },
}

export const SERVICE_SLUGS = Object.keys(SERVICES)

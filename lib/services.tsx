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
  examples?: {
    heading: string
    intro: string
    galleryUrl: string
    items: { name: string; tag: string; url: string }[]
  }
  process?: {
    steps: { num: string; title: string; body: string; time: string }[]
  }
  websiteFaq?: { q: string; a: string }[]
  offer?: {
    heading: string
    what: string
    time: string
    risk: string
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
    proofImages?: { src: string; alt: string }[]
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
  /** Screenshot-led case study shown after the overview. */
  caseStudy?: {
    /** Defaults to "// Case study". */
    label?: string
    /** 'grid' condenses the shots into squares instead of a long scroll. */
    layout?: 'grid'
    heading: string
    intro: string
    items: { label: string; caption: string; src: string; alt: string; width: number; height: number }[]
    result: string
  }
}

export const SERVICES: Record<string, Service> = {
  'ai-solutions': {
    num: '01',
    call: 'aiSolutions',
    name: 'AI Chatbot Development Services',
    metaTitle: 'AI Chatbot Development Services | AI Automation Agency',
    tagline: 'AI chatbot development services for ecommerce and DTC brands. Custom AI chatbots for lead generation, AI agents for workflow automation, and product image revamping.',
    metaDescription: 'Leng Media builds AI chatbots and AI agents for ecommerce and DTC brands in the USA and UK, plus AI product image revamping.',
    description: [
      <>We have listed our core AI services below, but with the pace at which AI is evolving, new capabilities are emerging constantly. We stay at the forefront, testing and applying the latest tools with ecommerce and DTC brands always in mind. This is why we keep a regularly updated <Link href="/free-tools" style={{color:'var(--neon)',textDecoration:'underline'}}>AI for Ecommerce Cheat Sheet</Link> so you can stay current too.</>,
      'Our AI chatbots generate and qualify leads around the clock. They capture contact details, record data directly into Google Sheets or your CRM, and book meetings and appointments into your calendar without any human involvement. For ecommerce brands this means your pipeline keeps moving even while you sleep.',
      'We also revamp product imagery using AI. Better visuals directly improve conversion rates and reduce your dependency on expensive shoots. We price this based on the size of your image library, making it viable whether you have 20 products or 2,000.',
      'For wider business automation we build custom workflows using Make.com. The goal is simple: if a task is repetitive, we automate it. Typical setups include social media content creation, CRM pipeline management, email marketing optimisation, and reporting. Your team gets their time back and the business runs leaner.',
      'If you are interested in saving time, reducing costs, or finding ways to use AI to increase your revenue, get on a call with us. We will look at your current operations, identify where AI can have the biggest impact, and give you a clear picture of what is possible.',
    ],
    outcomes: [
      'Custom AI chatbot for ecommerce: captures leads and books meetings 24/7',
      'AI agents installed across your highest-value workflows, saving hours every day',
      'Full product catalogue image revamping using AI: ready for ads, social and web',
      'CRM and Google Sheets integration so every lead lands in your pipeline automatically',
      'Full chat transcripts and conversation summaries handed off to your sales team',
      'AI strategy audit and roadmap tailored to your specific ecommerce operation',
    ],
    offer: {
      heading: 'See your chatbot working before you spend anything.',
      what: 'A working demo chatbot trained on your business. Watch it answer your customers’ real questions on a live preview link.',
      time: 'Built and in your inbox within 5 days.',
      risk: 'Free to see. You only pay if you want it on your site.',
      ctaLabel: 'Get Your Demo Bot →',
      ctaHref: '/business-enquiry',
    },
    related: ['website-builds', 'lead-generation', 'direct-response'],
    reading: [
      { label: 'Best AI chatbot for ecommerce in 2026', href: '/blog/best-ai-chatbot-for-ecommerce' },
      { label: 'What is an AI automation agency?', href: '/blog/what-is-an-ai-automation-agency' },
      { label: 'Free AI for Ecommerce Cheat Sheet', href: '/free-tools/ai-cheat-sheet' },
      { label: 'AI software tutorials', href: '/ai-software-tutorials' },
    ],
    showcase: {
      imageRevamp: {
        before: '/ai-before.png',
        after: '/ai-after.jpg',
        heading: 'AI Product Image Revamping',
        copy: 'We take your existing product photography and transform it into high converting campaign imagery using AI. Studio-quality visuals at a fraction of the cost. No photographer, no studio hire, no waiting weeks for a reshoot. We process your entire catalogue and deliver assets ready for ads, social media, and your website. Drag the slider to see the difference.',
      },
      chatbot: {
        image: '/ai-chatbot-leads.webp',
        heading: 'AI Chatbot for Lead Generation',
        copy: 'Our AI chatbots qualify visitors, capture contact details, and book meetings straight into your calendar around the clock. Every lead is automatically logged to a Google Sheet or your CRM, so your sales team has full context before the first call. One closed deal per year covers the entire cost of the software. For ecommerce brands, the chatbot also handles FAQs, order queries, and post-purchase support without a single human touch.',
      },
      agents: {
        image: '/ai-automation-make.webp',
        heading: 'AI Agents for Business Automation',
        copy: 'AI agents are software that thinks and acts on your behalf. They monitor inboxes, process orders, update spreadsheets, respond to customer queries, generate reports, and escalate exceptions to a human only when necessary. For a growing ecommerce or D2C brand, this is the difference between hiring three additional team members or not. We map your existing workflows, identify the highest-value bottlenecks, and install AI agents that run in the background and save you hours every single day.',
      },
    },
  },
  'direct-response': {
    num: '02',
    call: 'paidAds',
    name: 'Ecommerce PPC Agency',
    metaTitle: 'Ecommerce PPC Agency | Ecommerce Marketing Agency',
    tagline: 'The ecommerce PPC agency that fixes your funnel first, then drives consistent positive ROAS across Meta, TikTok and Google.',
    metaDescription: 'Leng Media is an ecommerce PPC agency managing Google Ads, Meta and TikTok for Shopify and DTC brands in the USA and UK.',
    description: [
      'We fix the funnel first. Most agencies will happily take your money and drive traffic to a site that converts at 0.3%. We refuse to do that. Before a penny is spent on ads, we audit and improve your user experience by moving key purchase drivers above the fold, implementing reviews, FAQs and clear guarantees, and simplifying the path to purchase.',
      "We don't identify as a \"Facebook Agency\" or a \"PPC Agency.\" We identify as a Revenue Agency. We go where your customers are: Meta, TikTok, Google, or wherever the data points. We fit the platform to the strategy, not the other way around. Whether it's DTC, Ecom or Lead Generation, we'll have the answer.",
    ],
    outcomes: ['Pre campaign landing page audit & CRO','Meta, TikTok & Google Ads management','Creative strategy & production briefs','Rapid A/B testing to find winners fast','Monthly performance reporting'],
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
    reading: [
      { label: 'Running ads inside ChatGPT', href: '/chatgpt-ads-agency' },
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
  'seo': {
    num: '03',
    call: 'seoAeo',
    name: 'Ecommerce SEO Agency',
    metaTitle: 'Ecommerce SEO Agency | Shopify SEO Services',
    tagline: 'The ecommerce SEO agency for Shopify and DTC brands in the USA and UK. Based in London. We rank you for transactional keywords, grow organic revenue, and get your brand cited by AI.',
    metaDescription: 'Leng Media is an ecommerce SEO agency in London, serving Shopify and DTC brands in the USA and UK with technical SEO and link building.',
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
    reading: [
      { label: 'Reddit and forum marketing: the forums ranked by audience income', href: '/forum-marketing-agency' },
      { label: 'How to start an ecommerce business in 2026', href: '/blog/how-to-start-an-ecommerce-business' },
      { label: 'How to start dropshipping (an honest guide)', href: '/blog/how-to-start-dropshipping' },
    ],
    seoPillars: {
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
  'lead-generation': {
    num: '04',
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
    related: ['direct-response', 'ai-solutions', 'fractional-cmo'],
  },
  'fractional-cmo': {
    num: '05',
    call: 'fractionalCmo',
    outcomesAtEnd: true,
    name: 'Fractional CMO Services',
    metaTitle: 'Fractional CMO Services for Ecommerce & DTC Brands',
    tagline: 'For ecommerce and DTC brands doing over $100,000 a month. Senior marketing leadership in the USA and UK, without the full time salary.',
    metaDescription: 'Fractional CMO services for ecommerce and DTC brands over $100,000 a month, in the USA and UK. $10,000 to $20,000 a month, one to three months.',
    description: [
      'We work with brands doing over $100,000 a month. At $10,000 to $20,000 a month for a one to three month engagement, that is the line where the maths works for both of us. Above it, most brands find us at the same point: revenue is growing, marketing half works, and nobody senior owns it. The founder is still signing off creative, the junior team has no north star, and a full time CMO at $200,000 a year feels premature. That is the gap we fill. We have decades on both the brand and the agency side, online and offline, and we will either set the direction and sit in your leadership meetings or take full control of execution across every channel.',
    ],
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
      label: '// Next step',
      layout: 'grid',
      heading: 'Then we spot the revenue opportunities.',
      intro: 'The audit almost always turns up growth that is not on anyone\u2019s channel plan. Here is a recent one. A UK ecommerce client was running its affiliate programme on an off the shelf app: a monthly fee plus up to 2% of every referral sale, on a page that looked nothing like their brand. So we built them their own.',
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
    related: ['direct-response', 'lead-generation', 'agency-assist'],
  },
  'agency-assist': {
    num: '06',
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
    related: ['fractional-cmo', 'ai-solutions', 'seo'],
  },
  'website-builds': {
    num: '07',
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
      heading: 'We’ll rebuild your homepage before you pay a penny.',
      what: 'Send us your website link. We rebuild your homepage with scroll animation, using your brand and your content, and send you a video of it working.',
      time: 'Preview in your inbox within 5 days.',
      risk: 'Love it? We finish the site in days. Don’t? You pay nothing and keep the ideas.',
      qualifier: 'Only 3 free previews a month. First come, first served.',
      ctaLabel: 'Claim a Free Preview →',
      ctaHref: '/business-enquiry',
    },
    related: ['seo', 'ai-solutions', 'lead-generation'],
    reading: [
      { label: 'How to start an ecommerce business in 2026', href: '/blog/how-to-start-an-ecommerce-business' },
      { label: 'How to start dropshipping (an honest guide)', href: '/blog/how-to-start-dropshipping' },
    ],
    process: {
      steps: [
        { num: '01', title: 'Discovery Call', body: 'A 20-minute call to scope your project. Fixed quote within 24 hours.', time: 'Day 1' },
        { num: '02', title: 'Design', body: 'Full design in Figma. You approve before we write a line of code.', time: 'Days 2–10' },
        { num: '03', title: 'Build', body: 'Custom Next.js build with regular updates and a staging environment.', time: 'Days 10–30' },
        { num: '04', title: 'Launch', body: 'You give the green light, we go live. 30 days of support included.', time: 'Day 30+' },
      ],
    },
    websiteFaq: [
      { q: 'How long does a build take?', a: 'It depends on scope. We run discovery, design and build in tight sequence with regular check-ins so nothing stalls. Most projects complete in days, not months.' },
      { q: 'What is included in the price?', a: 'Discovery, custom design in Figma, development, SEO setup, mobile optimisation, and 30 days of post-launch support. CRM and backend integrations are available as add-ons, quoted separately based on your needs.' },
      { q: 'Can I update the site myself after launch?', a: 'Yes. We can integrate a headless CMS so you can edit content without touching code. We also offer a post-launch retainer if you would prefer we manage updates.' },
      { q: 'What do I need to provide?', a: 'Brand assets (logo, colours, fonts), copy for the main pages, and any photography. We can advise on copy and help source imagery if needed.' },
      { q: 'What platform is it built on?', a: 'Next.js, the same stack powering this site. Fast, SEO-friendly, and scales without hitting the platform limits that Shopify and WordPress regularly hit.' },
      { q: 'How is this different from Squarespace or Wix?', a: 'No shared templates. No platform constraints. No monthly subscription to a builder. You own the code outright. The performance, SEO and visual quality are in a completely different league.' },
    ],
    examples: {
      heading: 'More examples of what we can do for you.',
      intro: 'Real concepts, live in your browser. Scroll, click and play.',
      galleryUrl: 'https://scroll-animation-mockups.vercel.app',
      items: [
        { name: 'MATRIX: Petroleum & Energy', tag: 'Cinematic reveal · Gold accents', url: 'https://scroll-animation-mockups.vercel.app/matrix-home.html' },
        { name: 'MATRIX: Petroleum & Energy (Variation)', tag: 'Origin-story hero · Canvas animation', url: 'https://scroll-animation-mockups.vercel.app/matrix-origin-hero.html' },
        { name: 'SILVIA: Fine Silver', tag: 'Pinned hero · Layered parallax', url: 'https://scroll-animation-mockups.vercel.app/11-silvia.html' },
        { name: 'PHG: Home Sauna & Recovery', tag: 'Ecommerce product page', url: 'https://scroll-animation-mockups.vercel.app/phg-product.html' },
        { name: 'COCOCHOCO: Hair & Beauty', tag: 'Editorial · Countdown offer', url: 'https://scroll-animation-mockups.vercel.app/cocochoco-home.html' },
      ],
    },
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
}

export const SERVICE_SLUGS = Object.keys(SERVICES)

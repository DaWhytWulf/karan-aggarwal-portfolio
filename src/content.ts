/**
 * Every word on the page. All facts come from Karan's CV and LinkedIn;
 * nothing here is invented. Image paths are relative to public/.
 */

export const brand = {
  name: 'Karan Aggarwal',
  wordmark: 'KARAN AGGARWAL',
  email: 'karanaggarwal9@gmail.com',
  linkedin: 'https://www.linkedin.com/in/karan-aggarwal-2b73b377/',
  place: 'Delhi, India',
};

export const nav = [
  {label: 'Journey', href: '#our-process'},
  {label: 'Work', href: '#projects'},
  {label: 'All work', href: `${import.meta.env.BASE_URL}work.html`},
  {label: 'Skills', href: '#skills'},
  {label: 'Clients', href: '#clients'},
  {label: 'Contact', href: '#contact'},
];

export const hero = {
  eyebrow: 'Brand & Marketing Consultant',
  lineA: 'I build brands',
  lineB: 'that go the',
  word: 'distance.',
  sub: 'Fourteen years ago I was packing T-shirt orders myself. Today I help brands work out what they stand for, then make it impossible to miss.',
  tags: ['14+ years', 'D2C founder, brand exit', 'Brand, creative, performance'],
  cta: 'See my work',
  beats: [
    {year: '2012', text: 'Weardo begins: apparel for people and for companies, and every job in the business is mine.'},
    {year: '2024', text: 'A big name says yes. Weardo\'s brand rights move to Aditya Birla Fashion & Retail.'},
    {year: '2026', text: 'A new chapter with a spirits and beer house, shaping how four brands look, sound and sell.'},
  ],
};

export const work = {
  eyebrow: 'Work',
  heading: 'Proof, not promises.',
  body: 'A sample of the brands I have built creative and campaigns for.',
  all: {label: 'See all work', href: `${import.meta.env.BASE_URL}work.html`},
  items: [
    {tag: 'Creative and content', title: 'Razorpay International Payments', body: 'LinkedIn creatives, customer case studies, the Tabby launch film and an export playbook microsite.', image: 'work/razorpay/case-akasa.webp'},
    {tag: 'Influencer campaign', title: 'Hopr by Rapido', body: 'Strategy, scripts and creator coordination for the carpooling app\'s Bangalore campaign.', image: 'work/hopr/christy.webp'},
    {tag: 'Performance creatives', title: 'Noice', body: 'Kombucha and paneer creatives for Swiggy Instamart, sized for Meta, Google and OTT.', image: 'work/noice/kc1.webp'},
    {tag: 'Brand voice', title: 'The Great Indian Gin', body: 'Brand voice, performance creatives and marketing assets, including the Jamun variant launch.', image: 'Projects_Images/Project-GIG1.jpg'},
    {tag: 'Brand assets', title: 'Disco Panda', body: 'Performance marketing creatives and brand assets across the craft beer range.', image: 'Projects_Images/Project-DiscoPanda1.jpg'},
    {tag: 'YouTube', title: 'Cult.fit Unbound Championship', body: 'YouTube strategy and production for a highly engaged fitness community.', image: 'Projects_Images/Project-cult1.jpg'},
  ],
};

/** Freelance and individual projects. `link` on an image is optional; Hopr links will be added later. */
export type Kind = 'video' | 'design' | 'web' | 'social';
export const kinds: {id: Kind; label: string}[] = [
  {id: 'video', label: 'Video editing'},
  {id: 'design', label: 'Graphic design'},
  {id: 'web', label: 'Websites'},
  {id: 'social', label: 'Social media'},
];
export type Shot = {src: string; alt: string; ratio?: string; link?: string};
export type Engagement = {
  client: string;
  tag: string;
  role: string;
  body: string;
  kinds: Kind[];
  /** Images, 1 to 6. An empty list makes it a text-only entry in the "More work" list. */
  shots: Shot[];
  video?: {src: string; poster: string};
  link?: {label: string; href: string};
  protect?: boolean;
  wide?: boolean;
};

export const freelance = {
  eyebrow: 'Work',
  heading: 'All work.',
  body: 'Everything I have taken on as an individual consultant, plus earlier brand and creative work.',
  items: [
    {
      client: 'Hopr by Rapido',
      kinds: ['video', 'social'],
      tag: 'Influencer campaign',
      role: 'Strategy, scripting and creator coordination',
      body: 'Ran the influencer campaign for Hopr, the Bangalore carpooling app: the growth playbook and approach, creator brief, scripts, and the shoot and edit coordination with three creators.',
      shots: [
        {src: 'work/hopr/kulsoom.webp', alt: 'Hopr creator reel: I have aged, mentally, emotionally, financially', ratio: '9/16'},
        {src: 'work/hopr/vishwa.webp', alt: 'Hopr creator reel: 470 or 25, you pick', ratio: '9/16'},
        {src: 'work/hopr/christy.webp', alt: 'Hopr creator reel: same route, zero detours', ratio: '9/16'},
      ],
    },
    {
      client: 'Noice',
      kinds: ['design'],
      tag: 'Performance creatives',
      role: 'Concept and design',
      body: 'Performance creatives for the Noice kombucha and fresh paneer range on Swiggy Instamart: two masters and colour refreshes, sized for Meta, Google and OTT placements.',
      shots: [
        {src: 'work/noice/kc1.webp', alt: 'Noice kombucha creative, green'},
        {src: 'work/noice/kc2.webp', alt: 'Noice kombucha creative, lime'},
        {src: 'work/noice/pc1.webp', alt: 'Noice paneer creative, teal'},
        {src: 'work/noice/pc2.webp', alt: 'Noice paneer creative, blue'},
      ],
    },
    {
      client: 'Razorpay International Payments',
      kinds: ['design', 'video'],
      tag: 'Creative and content',
      role: 'Concept, design and production',
      body: 'LinkedIn creatives for the Multi-Currency EEFC Account, customer case studies for Akasa Air and ixigo, an internal sales deck, the Razorpay x Tabby launch film, and an interactive festive export playbook microsite.',
      shots: [
        {src: 'work/razorpay/li-apurav.webp', alt: 'Razorpay LinkedIn creative: the best products start by noticing the problem'},
        {src: 'work/razorpay/li-arif.webp', alt: 'Razorpay LinkedIn creative: the right banking partner'},
        {src: 'work/razorpay/li-arpit.webp', alt: 'Razorpay LinkedIn creative: stop paying forex twice'},
        {src: 'work/razorpay/li-rahul.webp', alt: 'Razorpay LinkedIn creative: every rupee you earn abroad'},
        {src: 'work/razorpay/case-akasa.webp', alt: 'Case study cover: Akasa Air and Razorpay', ratio: '880/1168'},
        {src: 'work/razorpay/case-ixigo.webp', alt: 'Case study cover: ixigo and Razorpay', ratio: '880/1168'},
      ],
      video: {src: 'work/razorpay/tabby-launch.mp4', poster: 'work/razorpay/tabby-poster.webp'},
      link: {label: 'Open the export playbook', href: 'https://razorpay-bb657.web.app'},
      protect: true,
    },
    {
      client: 'Jinwoo Soju',
      kinds: ['social', 'design'],
      tag: 'Social media',
      role: 'Content strategy, planning, shoots, creator and agency coordination',
      body: 'Content calendar, concepts, scripts and shoots for a Korean soju brand, with creators and the agency team.',
      shots: [1, 2, 3].map((n) => ({src: `work/jinwoo/${n}.webp`, alt: `Jinwoo Soju Instagram post ${n}`, ratio: '4/5'})),
      link: {label: '@jinwoosoju', href: 'https://www.instagram.com/jinwoosoju/'},
    },
    {
      client: 'Disco Panda',
      kinds: ['social', 'design', 'video'],
      tag: 'Social media',
      role: 'Content strategy, planning, shoots, creator and agency coordination',
      body: 'Content calendar, concepts, scripts and shoots for a craft beer brand built on friendship and fun.',
      shots: [
        ...[1, 2, 3].map((n) => ({src: `work/disco-panda/${n}.webp`, alt: `Disco Panda Instagram post ${n}`, ratio: '4/5'})),
        {src: 'Projects_Images/Project-DiscoPanda1.jpg', alt: 'Disco Panda creative', ratio: '4/5'},
      ],
      link: {label: '@mydiscopanda', href: 'https://www.instagram.com/mydiscopanda/'},
    },
    {
      client: 'Great Indian Gin',
      kinds: ['social', 'design', 'video'],
      tag: 'Social media',
      role: 'Content strategy, planning, shoots, creator and agency coordination',
      body: 'Content calendar, concepts, scripts and shoots for a craft gin brand, including the Jamun variant.',
      shots: [
        ...[1, 2, 3].map((n) => ({src: `work/gig/${n}.webp`, alt: `Great Indian Gin Instagram post ${n}`, ratio: '4/5'})),
        {src: 'Projects_Images/Project-GIG1.jpg', alt: 'Great Indian Gin creative', ratio: '4/5'},
        {src: 'Projects_Images/Project-GIG2.jpg', alt: 'Great Indian Gin Jamun creative', ratio: '4/5'},
      ],
      link: {label: '@greatindiangin', href: 'https://www.instagram.com/greatindiangin/'},
    },
    {
      client: 'YORU',
      kinds: ['social', 'design'],
      tag: 'Social media',
      role: 'Content strategy, planning, shoots, creator and agency coordination',
      body: 'Content calendar, concepts, scripts and shoots for a Japanese rice vodka brand.',
      shots: [1, 2, 3].map((n) => ({src: `work/yoru/${n}.webp`, alt: `YORU Instagram post ${n}`, ratio: '4/5'})),
      link: {label: '@yoru_vodka', href: 'https://www.instagram.com/yoru_vodka/'},
    },
    {
      client: 'Times Now',
      kinds: ['design'],
      tag: 'Performance creatives',
      role: 'Concept and design',
      body: 'CTR-focused performance creatives for the IDFC First Bank First Leap and Times Pro Dreamstart programmes, in horizontal and vertical formats.',
      wide: true,
      shots: [
        {src: 'work/timesnow/task1-h.webp', alt: 'IDFC First Bank First Leap creative, horizontal', ratio: '1400/781'},
        {src: 'work/timesnow/task2.webp', alt: 'IDFC First Bank First Leap creative, training outcomes', ratio: '1400/772'},
        {src: 'work/timesnow/task1-v.webp', alt: 'IDFC First Bank First Leap creative, vertical', ratio: '781/1400'},
        {src: 'work/timesnow/task3.webp', alt: 'Times Pro Dreamstart creative'},
      ],
    },
    {
      client: 'Hyfit Gyms',
      kinds: ['social'],
      tag: 'Digital launch',
      role: 'Launch strategy and creative',
      body: 'The complete digital launch from zero: pre-launch buzz and the brand online footprint.',
      shots: [{src: 'Projects_Images/Project-Hyfit1.jpg', alt: 'Hyfit Gyms launch creative', ratio: '4/5'}],
    },
    {
      client: 'Cult.fit Unbound Championship',
      kinds: ['video'],
      tag: 'YouTube',
      role: 'YouTube strategy and production',
      body: 'YouTube strategy and production for a highly engaged fitness community.',
      shots: [
        {src: 'Projects_Images/Project-cult1.jpg', alt: 'Cult.fit Unbound Championship', ratio: '4/5'},
        {src: 'Projects_Images/Project-cult2.jpg', alt: 'Cult.fit Unbound Championship', ratio: '4/5'},
      ],
    },
    {
      client: 'Razorpay export playbook',
      kinds: ['web'],
      tag: 'Microsite',
      role: 'Concept, design and build',
      body: 'An interactive festive export playbook for Indian founders taking their first international sale: eight stops, seven decisions and one first export, built as a single scrolling microsite.',
      wide: true,
      shots: [{src: 'work/razorpay/playbook.webp', alt: 'The Razorpay festive export playbook microsite, From India to the World', ratio: '16/10'}],
      link: {label: 'Open the microsite', href: 'https://razorpay-bb657.web.app'},
    },
    {
      client: 'World of Brands corporate website',
      kinds: ['web'],
      tag: 'Website',
      role: 'Rebuild and content',
      body: 'Rebuilt the corporate website for the World of Brands spirits and beer house: its story, code, leadership, brand portfolio, events, achievements and newsroom, behind an age gate.',
      wide: true,
      shots: [{src: 'work/wob/site.webp', alt: 'The World of Brands website hero, Empower. Envision.', ratio: '16/10'}],
      link: {label: 'Open the website', href: 'https://dawhytwulf.github.io/wob-website-copy/'},
    },
    {
      client: 'Channels and creators',
      kinds: ['video'],
      tag: 'Video editing',
      role: 'Editing and content strategy',
      body: 'Edited long-form and short-form video for 4Play Videos (@unfens), Learn French With Anks, Bard Of Millenia and a run of deep-review videos, fitting pace and format to each audience.',
      shots: [],
    },
    {
      client: 'D2C storefronts',
      kinds: ['web'],
      tag: 'Websites',
      role: 'Build, operations and marketplace growth',
      body: 'Responsive WordPress and WooCommerce sites and landing pages, with catalogue, inventory and order operations, Shiprocket integrations, and marketplace presence on Amazon and Flipkart.',
      shots: [],
    },
    {
      client: 'World of Brands trade brochures',
      kinds: ['design'],
      tag: 'Trade materials',
      role: 'Design',
      body: 'Distributor cards for Great Indian Gin, brochures for Disco Panda and sales material for JINWOO Soju.',
      shots: [],
    },
    {
      client: 'World of Brands labels and packaging',
      kinds: ['design'],
      tag: 'Label design',
      role: 'Design and compliance',
      body: 'Labels for four spirits and beer brands, made to look right on the shelf and to clear each state\'s excise rules.',
      shots: [],
    },
    {
      client: 'Enterprise collaterals',
      kinds: ['design'],
      tag: 'B2B design',
      role: 'Account lead and design',
      body: 'Brochures, datasheets, case studies and annual reports for Bain & Company, HCL and Archies.',
      shots: [],
    },
    {
      client: 'Weardo',
      kinds: ['web'],
      tag: 'D2C business',
      role: 'Founder, 2012 to 2024',
      body: 'Apparel for people and for companies, built from a one-person start. Corporate merchandising for HCL, Archies, Hallmark, IndoBevs and Medusa, a WordPress and WooCommerce storefront, ten marketplaces, and the sale of the brand rights to Aditya Birla Fashion & Retail in 2024.',
      shots: [],
    },
    {
      client: 'Weardo, Uncle Nonu, Steal-O-Deal and Encelade',
      kinds: ['design'],
      tag: 'Graphic design',
      role: 'Creatives and marketplace management',
      body: 'High-volume social creatives, email visuals, website banners and product infographics, with day-to-day marketplace operations and sales growth for each brand.',
      shots: [],
    },
  ] as Engagement[],
};

/** The career, drawn one chapter after another. */
export const process = {
  eyebrow: 'Journey',
  heading: 'From founder to brand consultant.',
  steps: [
    {place: 'Weardo', when: '2012', tags: ['Sourcing', 'Manufacturing', 'Delivery'], img: 'tshirt', pos: '35% 50%', title: 'It starts with a T-shirt', body: 'Weardo began as an apparel business with no team to hand work to. So I learned every part of it myself, from sourcing and manufacturing to the parcel landing at someone\'s door.'},
    {place: 'Weardo', when: 'Growth', tags: ['HCL', 'Archies', 'Hallmark', 'Amazon', 'Flipkart', 'Myntra'], img: 'marketplace', pos: '55% 40%', title: 'Then the companies called', body: 'Corporate buyers like HCL, Archies and Hallmark came on board, and the storefront spread across Amazon, Flipkart, Myntra, Ajio and JioMart. Ten marketplaces, ten sets of rules, one very busy desk.'},
    {place: 'Weardo', when: '2024', tags: ['Aditya Birla Fashion & Retail'], img: 'handover', pos: '60% 50%', title: 'The handover', body: 'After a decade of building it, I negotiated the sale of Weardo\'s brand rights to Aditya Birla Fashion & Retail. A brand that began with nothing was now worth buying.'},
    {place: 'Spirit Pixels', when: 'After 2024', tags: ['Bain & Company', 'HCL', 'Archies', 'Cult.fit', 'Hyfit Gyms'], img: 'designer', pos: '40% 40%', title: 'Back to making things', body: 'With Weardo handed over, I went back to the craft. At Spirit Pixels I lead design and performance creative for Bain & Company, HCL, Archies, Cult.fit and Hyfit Gyms.'},
    {place: 'World of Brands', when: '2026', tags: ['Great Indian Gin', 'JINWOO Soju', 'YORU', 'Disco Panda'], img: 'spirits', pos: '50% 72%', title: 'A house of spirits', body: 'At World of Brands I look after Great Indian Gin, JINWOO Soju, YORU and Disco Panda: labels that must satisfy each state\'s excise rules, creator scripts, trade brochures and everything between.'},
    {place: 'Freelance', when: 'Ongoing', tags: ['Video', 'Design', 'Web'], img: 'studio', pos: '60% 50%', title: 'And always, the craft', body: 'In parallel I edit videos, design and build sites for D2C labels and creators, from the Cult.fit Unbound Championship to 4Play Videos and Learn French With Anks.'},
  ],
};

export const skills = {
  eyebrow: 'Skills',
  heading: 'What I do.',
  items: [
    {img: 'brand', pos: '50% 40%', title: 'Brand strategy', body: 'Working out what a brand should stand for and how it should sound, before a single post goes live.'},
    {tags: ['Meta', 'A/B tests'], img: 'performance', pos: '50% 60%', title: 'Performance marketing', body: 'Meta campaigns and creatives built to be clicked, with A/B variants to find what really works.'},
    {tags: ['Hyfit Gyms', 'Jamun gin'], img: 'launch', pos: '45% 35%', title: 'Product launches', body: 'The weeks of buzz before a launch and the first month after it, as with Hyfit Gyms and the Jamun gin.'},
    {img: 'label', pos: '60% 50%', title: 'Label and packaging', body: 'Labels that look right on the shelf and pass each state\'s excise rules, across four brands.'},
    {img: 'vendor', pos: '50% 40%', title: 'Vendor management', body: 'Suppliers and partners who deliver because the brief was clear and the numbers were fair.'},
    {img: 'influencer', pos: '40% 40%', title: 'Influencer and moment marketing', body: 'Reel scripts for creators and quick topical posts that ride a moment while it is still fresh.'},
    {img: 'ecommerce', pos: '50% 50%', title: 'E-commerce and D2C', body: 'Storefronts, shipping and marketplace listings: the unglamorous work that makes a brand sell.'},
    {tags: ['DaVinci Resolve', 'Premiere Pro', 'After Effects'], img: 'video', pos: '50% 55%', title: 'Video editing', body: 'Reels, YouTube series and launch films, cut in DaVinci Resolve, Premiere Pro and After Effects.'},
    {tags: ['Photoshop', 'Illustrator'], img: 'graphic', pos: '60% 45%', title: 'Graphic design', body: 'Social creatives, email visuals, banners and infographics, designed in Photoshop and Illustrator.'},
    {tags: ['WordPress', 'WooCommerce', 'Shopify'], img: 'web', pos: '50% 50%', title: 'Websites and landing pages', body: 'WordPress, WooCommerce, Shopify and hand-coded HTML, CSS and JavaScript microsites.'},
  ],
};

export const clients = {
  eyebrow: 'Clients',
  heading: 'Brands I have worked with.',
  logos: [
    ['Razorpay', 'Razorpay.jpg'], ['Hopr by Rapido', 'Hopr.jpg'], ['Noice', 'Noice.jpg'], ['Times Now', 'TimesNow.jpg'],
    ['IDFC First Bank', 'IDFC.jpg'], ['Cult.fit', 'Cultfit.jpg'], ['Hyfit', 'HYFIT.jpg'], ['Epigamia', 'Epigamia.jpg'],
    ['Apollo 24|7', 'Apollo 24-7.jpg'], ['Royal Enfield', 'Royal Enfield.jpg'], ['Ola Electric', 'Ola Electric.jpg'], ['Firefox', 'Firefox.jpg'],
    ['ShareChat', 'Sharechat.jpg'], ['Adidas', 'Adidas.jpg'], ['Woodland', 'Woodland.jpg'], ['Bain & Company', 'bain & company.jpg'],
    ['HCL', 'HCL2.jpg'], ['Archies', 'Archies.jpg'], ['Hallmark', 'Hallmark.jpg'], ['The Great Indian Gin', 'GIG.jpg'],
    ['Disco Panda', 'DP.jpg'], ['Jinwoo Soju', 'Jinwoo.jpg'], ['YORU', 'Yoru.jpg'], ['Indobevs', 'Indobevs.jpg'],
  ].map(([name, file]) => ({name, src: `Client Logo/${file}`})),
};

export const about = {
  eyebrow: 'About',
  heading: 'A founder who learned the craft.',
  blocks: [
    {title: 'How I work', body: 'I start by asking what the brand is really for, then build backwards. Strategy, design, video and code live in one head, so nothing gets lost in a hand-off.'},
    {title: 'Where I come from', body: 'I have sat on the founder\'s side of the table: paying vendors, chasing deliveries, watching every rupee. A B.Com (Honours) from Delhi University gave me the numbers, and the rest I learned by doing.'},
    {title: 'Always learning', body: 'When a tool can make the work better, from AI automation to a hand-coded site, I learn it. Ideas land best when I can build them myself.'},
  ],
};

export const contact = {
  eyebrow: 'Contact',
  heading: 'Say hi.',
  body: 'For brand, creative and performance work, write to me or find me on LinkedIn.',
};

export const portrait = {
  first: 'Karan',
  last: 'Aggarwal',
  role: 'Brand & marketing consultant',
  hint: 'Move your cursor. Click.',
};

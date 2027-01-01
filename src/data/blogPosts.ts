/**
 * Published blog posts. Shared by the /blog listing, /blog/:slug article pages
 * and the sitemap generator, so new posts appear everywhere automatically.
 */

export interface BlogPost {
  slug: string;
  featuredImage: string;
  imageAlt: string;
  title: string;
  excerpt: string;
  author: string;
  date: string; // ISO date, publication date
  updated?: string;
  readTime: string;
  category: string;
  /** Article body — array of paragraphs and section headings. */
  body: { heading?: string; paragraphs: string[] }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'how-music-distribution-works',
    featuredImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Professional music recording studio with mixing equipment',
    title: 'How music distribution actually works for independent artists',
    excerpt:
      'From upload to store delivery and royalty reporting — a plain-English walkthrough of the release journey and where MALPINOHDISTRO fits in.',
    author: 'MALPINOHDISTRO Team',
    date: '2026-05-12',
    readTime: '6 min read',
    category: 'Distribution',
    body: [
      {
        paragraphs: [
          'Getting a song onto streaming services is a supply-chain problem. Your audio, artwork and metadata have to be packaged to strict technical standards, validated, delivered to each store, then matched back to the reports those stores send out weeks later. Independent artists rarely see that machinery — they only see the release go live, or fail.',
          'MALPINOHDISTRO is an independent distribution company that runs that pipeline on your behalf. We work with established third-party music aggregators and distribution partners to place your release with digital streaming platforms, and we handle everything around it: validation, scheduling, store selection, reporting and payouts.',
        ],
      },
      {
        heading: '1. Preparing the release',
        paragraphs: [
          'Every release starts with the essentials: final masters, cover art that meets store specifications, correct track titles and credits, featured artists, language, explicit flags and songwriter information. Metadata mistakes are the single most common reason a release is rejected or shows up wrong on a store profile.',
          'Our release wizard walks through album info, artwork, tracks and distribution preferences step by step, and asks for a release date far enough ahead that stores have time to process and consider the release for editorial placement.',
        ],
      },
      {
        heading: '2. Review and delivery',
        paragraphs: [
          'Once submitted, a release is reviewed by our distribution team before it goes out. We check audio quality, artwork compliance, spelling, rights declarations and territory choices. Anything that would trip a store rejection gets flagged back to you with a note instead of silently failing.',
          'After approval the release is delivered through our distribution partners to the stores and territories you selected. You can follow its status from your dashboard at every stage.',
        ],
      },
      {
        heading: '3. Reporting and royalties',
        paragraphs: [
          'Streaming reports arrive on a delay — typically one to three months behind the month being reported. When they arrive, we ingest them, match every line to the correct release and track, and publish the results to your dashboard as reported streams and reported earnings, alongside downloadable monthly royalty statements.',
          'Earnings accumulate in your account balance in USD. When you are ready, you request a withdrawal from the dashboard and our finance team processes it.',
        ],
      },
      {
        heading: 'What this means for you',
        paragraphs: [
          'You focus on the music and the audience. Getting the release accepted, delivered and accounted for is our job — and every number we show you comes from what the stores actually reported, not an estimate.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-royalties-and-splits',
    featuredImage: 'https://images.unsplash.com/photo-1598653222000-6b7b7a552625?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Vinyl records representing music royalties and catalogue ownership',
    title: 'Understanding streaming royalties, splits and statements',
    excerpt:
      'What the numbers on your earnings page mean, why reporting lags, and how royalty splits keep collaborations clean.',
    author: 'MALPINOHDISTRO Team',
    date: '2026-04-28',
    readTime: '7 min read',
    category: 'Royalties',
    body: [
      {
        paragraphs: [
          'Streaming income confuses almost every artist at first, because a "stream" is not a fixed price. What you earn per play depends on the store, the listener\'s country, whether they pay for a subscription, and how the store divides its revenue pool that month. Two tracks with identical play counts can earn very different amounts.',
        ],
      },
      {
        heading: 'Why your earnings appear late',
        paragraphs: [
          'Stores close their books monthly and send reports afterwards. That means the streams you generated this month usually surface in your statements a month or more later. A quiet earnings page in week one of a release is normal, not a bug.',
          'On MALPINOHDISTRO, reported streams and reported earnings on your dashboard are only ever populated from statements we have actually received and processed — so you can trust them for planning.',
        ],
      },
      {
        heading: 'Splits for collaborations',
        paragraphs: [
          'If a track involves a co-writer, producer or featured artist, agree the percentages before release. Our royalty splits feature lets you set a split on a release, invite the collaborator by email, and have them confirm their share. Once accepted, their portion is tracked separately as reports come in — no spreadsheets, no awkward reconciliations later.',
        ],
      },
      {
        heading: 'Reading your statement',
        paragraphs: [
          'Monthly royalty statements are downloadable as branded PDFs from your earnings page. Each one breaks earnings down so you can see which releases and periods contributed to your balance, which is exactly the documentation you want when a manager, label or accountant asks questions.',
        ],
      },
    ],
  },
  {
    slug: 'release-checklist-before-you-submit',
    featuredImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Recording artist preparing a music release in a studio',
    title: 'The release checklist to run before you hit submit',
    excerpt:
      'A practical pre-flight list — artwork, metadata, timing, stores and rights — that prevents most store rejections and delays.',
    author: 'MALPINOHDISTRO Team',
    date: '2026-04-09',
    readTime: '5 min read',
    category: 'Guides',
    body: [
      {
        paragraphs: [
          'Most delayed releases are not delayed by stores. They are delayed by small, fixable problems in the submission. Run this list before you submit and you will avoid nearly all of them.',
        ],
      },
      {
        heading: 'Audio and artwork',
        paragraphs: [
          'Upload the final master, not a rough mix or a version with a producer tag you intend to remove. Cover art must be square, high resolution, free of URLs, social handles, prices or logos you do not own, and must not contain imagery you have no licence for.',
        ],
      },
      {
        heading: 'Metadata',
        paragraphs: [
          'Write the artist name exactly as it appears on your existing store profiles so the release lands on the right profile. Put features in the featured-artist field rather than baking them into the title. Mark explicit tracks honestly. Double-check spelling — corrections after delivery take time to propagate.',
        ],
      },
      {
        heading: 'Timing and stores',
        paragraphs: [
          'Choose a release date with a comfortable lead time. Early submission gives stores room to process the delivery and gives you a window to plan pre-save and pitch activity. Then confirm your store and territory selections match your promotion plan.',
        ],
      },
      {
        heading: 'Rights',
        paragraphs: [
          'Confirm you control everything in the recording: composition, samples, interpolations and any guest performance. Uncleared samples are the fastest route to a takedown. If a collaborator is owed a share, set the royalty split before release rather than after.',
        ],
      },
    ],
  },
  {
    slug: 'growing-an-audience-after-release-day',
    featuredImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Live music audience at a concert',
    title: 'Growing an audience after release day',
    excerpt:
      'Release day is the start, not the finish. How to use your analytics, catalogue and platform profiles to keep momentum.',
    author: 'MALPINOHDISTRO Team',
    date: '2026-03-22',
    readTime: '6 min read',
    category: 'Growth',
    body: [
      {
        paragraphs: [
          'The first 48 hours matter, but careers are built in the months after. The artists who compound growth treat every release as an entry point into a catalogue rather than a one-off event.',
        ],
      },
      {
        heading: 'Read your own data',
        paragraphs: [
          'Your dashboard shows reported streams by month, your top tracks and your best-performing releases. Use it to answer concrete questions: which song actually pulls listeners in, which release keeps earning long after launch, and which month a push made a measurable difference. Then repeat what worked.',
        ],
      },
      {
        heading: 'Claim your platform profiles',
        paragraphs: [
          'Verified artist profiles change how listeners and platforms treat you. Our Artist Hub walks you through requesting a YouTube Official Artist Channel and getting certified on TikTok, so your catalogue is grouped correctly and you control how your artist page looks.',
        ],
      },
      {
        heading: 'Release consistently',
        paragraphs: [
          'A steady release cadence gives you repeated opportunities to be discovered and gives recommendation systems fresh signals to work with. Plan several releases ahead instead of improvising each one, and let each drop point listeners back to the last.',
        ],
      },
      {
        heading: 'Celebrate the milestones',
        paragraphs: [
          'Streaming milestones are proof of momentum and great social content. As your reported streams cross each threshold, MALPINOHDISTRO unlocks a milestone achievement and generates a shareable promo card you can post to stories and feeds.',
        ],
      },
    ],
  },
  {
    "slug": "how-to-distribute-music-on-spotify",
    featuredImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Artist working in a recording studio preparing a release',
    "title": "How to Distribute Music on Spotify: A Guide for Independent Artists",
    "excerpt": "Understand the steps involved in preparing, submitting and managing a music release for Spotify through a digital music distributor.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Music Distribution",
    "body": [
      {
        "paragraphs": [
          "Getting music onto Spotify is not simply a matter of uploading an audio file to the streaming service. Most independent artists deliver recordings through a digital music distributor, which packages the audio, artwork and release information and sends that delivery into the music supply chain. The distributor also helps manage updates, takedowns and reporting.",
          "This guide explains the process and the decisions artists should make before submitting. Platform tools, eligibility rules and delivery requirements can change, so check current instructions from Spotify and your distributor before a release."
        ]
      },
      {
        "heading": "1. Prepare the recording and release information",
        "paragraphs": [
          "Finish and approve the master recording before submission. Check that the file is the intended final version, plays from beginning to end and contains no accidental rough mix, silence, clipping or unwanted producer tag. Prepare square cover artwork that meets your distributor's current technical and content rules.",
          "Collect the exact release title, primary artist name, featured artists, track order, language, genre, explicit-content status, songwriter and producer credits, and planned release date. Use consistent artist spelling so the delivery can be matched to the correct artist profile."
        ]
      },
      {
        "heading": "2. Choose a distributor and submit",
        "paragraphs": [
          "Compare distributors by fees, release limits, royalty terms, support, reporting, takedown process and supported stores. Confirm who controls the account and how you can retrieve your catalogue if you later change providers. Do not choose on the basis of a platform-count headline alone.",
          "Create the release in your distributor's dashboard, upload the audio and artwork, complete every metadata field and select the available stores and territories. Review the summary carefully. A distributor may perform its own review before forwarding an approved release."
        ]
      },
      {
        "heading": "3. Plan enough lead time",
        "paragraphs": [
          "Do not assume a release submitted today will appear tomorrow. Your distributor needs time to review the package and receiving services need time to process it. Allow a sensible buffer, especially if you plan a coordinated campaign or want to use platform pitching tools with their own deadlines.",
          "After delivery, monitor the status and check the live store listing. Confirm the artist name, artwork, title, track order and audio. If something is wrong, contact the distributor with the release identifier and a clear description rather than submitting a duplicate."
        ]
      },
      {
        "heading": "4. Claim and maintain your artist presence",
        "paragraphs": [
          "Once the music is available, use Spotify for Artists and follow Spotify's current process to access the correct artist profile. Check that the release appears on the intended page. If it has been matched to the wrong artist, report the issue through the appropriate support route.",
          "Keep your profile current with an accurate biography, images and links you have permission to use. A complete profile helps listeners recognise the artist, but does not guarantee playlist placement or a particular number of streams."
        ]
      },
      {
        "heading": "5. Measure results and keep records",
        "paragraphs": [
          "Use analytics from Spotify and your distributor to understand audience activity, saves, listener trends and reported earnings. Different systems update on different schedules. A stream count in an analytics dashboard is not the same as a final royalty statement.",
          "Keep copies of your master, artwork, metadata, agreements, ISRC and UPC information, and delivery confirmations. For the wider delivery chain, read our guide to how music distribution works. Explore MALPINOHDISTRO's distribution services and current plans when ready."
        ]
      }
    ]
  },
  {
    "slug": "what-is-an-isrc-code",
    featuredImage: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Audio recording equipment used to create and identify a master recording',
    "title": "What Is an ISRC Code? A Practical Guide for Independent Artists",
    "excerpt": "Learn what an ISRC identifies, when a recording needs one, how to avoid duplicate codes and why accurate recording metadata matters.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "7 min read",
    "category": "Music Metadata",
    "body": [
      {
        "paragraphs": [
          "An ISRC, or International Standard Recording Code, identifies a specific sound recording or music video. It helps the music industry distinguish one recording from another as it is distributed, reported and referenced. It identifies the recording, not an artist's entire catalogue and not the musical composition itself.",
          "Artists often encounter ISRCs during digital distribution. Understanding the code can help you maintain accurate release records, avoid accidental duplication and make catalogue transfers less confusing."
        ]
      },
      {
        "heading": "What an ISRC identifies",
        "paragraphs": [
          "An ISRC is associated with a particular recording. A studio version, live version, radio edit or materially different remix will generally be treated as a distinct recording and may need its own identifier. The same recording delivered to multiple services should normally retain the same ISRC.",
          "An ISRC is not copyright registration, proof of ownership or a substitute for a written agreement. It does not by itself establish who wrote a song, who owns the master or who is entitled to royalties. Keep contracts and rights documentation separately."
        ]
      },
      {
        "heading": "When a recording needs a code",
        "paragraphs": [
          "A new recording prepared for commercial distribution will typically be assigned an ISRC as part of the release workflow. If a recording already has a valid ISRC, check the original distributor or rights-holder records before generating another one.",
          "A new mix, edit, live performance or remaster should be assessed on its own facts. Do not assume every change requires a new code or that every version can share the old one. Follow current ISRC guidance and ask your distributor when unclear."
        ]
      },
      {
        "heading": "Avoid common ISRC mistakes",
        "paragraphs": [
          "Keep a catalogue record with track title, version description, primary artist, release title, ISRC, master owner and first-release date. Store the exact code against the exact audio master, especially when working with multiple producers, labels or distributors.",
          "Do not copy a code from an unrelated track, invent one or create a fresh code simply because you are moving distributors. Before a catalogue migration, obtain a complete list of existing identifiers and confirm they can be preserved."
        ]
      },
      {
        "heading": "ISRC versus UPC or EAN",
        "paragraphs": [
          "An ISRC identifies an individual recording. A UPC or EAN commonly identifies a release package, such as a single, EP or album. A multi-track release can have one release-level barcode and a separate ISRC for each recording.",
          "For more on release-level identification, read our companion guide to UPC codes in music distribution. Accurate identifiers and credits make catalogue management more reliable, but do not guarantee acceptance by a particular service."
        ]
      }
    ]
  },
  {
    "slug": "what-is-a-upc-code-in-music",
    featuredImage: 'https://images.unsplash.com/photo-1557683316-973673baf926?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Barcode and digital release identification concept',
    "title": "What Is a UPC Code in Music Distribution? Singles, EPs and Albums Explained",
    "excerpt": "Understand release-level barcodes, how UPC and EAN identifiers differ from ISRCs, and what to record before distributing a release.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "7 min read",
    "category": "Music Metadata",
    "body": [
      {
        "paragraphs": [
          "A UPC is a product barcode identifier used in retail and music supply chains. In digital music distribution, a UPC or related EAN identifier is commonly associated with a release package, such as a single, EP or album. It helps identify that release as a product across catalogues and reporting systems.",
          "Artists sometimes confuse a UPC with an ISRC. The two codes identify different things: a UPC or EAN identifies the release package, while an ISRC identifies an individual sound recording."
        ]
      },
      {
        "heading": "What a release barcode is used for",
        "paragraphs": [
          "A release-level identifier helps distinguish one product from another. An album edition and a separately packaged deluxe edition may be treated as different products. A distributor may assign or manage the barcode during submission, depending on its workflow and service terms.",
          "Keep the identifier connected to the release it represents. Record it alongside the release title, artist, track list, release date, label information and the ISRC for each track."
        ]
      },
      {
        "heading": "UPC, EAN and ISRC: the difference",
        "paragraphs": [
          "UPC is a barcode format widely used in North America, while EAN is used internationally in retail identification. Music delivery systems may refer to a UPC/EAN or simply a release barcode. The exact format accepted can depend on the distributor's workflow.",
          "An ISRC is not a release barcode. If an album contains twelve recordings, each recording can have its own ISRC while the album package has one release-level UPC or EAN."
        ]
      },
      {
        "heading": "Should you create your own UPC?",
        "paragraphs": [
          "Do not purchase, generate or reuse a barcode without checking your distributor's instructions. Some distributors assign a release identifier during submission; others may allow you to provide one you already control. Avoid duplicate or unrelated identifiers and retain a record of the code used.",
          "If you are re-releasing a product, changing its track list, creating a new edition or moving a catalogue, ask whether the existing identifier should be retained or whether the new product needs a different one."
        ]
      },
      {
        "heading": "A catalogue record to maintain",
        "paragraphs": [
          "For every release, record the title, primary artist, version or edition, release date, UPC/EAN, track list, individual ISRCs, label name and rights contacts. Keep the original delivery confirmation and any later correction history.",
          "Identifiers are only one part of a clean release. Check the audio, artwork, credits, ownership permissions and metadata before delivery. Our release checklist covers the wider preparation process."
        ]
      }
    ]
  },
  {
    "slug": "how-music-streaming-royalties-work",
    featuredImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Musician performing on stage as listeners stream recorded music',
    "title": "How Music Streaming Royalties Work: What Artists Should Know",
    "excerpt": "A clear explanation of why there is no universal per-stream rate, how revenue is calculated and why reported earnings can vary.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Royalties",
    "body": [
      {
        "paragraphs": [
          "One of the most common questions independent artists ask is how much a streaming service pays for one play. There is no single universal rate that applies to every stream. Revenue depends on a combination of factors, and the amount ultimately reported can vary by service, territory, subscription type, period and rights arrangements.",
          "Understanding the process is more useful than relying on a fixed online calculator. A calculator can illustrate assumptions, but cannot predict an actual statement without the relevant service, territory, contract and reporting data."
        ]
      },
      {
        "heading": "Why there is no fixed payment per stream",
        "paragraphs": [
          "Many services calculate recording royalties using revenue-pool or market-share approaches rather than promising the same fixed amount for every play. Subscription and advertising revenue, the listener's market, service policies and eligible listening can all affect the calculation.",
          "A stream count alone does not tell the whole story. Two artists with the same number of reported streams may receive different amounts because listening happened in different markets, on different service tiers or under different rights agreements."
        ]
      },
      {
        "heading": "The recording and composition are different rights",
        "paragraphs": [
          "The sound recording, often called the master, is distinct from the underlying musical composition and lyrics. Different parties may own or administer these rights, and different royalty flows may apply to each.",
          "A distributor's recording-royalty statement should not automatically be treated as a complete account of every possible income stream connected to a song. Songwriters, publishers, performers and master owners should understand which rights they control."
        ]
      },
      {
        "heading": "Why statements arrive after streams",
        "paragraphs": [
          "Streaming services and their reporting partners need time to close reporting periods, process usage data and send statements through the distribution chain. A distributor then has to ingest, validate and match the information to the correct releases and recordings.",
          "A dashboard that has not yet received a report should not be interpreted as proof that no one listened. Equally, an estimated stream count should not be presented as final royalty income. Check the reporting period and statement date."
        ]
      },
      {
        "heading": "How artists can review earnings",
        "paragraphs": [
          "Keep records of release identifiers, ownership arrangements, royalty splits and distributor statements. Compare like with like: the same reporting period, service scope and currency. If a statement looks unusual, ask for the source period and release-level detail.",
          "MALPINOHDISTRO displays reported information received and processed through its distribution workflow. For more on reading statements and agreeing collaborator shares, see our guide to streaming royalties, splits and statements."
        ]
      }
    ]
  },
  {
    "slug": "why-music-releases-get-rejected",
    featuredImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Studio mixing desk and audio production equipment',
    "title": "Why Music Releases Get Rejected: Common Distribution Problems and How to Fix Them",
    "excerpt": "Learn why a release may be held or rejected and how to resolve audio, artwork, metadata, rights and platform-policy problems.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Release Preparation",
    "body": [
      {
        "paragraphs": [
          "A release rejection can be frustrating, especially when an artist has announced a date or paid for promotion. In many cases, however, the problem is a correctable issue in the audio, artwork, metadata, rights information or the content itself. A distributor reviews a submission before delivery, and a receiving service may also apply its own rules.",
          "There is no single checklist that guarantees acceptance everywhere. Requirements vary by service and can change. Treat the rejection reason as a specific instruction to investigate, not as a reason to upload the same package repeatedly."
        ]
      },
      {
        "heading": "Audio and file problems",
        "paragraphs": [
          "A file may be returned for correction if it is corrupt, incomplete, in the wrong format, contains unintended silence or noise, or does not match the version described in the metadata. Listen to the complete export before uploading and confirm that it is the final approved master.",
          "Do not try to disguise a recording problem by changing its file name or extension. Export a proper master using the distributor's current technical specifications. If the issue is unclear, ask for the exact track and time range that needs attention."
        ]
      },
      {
        "heading": "Artwork and branding issues",
        "paragraphs": [
          "Cover artwork may fail review when it contains low-resolution imagery, misleading text, unlicensed logos, URLs, contact details, prices, platform branding or content that does not comply with a service's rules. Artwork should accurately represent the release and must not imply endorsements that do not exist.",
          "Use artwork you own or have permission to use. Check that the title and artist details match the release metadata, and inspect the final image at full size. Do not assume an image accepted by a social network will meet music-store requirements."
        ]
      },
      {
        "heading": "Metadata and artist identity",
        "paragraphs": [
          "Incorrect artist roles, misspelled names, duplicated titles, inconsistent versions, missing credits or inaccurate explicit-content flags can cause a release to be held or displayed incorrectly. Enter featured artists in the appropriate role field where available.",
          "For an existing artist, use the correct profile information and provide store profile links if requested. Do not create a new artist identity to work around a matching problem. Correct metadata before delivery because changes can take time to propagate."
        ]
      },
      {
        "heading": "Rights, samples and policy concerns",
        "paragraphs": [
          "You must have the rights and permissions needed to distribute the recording. Consider the composition, master, samples, interpolations, beats, guest performances and third-party material. A beat licence may limit usage, monetisation, territories or distribution; read the actual agreement.",
          "A release can also be rejected if its content or presentation violates a service's rules. Read the reason, gather the relevant licence or corrected files, and respond through the distributor's review process. Our pre-submission release checklist can help catch common issues."
        ]
      }
    ]
  },
  {
    "slug": "music-release-promotion-plan",
    featuredImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Live music audience at a concert',
    "title": "How to Promote a Music Release Before and After Release Day",
    "excerpt": "Build a practical release campaign with clear goals, short-form content, fan communication, smart links and post-release follow-through.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Artist Growth",
    "body": [
      {
        "paragraphs": [
          "A release campaign works best when it gives people several meaningful ways to discover and remember a song. Posting the cover once on release day is rarely a complete plan. Artists can prepare their story, build anticipation, make it easy to find the music and continue communicating after the initial announcement.",
          "There is no guaranteed formula for streams or viral reach. The right campaign depends on the artist's audience, genre, budget, capacity and goals. Start with a plan you can execute consistently rather than copying a campaign designed for a much larger team."
        ]
      },
      {
        "heading": "Set one clear campaign goal",
        "paragraphs": [
          "Decide what success means for this release. It might be reaching existing fans, attracting new listeners, driving people to a show, building an email list, increasing saves or introducing a new artist identity. Choose a small number of measurable indicators that match the goal.",
          "Set a realistic budget and assign responsibilities. If you work with a manager, producer, label or content creator, agree who approves artwork, edits videos, posts updates, responds to fans and checks links."
        ]
      },
      {
        "heading": "Prepare before release day",
        "paragraphs": [
          "Create short clips, behind-the-scenes moments, lyric explanations, performance footage and visual assets. Each post should give a listener a reason to care about the song, not just repeat the release date. Make sure you have permission to use any footage, artwork or third-party material.",
          "Prepare a reliable smart link or landing page that points fans to the services where the release is available. Test links on a phone and desktop, check that the correct artwork and title appear, and ensure the destination does not send listeners to the wrong artist or version."
        ]
      },
      {
        "heading": "Make release day easy to act on",
        "paragraphs": [
          "Publish the main announcement with a clear call to action. Pin or highlight the link where appropriate, share a short explanation of the song and thank the people who helped make it. Ask fans to listen, save or share if they genuinely enjoy it; avoid misleading incentives or artificial engagement tactics.",
          "Check the live store pages and report incorrect artist mapping, artwork or metadata through the distributor. Keep a record of the links you share so that you can update a campaign destination if a store page changes."
        ]
      },
      {
        "heading": "Keep the campaign moving",
        "paragraphs": [
          "After release day, share different angles: the story behind a lyric, a live performance, a fan response, a production detail or a connection to an older track. Review analytics after enough data is available and compare results across the same time windows.",
          "Use what you learn to improve the next release. Which content led to meaningful visits? Which audience responded? Did the smart link work correctly? Our guide to growing an audience after release day explores the longer-term work."
        ]
      }
    ]
  },
  {
    "slug": "royalty-splits-for-artists-and-producers",
    featuredImage: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Musicians collaborating during a live performance',
    "title": "Music Royalty Splits Explained: How Artists, Producers and Collaborators Can Agree Shares",
    "excerpt": "A practical guide to documenting royalty shares, distinguishing master and publishing rights, and avoiding disputes between collaborators.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Royalties",
    "body": [
      {
        "paragraphs": [
          "A collaboration can involve singers, featured artists, producers, songwriters, beatmakers and other contributors. When a recording begins earning income, unclear expectations about who receives what can become a dispute. The safest time to discuss shares is before release, while everyone can review the terms calmly.",
          "A royalty split is an agreed allocation of a defined income stream. It is not automatically the same as ownership of the master, ownership of the composition, a producer fee or a publishing agreement. Write down exactly what the percentages apply to."
        ]
      },
      {
        "heading": "Separate master rights from composition rights",
        "paragraphs": [
          "The master is the particular sound recording. The composition is the underlying music and lyrics. One person or company may own the master while several writers share the composition, or the parties may have a different arrangement. Identify which rights and revenue are being discussed.",
          "A distributor's split tool may allocate income the distributor receives and processes for a recording. It may not administer publishing income, neighbouring rights or every other payment associated with the song. Read the platform terms and your agreements."
        ]
      },
      {
        "heading": "Agree the terms before release",
        "paragraphs": [
          "Discuss each contributor's role, the income stream being split, the percentage, whether the share is calculated before or after specified deductions, and when payments are due. Also agree what happens if a contributor leaves, a track is remixed, the recording is taken down or a dispute arises.",
          "Put the agreement in writing and make sure every participant understands it. A message thread may not cover all details needed for a long-term rights arrangement. For significant catalogues or complex deals, seek advice from a qualified music lawyer or rights professional."
        ]
      },
      {
        "heading": "Check that percentages add up",
        "paragraphs": [
          "If parties are dividing 100 percent of a defined pool, confirm the agreed percentages total 100 percent and no contributor has been omitted. A hypothetical arrangement might allocate 50 percent to a lead artist, 25 percent to a producer and 25 percent to a featured artist. Those numbers are illustration only, not an industry standard.",
          "Record each participant's name, role, contact email and agreed share. Make sure the names in the agreement match the people who will receive invitations or payments in the relevant system."
        ]
      },
      {
        "heading": "Keep records and review statements",
        "paragraphs": [
          "Save signed agreements, split confirmations, release identifiers, payment records and royalty statements. When a report arrives, check that the correct release and period are included and that the split is applied to the intended income. Raise discrepancies with supporting details.",
          "MALPINOHDISTRO provides a royalty-splits workflow for collaborators on eligible releases. Review the feature's current terms and use a separate written agreement for the underlying rights arrangement. For a broader introduction, read our guide to streaming royalties and statements."
        ]
      }
    ]
  },
  {
    "slug": "how-to-start-an-independent-record-label",
    featuredImage: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Independent music team working around a live music event',
    "title": "How to Start an Independent Record Label: A Practical Guide",
    "excerpt": "Plan your label's identity, rights agreements, finances, artist relationships, release operations and distribution before signing your first act.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "9 min read",
    "category": "Record Labels",
    "body": [
      {
        "paragraphs": [
          "Starting an independent record label is more than choosing a name and uploading music. A label takes responsibility for business decisions around recordings, budgets, rights, release schedules, marketing, accounting and relationships with artists. A clear operating plan helps prevent misunderstandings as the catalogue grows.",
          "You do not need to imitate a major label to build a professional independent operation. Start with a manageable roster, transparent agreements and repeatable processes. Legal and tax requirements depend on where the business operates, so confirm local obligations before trading."
        ]
      },
      {
        "heading": "1. Define the label's purpose and business model",
        "paragraphs": [
          "Decide what kind of music the label will focus on, which artists it wants to serve and what value it can genuinely provide. Some labels fund recording and promotion; others focus on releasing music for artists who retain more control. Your model should be clear enough that an artist understands what the label contributes and expects in return.",
          "Prepare a budget for recording, artwork, video, distribution, marketing, administration and professional services. Identify how the label will earn revenue and how long it can operate if releases take time to recover costs. Avoid promising services the business cannot fund."
        ]
      },
      {
        "heading": "2. Set up the business and keep records",
        "paragraphs": [
          "Choose an appropriate business structure and complete the registrations, tax setup, banking and record-keeping required in your jurisdiction. Use a dedicated business account where appropriate and keep receipts, invoices, agreements and payment records organised.",
          "Create a label identity that can be used consistently across release metadata, artwork, websites and communications. Check that the name is available for the intended use and do not use another company's branding or imply a partnership that does not exist."
        ]
      },
      {
        "heading": "3. Put artist and rights agreements in writing",
        "paragraphs": [
          "Clarify who owns the master, who controls the composition, what rights are licensed to the label, the term and territory, how income is calculated, what costs may be recouped, how statements are delivered and what happens when the agreement ends. Define marketing and approval responsibilities too.",
          "Avoid copying a contract from the internet and assuming it fits your deal. Recording agreements can have long-term consequences. For meaningful commitments, ask a qualified music lawyer in the relevant jurisdiction to review the agreement and explain its practical effects."
        ]
      },
      {
        "heading": "4. Build a repeatable release operation",
        "paragraphs": [
          "Create a release calendar and a standard checklist for audio masters, artwork, metadata, credits, identifiers, rights clearances and promotional assets. Decide who checks each item and who can approve a release. Keep a secure catalogue record so every master can be traced to its agreement and delivery history.",
          "Choose a distributor based on multi-artist management, catalogue ownership and transfer policies, reporting detail, support, pricing, store coverage and payout terms. Confirm the exact services included rather than relying on a marketing headline."
        ]
      },
      {
        "heading": "5. Manage artists transparently",
        "paragraphs": [
          "Give each artist clear information about release status, campaign plans, statements and decisions that affect their music. Set regular check-ins and keep written records of approvals. A small label can build trust through consistency and timely communication even when it cannot match larger companies' budgets.",
          "MALPINOHDISTRO's label distribution page explains the tools available for managing multiple artist accounts and coordinating releases. Compare those capabilities with your actual workflow, and build the label around sustainable relationships."
        ]
      }
    ]
  },
  {
    "slug": "music-distribution-in-nigeria-guide",
    featuredImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Crowd enjoying a live music performance in Nigeria',
    "title": "Music Distribution in Nigeria: A Guide for Independent Artists and Labels",
    "excerpt": "What Nigerian artists and labels should consider when choosing a distributor, preparing releases, managing rights and tracking royalties.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "9 min read",
    "category": "Music Distribution",
    "body": [
      {
        "paragraphs": [
          "Nigeria has a diverse and internationally influential music scene, and independent artists can reach listeners beyond their home market through digital distribution. But access to streaming services is only one part of building a sustainable music career. Artists also need reliable metadata, clear rights, a release plan, transparent financial records and a way to communicate with listeners.",
          "This guide focuses on practical decisions for Nigerian artists and labels. Store availability, payment options, tax rules and rights administration can change, so verify current terms with each service, distributor and relevant local authority."
        ]
      },
      {
        "heading": "Choose a distributor based on the service",
        "paragraphs": [
          "Compare fees, release limits, supported stores, territory options, customer support, reporting, withdrawal rules, rights policies and catalogue transfer process. Ask how long review and delivery normally take, what happens when a store rejects a release and how corrections or takedowns are handled.",
          "Confirm whether the distributor works directly with stores or through other distribution partners, and understand who is responsible for support at each stage. Be cautious about guaranteed stream counts, guaranteed playlist placement or promises that sound too good to be true. Distribution delivers music; it does not create an audience automatically."
        ]
      },
      {
        "heading": "Prepare music and metadata carefully",
        "paragraphs": [
          "Before submission, approve the final master and artwork, confirm artist spelling and track titles, list every contributor correctly, set explicit-content information accurately and gather required rights permissions. Keep ISRCs and release barcodes in a catalogue record, especially if you release through more than one company over time.",
          "For collaborations, agree master ownership, composition shares, producer terms and featured-artist payments in writing. If you use a leased beat, sample or interpolation, read the licence carefully and confirm that it permits the intended commercial distribution and territories."
        ]
      },
      {
        "heading": "Plan for local and international audiences",
        "paragraphs": [
          "Build a release campaign around the audience you can reach and the story behind the music. Use short-form video, live performances, community radio where relevant, creator collaborations and a tested smart link. Choose channels that make sense for the genre and audience rather than trying to be everywhere at once.",
          "If targeting listeners outside Nigeria, keep your artist identity and release information consistent. Provide clear credits, accessible links and promotional materials that explain the music without relying on stereotypes or assuming every listener has the same cultural context."
        ]
      },
      {
        "heading": "Understand royalties, currency and reporting delays",
        "paragraphs": [
          "Streaming services do not pay one universal fixed amount per play. Reported earnings can vary by service, territory, subscription type, rights arrangements and reporting period. Statements may arrive well after listening activity, so do not treat a recent stream count as immediately payable income.",
          "Ask the distributor how statements are delivered, which currency is used, what minimum withdrawal rules apply, what fees or conversion costs may arise and what identity or tax documentation is required. Keep your own records and reconcile payments against statements. Never share passwords or one-time security codes with anyone claiming to help collect royalties."
        ]
      },
      {
        "heading": "Build a sustainable independent operation",
        "paragraphs": [
          "Budget for recording, mixing, artwork, promotion and administration instead of assuming streaming income will repay every cost quickly. Labels should use written agreements, track recoupable expenses clearly and give artists understandable statements. Both should plan releases ahead and keep secure copies of catalogue information.",
          "MALPINOHDISTRO is a Nigeria-based independent music distribution company working with third-party distribution partners. Explore the distribution, artist and label pages to understand the services currently offered, and review published pricing and terms before signing up."
        ]
      }
    ]
  },
  {
    "slug": "how-to-choose-a-music-distributor",
    featuredImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Artist reviewing music production and release options',
    "title": "How to Choose a Music Distributor: 10 Questions Independent Artists Should Ask",
    "excerpt": "Compare distribution fees, royalties, store delivery, support, reporting and catalogue ownership before choosing a music distributor.",
    "author": "MALPINOHDISTRO Team",
    "date": "2027-01-01",
    "readTime": "8 min read",
    "category": "Music Distribution",
    "body": [
      {
        "paragraphs": [
          "Choosing a music distributor is a business decision, not just an upload decision. The company you choose may handle delivery of recordings, relay store reports, manage corrections and takedowns, and provide systems for monitoring your catalogue. A low headline price is not necessarily the best value if important services or support are missing.",
          "Compare the actual terms that apply to your account and territory. Features, store relationships and policies can change, so ask for written answers to important questions before committing your catalogue."
        ]
      },
      {
        "heading": "1. What stores and territories are included?",
        "paragraphs": [
          "Ask which streaming services and digital stores the distributor can deliver to, whether delivery is available in the territories you need, and whether any destinations require separate approval. A long platform list is useful only if it reflects the stores relevant to your audience and release plan.",
          "Check whether the distributor can deliver music videos, lyrics, user-generated-content monetisation or other specialist services if you need them. Do not assume those features are included in a standard audio distribution plan."
        ]
      },
      {
        "heading": "2. What will it cost over time?",
        "paragraphs": [
          "Understand setup fees, per-release fees, annual subscriptions, renewal terms, additional artist charges, payment processing costs and optional services. Work out the likely total cost over the period you expect to use the service, not just the first payment.",
          "Ask what happens if a subscription expires or a payment fails. Confirm whether your music remains available, whether renewals are automatic and what steps are required to avoid an unexpected interruption."
        ]
      },
      {
        "heading": "3. How are royalties calculated and paid?",
        "paragraphs": [
          "Read the royalty terms carefully. Confirm what share of the income the distributor receives is credited to you, what deductions may apply, which currency is used, how statements are delivered and whether minimum withdrawal thresholds exist.",
          "Ask how often withdrawals can be requested, which payment methods are supported in your country and what identity or tax information is required. Never rely on a verbal promise that contradicts the written agreement."
        ]
      },
      {
        "heading": "4. Who controls the catalogue and identifiers?",
        "paragraphs": [
          "Clarify who owns the master recording and whether the distributor receives only the licence needed to deliver it. Ask how you can retrieve your audio, artwork, metadata, ISRCs, UPC/EANs and delivery history if you move to another provider.",
          "Understand the takedown process and whether there are fees, notice periods or conditions for removing releases. A catalogue migration is easier when you retain accurate records and know who can authorise changes."
        ]
      },
      {
        "heading": "5. What support and review process are available?",
        "paragraphs": [
          "Find out how to contact support, what information to include in a ticket and how release rejections or urgent metadata problems are handled. Check whether the distributor explains a rejection reason and provides a route to submit corrected material.",
          "Ask how long reviews normally take, but treat any estimate as an estimate rather than a guaranteed delivery date. Stores make their own processing decisions after delivery."
        ]
      },
      {
        "heading": "6. Does the service fit your team?",
        "paragraphs": [
          "A solo artist may need a simple release workflow, while a label may need multiple artist profiles, team permissions, royalty splits and consolidated reporting. Choose based on the way you actually work today and the capabilities you reasonably expect to need as the catalogue grows.",
          "Compare the dashboard, user roles, collaboration tools and reporting detail. Ask for a demonstration or inspect the product before moving a large catalogue."
        ]
      },
      {
        "heading": "A practical final checklist",
        "paragraphs": [
          "Before signing up, save the current pricing page and terms, confirm supported stores and payment methods, understand royalty calculations, check catalogue exit procedures and verify how support works. If anything is unclear, ask for written clarification.",
          "MALPINOHDISTRO supports independent artists and record labels through distribution partners. Review our distribution, artist and label pages and current pricing so you can decide whether the service fits your release needs."
        ]
      }
    ]
  }
];

export const getPostBySlug = (slug: string) => blogPosts.find((p) => p.slug === slug);

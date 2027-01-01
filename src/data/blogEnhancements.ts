/** Editorial enhancements for each published article: in-body imagery and useful references. */
export interface BlogInlineImage { src: string; alt: string; caption: string; afterSection: number; }
export interface BlogResourceLink { url: string; label: string; kind: 'internal' | 'external'; afterSection: number; }
export interface BlogEnhancement { inlineImages: BlogInlineImage[]; resources: BlogResourceLink[]; }

export const blogEnhancements: Record<string, BlogEnhancement> = {
  "how-music-distribution-works": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Music producer working at a digital audio workstation",
        "caption": "A release begins with a finished recording and accurate production files.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Professional studio mixing console",
        "caption": "A distribution workflow includes quality checks, delivery and reporting.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/release-checklist-before-you-submit",
        "label": "Use the pre-release checklist",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/understanding-royalties-and-splits",
        "label": "Understand royalty statements and splits",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://support.spotify.com/us/artists/article/metadata-formatting-guidelines/",
        "label": "Spotify music metadata guidelines",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://isrc.ifpi.org/isrc-standard",
        "label": "IFPI: the ISRC standard",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "understanding-royalties-and-splits": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1100&q=82",
        "alt": "Musicians performing together on stage",
        "caption": "Collaboration agreements should be settled before a release goes live.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1100&q=82",
        "alt": "Singer performing under stage lights",
        "caption": "Streaming income depends on multiple factors and is not a universal fixed rate.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/royalty-splits-for-artists-and-producers",
        "label": "Read the guide to royalty splits",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "/how-music-streaming-royalties-work",
        "label": "Learn how streaming royalties work",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://loudandclear.byspotify.com/",
        "label": "Spotify Loud & Clear: streaming economics",
        "kind": "external",
        "afterSection": 0
      },
      {
        "url": "https://www.ifpi.org/our-industry/",
        "label": "IFPI: the recorded music industry",
        "kind": "external",
        "afterSection": 1
      }
    ]
  },
  "release-checklist-before-you-submit": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1100&q=82",
        "alt": "Artist preparing a recording in a studio",
        "caption": "Final masters and release artwork should be checked before upload.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Audio mixing desk and studio monitors",
        "caption": "A careful technical review can catch problems before delivery.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/how-to-distribute-music-on-spotify",
        "label": "See how a release reaches Spotify",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "/why-music-releases-get-rejected",
        "label": "Learn why releases are rejected",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://support.spotify.com/us/artists/article/metadata-formatting-guidelines/",
        "label": "Spotify metadata formatting guidelines",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.apple.com/apple-music/",
        "label": "Apple Music",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "growing-an-audience-after-release-day": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1100&q=82",
        "alt": "Concert audience watching a live performance",
        "caption": "Live experiences can turn casual listeners into a community.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1100&q=82",
        "alt": "Crowd at a music concert",
        "caption": "A consistent release plan gives fans more opportunities to reconnect.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/music-release-promotion-plan",
        "label": "Build a music release promotion plan",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "/how-to-distribute-music-on-spotify",
        "label": "Prepare your next Spotify release",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://artists.spotify.com/",
        "label": "Spotify for Artists",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.artists.youtube/resources/",
        "label": "YouTube for Artists resources",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "how-to-distribute-music-on-spotify": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Music producer working in a recording studio",
        "caption": "Prepare the final master and release metadata before distribution.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Studio mixing console and monitors",
        "caption": "Review the delivered release details once it appears in your artist tools.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/how-music-distribution-works",
        "label": "Understand the full music distribution process",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/release-checklist-before-you-submit",
        "label": "Check your release before submission",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://support.spotify.com/us/artists/article/unreleased-music-in-spotify-for-artists/",
        "label": "Spotify: unreleased music in Spotify for Artists",
        "kind": "external",
        "afterSection": 2
      },
      {
        "url": "https://support.spotify.com/us/artists/article/pitching-music-and-videos-to-playlist-editors/",
        "label": "Spotify: pitch music to playlist editors",
        "kind": "external",
        "afterSection": 3
      }
    ]
  },
  "what-is-an-isrc-code": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Audio recording session in a music studio",
        "caption": "An ISRC identifies a particular sound recording, not the artist's entire catalogue.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Recording studio equipment",
        "caption": "Keep each recording's identifier attached to its exact master and version.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/what-is-a-upc-code-in-music",
        "label": "Compare ISRC with UPC release codes",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "/release-checklist-before-you-submit",
        "label": "Review metadata before release",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "https://isrc.ifpi.org/isrc-standard",
        "label": "IFPI: ISRC standard",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.iso.org/standard/64817.html",
        "label": "ISO 3901: International Standard Recording Code",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "what-is-a-upc-code-in-music": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Abstract barcode and product identification graphic",
        "caption": "A release-level barcode identifies a package such as a single, EP or album.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Music production studio",
        "caption": "A multi-track release can have a barcode for the package and an ISRC for each recording.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/what-is-an-isrc-code",
        "label": "Learn what an ISRC identifies",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "/release-checklist-before-you-submit",
        "label": "Prepare release metadata correctly",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://www2.gs1.org/standards/id-keys/gtin",
        "label": "GS1: Global Trade Item Number (GTIN)",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://isrc.ifpi.org/isrc-standard",
        "label": "IFPI: ISRC standard",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "how-music-streaming-royalties-work": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1100&q=82",
        "alt": "Artist performing live on stage",
        "caption": "Streaming revenue is distributed through a broader licensing and reporting system.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1100&q=82",
        "alt": "Musicians performing together",
        "caption": "Accurate rights information helps the right parties receive their agreed shares.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/understanding-royalties-and-splits",
        "label": "Understand statements and royalty splits",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/royalty-splits-for-artists-and-producers",
        "label": "Explore collaboration splits",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://loudandclear.byspotify.com/",
        "label": "Spotify Loud & Clear",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.ifpi.org/our-industry/",
        "label": "IFPI: recorded music industry information",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "why-music-releases-get-rejected": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Music studio mixing console",
        "caption": "Technical review starts with the audio file, artwork and metadata.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Producer checking an audio session",
        "caption": "A final quality-control pass can prevent avoidable submission problems.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/release-checklist-before-you-submit",
        "label": "Use the full release checklist",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/how-to-distribute-music-on-spotify",
        "label": "Understand delivery and review",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://support.spotify.com/us/artists/article/metadata-formatting-guidelines/",
        "label": "Spotify metadata guidelines",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://help.apple.com/itc/musicstyleguide/en.lproj/static.html",
        "label": "Apple media delivery and account resources",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "music-release-promotion-plan": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1100&q=82",
        "alt": "Audience at a live music event",
        "caption": "Promotion works best when release activity connects with real fan experiences.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1100&q=82",
        "alt": "Crowd enjoying a concert",
        "caption": "Plan content and audience touchpoints before and after release day.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/growing-an-audience-after-release-day",
        "label": "Continue growing after release day",
        "kind": "internal",
        "afterSection": 2
      },
      {
        "url": "/how-to-distribute-music-on-spotify",
        "label": "Prepare your Spotify release",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://artists.spotify.com/",
        "label": "Spotify for Artists promotion tools",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.artists.youtube/resources/",
        "label": "YouTube for Artists resources",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "royalty-splits-for-artists-and-producers": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1100&q=82",
        "alt": "Artists collaborating on a live performance",
        "caption": "Agree ownership and payment terms with collaborators before release.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1100&q=82",
        "alt": "Music production session",
        "caption": "Keep written split agreements aligned with the recording and contributor credits.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/understanding-royalties-and-splits",
        "label": "Understand royalty statements",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/how-music-streaming-royalties-work",
        "label": "Learn how streaming royalties are calculated",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://www.wipo.int/copyright/en/",
        "label": "WIPO: copyright basics",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.copyright.gov/engage/musicians/",
        "label": "U.S. Copyright Office: resources for musicians",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "how-to-start-an-independent-record-label": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1100&q=82",
        "alt": "Independent musicians performing together",
        "caption": "A label's foundation is built around a clear roster, agreements and release plan.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Recording studio production desk",
        "caption": "Set up reliable processes for masters, metadata, rights and delivery.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/labels",
        "label": "Explore MALPINOHDISTRO label tools",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/distribution",
        "label": "Understand the distribution workflow",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://www.wipo.int/copyright/en/",
        "label": "WIPO: copyright information",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.ifpi.org/our-industry/",
        "label": "IFPI: recorded music industry",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "music-distribution-in-nigeria-guide": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1100&q=82",
        "alt": "Live music audience at a concert",
        "caption": "Nigeria's music ecosystem includes artists, producers, labels and rights organisations.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1100&q=82",
        "alt": "Concert crowd enjoying live music",
        "caption": "Build a release plan that accounts for rights, metadata and audience development.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/labels",
        "label": "Explore distribution for record labels",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/how-music-distribution-works",
        "label": "Understand digital music distribution",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://copyright.gov.ng/",
        "label": "Nigerian Copyright Commission",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.wipo.int/copyright/en/",
        "label": "WIPO: copyright basics",
        "kind": "external",
        "afterSection": 2
      }
    ]
  },
  "how-to-choose-a-music-distributor": {
    "inlineImages": [
      {
        "src": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1100&q=82",
        "alt": "Artist reviewing music release materials",
        "caption": "Compare distribution terms before committing your catalogue.",
        "afterSection": 1
      },
      {
        "src": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82",
        "alt": "Recording studio mixing desk",
        "caption": "Look beyond platform counts and check support, reporting and catalogue control.",
        "afterSection": 3
      }
    ],
    "resources": [
      {
        "url": "/pricing",
        "label": "Review MALPINOHDISTRO plans",
        "kind": "internal",
        "afterSection": 1
      },
      {
        "url": "/distribution",
        "label": "Read the distribution process",
        "kind": "internal",
        "afterSection": 3
      },
      {
        "url": "https://support.spotify.com/us/artists/article/metadata-formatting-guidelines/",
        "label": "Spotify music metadata guidelines",
        "kind": "external",
        "afterSection": 1
      },
      {
        "url": "https://www.ifpi.org/our-industry/",
        "label": "IFPI: recorded music industry",
        "kind": "external",
        "afterSection": 2
      }
    ]
  }
};

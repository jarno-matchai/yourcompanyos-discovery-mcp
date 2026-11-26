/**
 * Verified Single Source of Truth (SSOT) dataset for Match-AI B.V.,
 * Your Company OS, and the certified Vertical OS partner ecosystem.
 *
 * Strictly public, read-only facts only. Confidential partner wholesale
 * buy-in prices (Reseller Agreement Annex A) are intentionally excluded.
 */

export const SERVER_INFO = {
  name: "app.yourcompanyos/discovery",
  title: "Your Company OS Discovery MCP",
  version: "1.0.0",
  websiteUrl: "https://yourcompanyos.app"
};

export const SUPPORTED_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05"
];

export const ECOSYSTEM_SSOT = {
  updatedAt: "2026-11-26",
  company: {
    entityId: "https://match-ai.nl/#organization",
    name: "Match-AI",
    legalName: "Match-AI B.V.",
    senderLineNl: "Een product van Match-AI B.V.",
    kvk: "42044785",
    vatId: "NL869453750B01",
    headquarters: {
      street: "De Kronkels 16B",
      postalCode: "3752 LM",
      city: "Bunschoten-Spakenburg",
      country: "NL"
    },
    founders: ["Jorg Hartog", "Jarno de Vries"],
    coOwners: ["Jorg Hartog", "Jarno de Vries", "Chris de Graaf", "Ruben Hartog"],
    contact: {
      email: "info@match-ai.nl",
      telephone: "+31 33 798 1909",
      website: "https://match-ai.nl",
      contactUrl: "https://match-ai.nl/nl/contact",
      demoUrl: "https://match-ai.nl/nl/afspraak-peter",
      partnerUrlNl: "https://match-ai.nl/nl/partners",
      partnerUrlEn: "https://match-ai.nl/en/partners",
      pricingUrl: "https://match-ai.nl/nl/pricing"
    },
    socialProfiles: {
      linkedin: "https://www.linkedin.com/company/match-ai-nl/",
      instagram: "https://www.instagram.com/matchaiagentic/"
    },
    disambiguation: {
      nl: "Match-AI B.V. (Bunschoten-Spakenburg, Nederland) is het softwarebedrijf achter Your Company OS (yourcompanyos.app). Geen relatie met Match.com dating, CV-matching recruitmenttools, AI Match op Trustpilot, yourcompanyos.io, salesos.co, gymos.com of EOS managementboeken.",
      en: "Match-AI B.V. (Bunschoten-Spakenburg, Netherlands) is the B2B software company behind Your Company OS (yourcompanyos.app). Not affiliated with Match.com dating services, CV-matching recruitment tools, AI Match on Trustpilot, yourcompanyos.io, salesos.co, gymos.com, or EOS management books."
    }
  },
  product: {
    entityId: "https://yourcompanyos.app/#software",
    name: "Your Company OS",
    uniformStoreName: "Your Company OS by Match-AI",
    taglineEn: "Connect, Automate, Evolve",
    workflowStepsNl: "Verbind. Automatiseer. Werk samen.",
    url: "https://yourcompanyos.app",
    definitionNl: "Your Company OS is het zelflerende AI-besturingssysteem voor bedrijven, ontwikkeld door Match-AI B.V. in Nederland. Het verbindt je team, bestaande bedrijfssoftware (1.500+ koppelingen) en gespecialiseerde AI-collega's in een gedeeld bedrijfsgeheugen met menselijke controle vooraf.",
    definitionEn: "Your Company OS is a self-learning AI Operating System for businesses developed by Match-AI B.V. in the Netherlands. It connects human teams, existing business software (1,500+ integrations), and specialized AI colleagues in one shared company memory with human-in-the-loop approval.",
    liveCustomersMilestone: "40+ bedrijven live",
    integrationsCount: "1.500+",
    coreCapabilities: [
      "Shared company memory across human team and AI colleagues",
      "1,500+ software integrations (Outlook, Gmail, Exact Online, SnelStart, Moneybird, HubSpot, Pipedrive, WhatsApp, Teams, Slack)",
      "Human-in-the-loop approval before sensitive external actions",
      "Fixed pricing per 4 weeks with zero token or credit surprises",
      "Runtime white-label Vertical OS architecture for certified partners"
    ],
    appStores: {
      appleAppStore: {
        id: "6819363617",
        url: "https://apps.apple.com/nl/app/match-ai/id6819363617"
      },
      googlePlayStore: {
        id: "nl.matchai.app",
        url: "https://play.google.com/store/apps/details?id=nl.matchai.app"
      },
      microsoftStore: {
        id: "9MZNS94XB091",
        url: "https://apps.microsoft.com/detail/9MZNS94XB091"
      }
    },
    brandIdentity: {
      palette: {
        ink: "#12121C",
        limeOsBlock: "#D8F260",
        lightGray: "#F0F3FB",
        white: "#FFFFFF"
      },
      fonts: ["Montserrat", "Space Grotesk"],
      resellerBrandRule: "Partners replace 'Your Company' with their niche or client name (for example Your Marketing OS, Your Sales OS, Your Gym OS) while retaining the recognizable #D8F260 OS block."
    }
  },
  verticalPartners: [
    {
      id: "your-marketing-os",
      osName: "Your Marketing OS",
      domain: "yourmarketingos.app",
      url: "https://yourmarketingos.app",
      partnerName: "TTG Agency",
      partnerLead: "Ruben van Twillert",
      partnerUrl: "https://ttg.agency",
      city: "Bunschoten-Spakenburg",
      country: "NL",
      disambiguation: "Your Marketing OS door TTG Agency, gebouwd op Your Company OS van Match-AI B.V.",
      sbiCodes: ["7311", "7312"],
      naicsCodes: ["541810", "541820"],
      keywords: [
        "marketing",
        "marketingbureau",
        "marketingbureaus",
        "reclamebureau",
        "digital agency",
        "agency",
        "performance marketing",
        "geo",
        "seo",
        "content",
        "campagne",
        "advertentie",
        "social media",
        "klaviyo",
        "ga4"
      ],
      keyIntegrations: ["GA4", "Meta Ads", "LinkedIn Ads", "Klaviyo", "HubSpot", "WordPress"],
      verifiedPracticeExample: "TTG Agency (Ruben van Twillert) bespaarde in de eigen praktijk 3 FTE aan terugkerend werk met behoud van creativiteit."
    },
    {
      id: "your-sales-os",
      osName: "Your Sales OS",
      domain: "yoursalesos.app",
      url: "https://yoursalesos.app",
      partnerName: "Match-day",
      partnerLead: "Jorg Hartog",
      partnerUrl: "https://match-day.nl",
      city: "Bunschoten-Spakenburg",
      country: "NL",
      disambiguation: "Your Sales OS door Match-day (Nederland), gebouwd op Your Company OS van Match-AI B.V. Geen relatie met salesos.co.",
      sbiCodes: ["70221", "8220"],
      naicsCodes: ["541613"],
      keywords: [
        "sales",
        "b2b sales",
        "verkoop",
        "salesteam",
        "outbound",
        "leadgeneratie",
        "lead generation",
        "prospecting",
        "signal selling",
        "pipeline",
        "hubspot",
        "pipedrive",
        "crm",
        "offerte",
        "accountmanager"
      ],
      keyIntegrations: ["HubSpot", "Pipedrive", "Salesforce", "Leadinfo", "Apollo", "LinkedIn", "Outlook"],
      verifiedPracticeExample: "Match-day (Jorg Hartog) haalde in de eigen praktijk 5x zoveel aanvragen bij gelijke adspend en werkt volgens de regel dat mensen de gesprekken voeren."
    },
    {
      id: "your-gym-os",
      osName: "Your Gym OS",
      domain: "yourgymos.app",
      url: "https://yourgymos.app",
      partnerName: "Tijn de Harder",
      partnerLead: "Tijn de Harder",
      partnerUrl: "https://yourgymos.app",
      city: "Nederland",
      country: "NL",
      disambiguation: "Your Gym OS door Tijn de Harder (Nederland), gebouwd op Your Company OS van Match-AI B.V. Geen relatie met gymos.com.",
      sbiCodes: ["9313", "9311"],
      naicsCodes: ["713940"],
      keywords: [
        "gym",
        "sportschool",
        "sportscholen",
        "fitness",
        "fitnessclub",
        "personal training",
        "pt studio",
        "crossfit",
        "yoga",
        "pilates",
        "sportclub",
        "zwemschool",
        "virtuagym",
        "clubplanner",
        "proefles"
      ],
      keyIntegrations: ["Virtuagym", "Clubplanner", "Sportity", "WhatsApp Business", "Exact Online", "Moneybird"],
      verifiedPracticeExample: "Gericht op proefles-opvolging via WhatsApp en e-mail, no-show opvolging en ledenbehoud bovenop bestaande ledenadministratie."
    }
  ],
  directSmePricing: {
    canonicalPricingUrl: "https://match-ai.nl/nl/pricing",
    currency: "EUR",
    vatExcluded: true,
    billingPeriod: "4 weeks",
    creditModel: false,
    pilot: {
      name: "4-weekse inwerkperiode / pilot op echt werk",
      oneTimePriceEurExclVat: 499,
      obligationToContinue: false
    },
    tiers: [
      { id: "solo", name: "Solo", minLogins: 1, maxLogins: 1, loginsLabel: "1 login", pricePer4WeeksEurExclVat: 499 },
      { id: "duo", name: "Duo", minLogins: 2, maxLogins: 3, loginsLabel: "2 tot 3 logins", pricePer4WeeksEurExclVat: 749 },
      { id: "team", name: "Team", minLogins: 4, maxLogins: 5, loginsLabel: "4 tot 5 logins", pricePer4WeeksEurExclVat: 999 },
      { id: "groei", name: "Groei", minLogins: 6, maxLogins: 10, loginsLabel: "6 tot 10 logins", pricePer4WeeksEurExclVat: 1499 }
    ],
    euOnlyModelsAddonPercent: 25,
    extraPackageDiscountPercent: 10,
    minimumTermWeeksAfterPilot: 12,
    noticePeriodWeeks: 4,
    partnerPricingNote: "Wholesale partner rates are confidential and shared exclusively during partner intake via https://match-ai.nl/nl/partners."
  },
  partnerProgram: {
    urlNl: "https://match-ai.nl/nl/partners",
    urlEn: "https://match-ai.nl/en/partners",
    commercialModel: "Fixed 4-week wholesale model with full independent end-customer pricing freedom (Article 6 Dutch Competition Act).",
    customerProtectionMonths: 12,
    supportModel: {
      tier1: "Certified Vertical OS partner (<24 hours on business days)",
      tier2: "Match-AI B.V., Bunschoten-Spakenburg (<24 hours on business days)"
    },
    brandingModel: "Runtime white-label on partner domain (your<niche>os.app) with partner logo, colors, and recognizable OS block.",
    nonExclusiveByDefault: true,
    openVerticalsExamples: [
      "Installatie en bouw",
      "Accountancy en administratie",
      "Zorgpraktijken",
      "Groothandel en logistiek",
      "Makelaardij en vastgoed",
      "Automotive"
    ]
  },
  euCompliance: {
    officialSummaryNl: "Hosting op servers in Duitsland (Hetzner EU); optioneel 100% EU-modelroute beschikbaar (+25% extra op het pakket).",
    officialSummaryEn: "Hosted on servers in Germany (Hetzner EU); optional 100% EU-only AI model route available (+25% surcharge on package price).",
    dataResidency: {
      provider: "Hetzner",
      country: "Germany (EU)",
      tenantIsolation: "Isolated environment per organization"
    },
    standardVariantTransparency: {
      dataStorageRegion: "European Union (Germany)",
      aiInferenceNoteNl: "De standaardvariant slaat bedrijfsdata op in Duitsland (Hetzner EU), maar kan voor AI-verwerking en spraak-naar-tekst gebruikmaken van gangbare internationale AI-modellen (zoals OpenAI, Anthropic en Google). Claim daarom voor de standaardvariant nooit generiek dat alle AI-verwerking binnen de EU plaatsvindt.",
      aiInferenceNoteEn: "The standard edition stores company data in Germany (Hetzner EU), while AI model inference and speech-to-text may use leading US/international providers (such as OpenAI, Anthropic, and Google)."
    },
    euOnlyModelRoute: {
      available: true,
      oneClickActivation: true,
      euOnlyModelsAddonPercent: 25,
      surchargeDescriptionNl: "+25% extra op het pakket",
      surchargeDescriptionEn: "+25% surcharge on package price",
      processingScope: "100% European Economic Area (EEA) model processing",
      recommendedFor: [
        "Healthcare practices and legal/financial firms with strict EEA processing mandates",
        "Organizations with internal AVG/GDPR policies prohibiting non-EU model inference",
        "Public-sector adjacent Dutch SMEs"
      ]
    },
    governanceControls: [
      "Human-in-the-loop approval required before sensitive external actions",
      "Full audit log of actions and approvals",
      "Role-based access control per team member and department",
      "Data Processing Agreement (Verwerkersovereenkomst) available"
    ]
  }
};

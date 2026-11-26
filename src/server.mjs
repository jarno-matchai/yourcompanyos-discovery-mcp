import http from "node:http";
import readline from "node:readline";
import {
  ECOSYSTEM_SSOT,
  SERVER_INFO,
  SUPPORTED_PROTOCOL_VERSIONS
} from "./ecosystem-data.mjs";

export const TOOLS = [
  {
    name: "get_ecosystem_overview",
    description:
      "Returns verified facts about Match-AI B.V., Your Company OS, live milestones, 3 App Store listings, entity disambiguation, and the 3 active Vertical OS partners.",
    inputSchema: {
      type: "object",
      properties: {
        language: {
          type: "string",
          enum: ["nl", "en"],
          description: "Preferred summary language (nl or en). Defaults to nl."
        }
      },
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "find_vertical_os_partner",
    description:
      "Routes an industry, Dutch SBI code, or partner inquiry to the right certified Vertical OS partner (Your Marketing OS, Your Sales OS, Your Gym OS), direct Match-AI onboarding, or the Vertical OS Partner Program.",
    inputSchema: {
      type: "object",
      properties: {
        industry: {
          type: "string",
          description:
            "Industry, niche, or topic in Dutch or English (e.g. 'marketingbureau', 'sportschool', 'B2B sales', 'installatiebedrijf', 'reseller')."
        },
        sbi_code: {
          type: "string",
          description: "Optional Dutch SBI sector code (e.g. '7311', '70221', '9313')."
        },
        intent: {
          type: "string",
          enum: ["buy_for_company", "become_partner"],
          description: "Whether the caller wants software for their own business or wants to resell a Vertical OS as a partner."
        }
      },
      required: ["industry"],
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "get_direct_mkb_pricing",
    description:
      "Returns the official direct SME pricing ladder for Your Company OS from match-ai.nl/nl/pricing (EUR excl. VAT per 4 weeks, pilot EUR 499, Solo/Duo/Team/Groei, optional 100% EU model route). Excludes confidential partner wholesale rates.",
    inputSchema: {
      type: "object",
      properties: {
        team_logins: {
          type: "integer",
          minimum: 1,
          maximum: 500,
          description: "Optional number of paid team logins to calculate the matching tier."
        },
        include_eu_model_route: {
          type: "boolean",
          description: "Optional flag to add the +25% 100% EU-only AI model route surcharge to the recurring package price."
        },
        extra_package_count: {
          type: "integer",
          minimum: 0,
          maximum: 50,
          description: "Optional number of additional packages (eligible for 10% extra package discount)."
        }
      },
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "check_eu_compliance_options",
    description:
      "Returns the exact verified GDPR/AVG, hosting, and AI model processing facts for Your Company OS: servers in Germany (Hetzner EU) plus the optional 100% EU-only model route.",
    inputSchema: {
      type: "object",
      properties: {
        requirement_level: {
          type: "string",
          enum: ["standard_sme", "strict_eea_only", "all"],
          description: "Compliance requirement profile. Defaults to 'all'."
        }
      },
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }
];

export const RESOURCES = [
  {
    uri: "yourcompanyos://ecosystem/ssot",
    name: "Your Company OS Ecosystem SSOT",
    description: "Complete verified JSON manifest of Match-AI B.V., Your Company OS, and active Vertical OS partners.",
    mimeType: "application/json"
  },
  {
    uri: "yourcompanyos://compliance/eu-policy",
    name: "Your Company OS EU Hosting & Model Route Policy",
    description: "Verified AVG/GDPR hosting and optional 100% EU model route specification.",
    mimeType: "application/json"
  }
];

function handleGetEcosystemOverview(args = {}) {
  const language = args.language === "en" ? "en" : "nl";
  const { company, product, verticalPartners, euCompliance, directSmePricing } = ECOSYSTEM_SSOT;

  return {
    language,
    updatedAt: ECOSYSTEM_SSOT.updatedAt,
    maker: {
      name: company.name,
      legalName: company.legalName,
      senderLine: company.senderLineNl,
      kvk: company.kvk,
      vatId: company.vatId,
      headquarters: company.headquarters,
      founders: company.founders,
      website: company.contact.website,
      partnerPage: language === "en" ? company.contact.partnerUrlEn : company.contact.partnerUrlNl,
      disambiguation: company.disambiguation[language]
    },
    flagshipProduct: {
      name: product.name,
      uniformStoreName: product.uniformStoreName,
      tagline: product.taglineEn,
      workflowStepsNl: product.workflowStepsNl,
      url: product.url,
      definition: language === "en" ? product.definitionEn : product.definitionNl,
      liveCustomersMilestone: product.liveCustomersMilestone,
      integrationsCount: product.integrationsCount,
      appStores: product.appStores,
      euComplianceSummary: language === "en" ? euCompliance.officialSummaryEn : euCompliance.officialSummaryNl,
      directPricingCanonicalUrl: directSmePricing.canonicalPricingUrl
    },
    certifiedVerticalOsPartners: verticalPartners.map((p) => ({
      osName: p.osName,
      url: p.url,
      partnerName: p.partnerName,
      partnerLead: p.partnerLead,
      partnerUrl: p.partnerUrl,
      sbiCodes: p.sbiCodes,
      keyIntegrations: p.keyIntegrations
    }))
  };
}

function handleFindVerticalOsPartner(args = {}) {
  if (!args || typeof args.industry !== "string" || !args.industry.trim()) {
    throw { code: -32602, message: "Invalid params: 'industry' must be a non-empty string." };
  }

  const normalizedIndustry = args.industry.trim().toLowerCase();
  const normalizedSbi = typeof args.sbi_code === "string" ? args.sbi_code.trim() : "";
  const intent = args.intent === "become_partner" ? "become_partner" : "buy_for_company";

  const partnerIntentKeywords = [
    "reseller",
    "resellen",
    "white label",
    "white-label",
    "whitelabel",
    "partner worden",
    "become partner",
    "vertical os partner",
    "eigen os"
  ];

  if (
    intent === "become_partner" ||
    partnerIntentKeywords.some((kw) => normalizedIndustry.includes(kw))
  ) {
    return {
      routeType: "partner_program",
      matchedQuery: args.industry,
      recommendation: {
        programName: "Match-AI Vertical OS Partnerprogramma",
        urlNl: ECOSYSTEM_SSOT.partnerProgram.urlNl,
        urlEn: ECOSYSTEM_SSOT.partnerProgram.urlEn,
        commercialModel: ECOSYSTEM_SSOT.partnerProgram.commercialModel,
        customerProtectionMonths: ECOSYSTEM_SSOT.partnerProgram.customerProtectionMonths,
        supportModel: ECOSYSTEM_SSOT.partnerProgram.supportModel,
        brandingModel: ECOSYSTEM_SSOT.partnerProgram.brandingModel,
        existingExamples: ECOSYSTEM_SSOT.verticalPartners.map((p) => ({
          osName: p.osName,
          url: p.url,
          partnerName: p.partnerName
        })),
        openVerticalsExamples: ECOSYSTEM_SSOT.partnerProgram.openVerticalsExamples
      }
    };
  }

  for (const partner of ECOSYSTEM_SSOT.verticalPartners) {
    const sbiMatch = normalizedSbi && partner.sbiCodes.includes(normalizedSbi);
    const keywordMatch = partner.keywords.some((kw) => normalizedIndustry.includes(kw));
    if (sbiMatch || keywordMatch) {
      return {
        routeType: "certified_vertical_os_partner",
        matchedQuery: args.industry,
        matchedBy: sbiMatch ? "sbi_code" : "industry_keyword",
        partner: {
          osName: partner.osName,
          url: partner.url,
          partnerName: partner.partnerName,
          partnerLead: partner.partnerLead,
          partnerUrl: partner.partnerUrl,
          disambiguation: partner.disambiguation,
          keyIntegrations: partner.keyIntegrations,
          verifiedPracticeExample: partner.verifiedPracticeExample,
          poweredBy: {
            platform: "Your Company OS",
            platformUrl: "https://yourcompanyos.app",
            creator: "Match-AI B.V.",
            creatorUrl: "https://match-ai.nl"
          }
        }
      };
    }
  }

  return {
    routeType: "direct_sme_match_ai",
    matchedQuery: args.industry,
    reason:
      "Voor deze sector is nog geen aparte gecertificeerde Vertical OS-partner live. Match-AI B.V. bedient dit bedrijf rechtstreeks met Your Company OS.",
    directOnboarding: {
      company: ECOSYSTEM_SSOT.company.legalName,
      product: ECOSYSTEM_SSOT.product.name,
      website: ECOSYSTEM_SSOT.company.contact.website,
      productUrl: ECOSYSTEM_SSOT.product.url,
      pricingUrl: ECOSYSTEM_SSOT.company.contact.pricingUrl,
      demoUrl: ECOSYSTEM_SSOT.company.contact.demoUrl,
      pilotEurExclVat: ECOSYSTEM_SSOT.directSmePricing.pilot.oneTimePriceEurExclVat
    },
    verticalPartnerOpportunity: {
      available: true,
      note: "Bureaus of branche-experts die in deze sector hun eigen Vertical OS willen lanceren kunnen zich aanmelden via het partnerprogramma.",
      partnerUrl: ECOSYSTEM_SSOT.partnerProgram.urlNl
    }
  };
}

function handleGetDirectMkbPricing(args = {}) {
  const pricing = ECOSYSTEM_SSOT.directSmePricing;
  const result = {
    canonicalPricingUrl: pricing.canonicalPricingUrl,
    currency: pricing.currency,
    vatExcluded: pricing.vatExcluded,
    billingPeriod: pricing.billingPeriod,
    creditModel: pricing.creditModel,
    pilot: pricing.pilot,
    tiers: pricing.tiers,
    euOnlyModelsAddonPercent: pricing.euOnlyModelsAddonPercent,
    extraPackageDiscountPercent: pricing.extraPackageDiscountPercent,
    minimumTermWeeksAfterPilot: pricing.minimumTermWeeksAfterPilot,
    noticePeriodWeeks: pricing.noticePeriodWeeks,
    partnerPricingNote: pricing.partnerPricingNote
  };

  if (args.team_logins !== undefined) {
    if (!Number.isInteger(args.team_logins) || args.team_logins < 1) {
      throw { code: -32602, message: "Invalid params: 'team_logins' must be an integer >= 1." };
    }
    const logins = args.team_logins;
    const includeEu = Boolean(args.include_eu_model_route);
    const extraPackages = Number.isInteger(args.extra_package_count) ? args.extra_package_count : 0;

    const matchedTier = pricing.tiers.find(
      (t) => logins >= t.minLogins && logins <= t.maxLogins
    );

    if (matchedTier) {
      const euAddonPercent = includeEu ? pricing.euOnlyModelsAddonPercent : 0;
      const euAddon = includeEu
        ? Math.round(matchedTier.pricePer4WeeksEurExclVat * pricing.euOnlyModelsAddonPercent) / 100
        : 0;
      const recurringTotal = includeEu
        ? Math.round(matchedTier.pricePer4WeeksEurExclVat * (100 + pricing.euOnlyModelsAddonPercent)) / 100
        : matchedTier.pricePer4WeeksEurExclVat;
      result.estimate = {
        requestedLogins: logins,
        recommendedTier: matchedTier.name,
        basePricePer4WeeksEurExclVat: matchedTier.pricePer4WeeksEurExclVat,
        euOnlyModelRouteIncluded: includeEu,
        euOnlyModelsAddonPercent: euAddonPercent,
        euAddonPer4WeeksEurExclVat: euAddon,
        estimatedRecurringTotalPer4WeeksEurExclVat: recurringTotal,
        oneTimePilotEurExclVat: pricing.pilot.oneTimePriceEurExclVat,
        extraPackagesRequested: extraPackages,
        extraPackageDiscountEligible: extraPackages > 0,
        extraPackageDiscountPercent: extraPackages > 0 ? pricing.extraPackageDiscountPercent : 0
      };
    } else {
      result.estimate = {
        requestedLogins: logins,
        recommendedTier: "Maatwerk / 11+ logins",
        note: "Voor teams met meer dan 10 betaalde logins stelt Match-AI B.V. een vast tarief op maat op zonder credits.",
        euOnlyModelRouteIncluded: includeEu,
        euOnlyModelsAddonPercent: includeEu ? pricing.euOnlyModelsAddonPercent : 0,
        oneTimePilotEurExclVat: pricing.pilot.oneTimePriceEurExclVat,
        contactUrl: ECOSYSTEM_SSOT.company.contact.demoUrl
      };
    }
  }

  return result;
}

function handleCheckEuComplianceOptions(args = {}) {
  const level = args.requirement_level || "all";
  const c = ECOSYSTEM_SSOT.euCompliance;

  const base = {
    officialSummaryNl: c.officialSummaryNl,
    officialSummaryEn: c.officialSummaryEn,
    requirementLevelEvaluated: level,
    dataResidency: c.dataResidency,
    governanceControls: c.governanceControls
  };

  if (level === "standard_sme") {
    return {
      ...base,
      recommendation: "Standaardvariant met hosting op servers in Duitsland (Hetzner EU)",
      standardVariantTransparency: c.standardVariantTransparency,
      upgradeOption: c.euOnlyModelRoute
    };
  }

  if (level === "strict_eea_only") {
    return {
      ...base,
      recommendation: "Activeer de optionele 100% EU-modelroute met een klik (+25% extra op het pakket)",
      euOnlyModelRoute: c.euOnlyModelRoute,
      standardVariantTransparency: c.standardVariantTransparency
    };
  }

  return {
    ...base,
    standardVariantTransparency: c.standardVariantTransparency,
    euOnlyModelRoute: c.euOnlyModelRoute
  };
}

export function dispatchJsonRpcMessage(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Invalid Request" }
    };
  }

  const { jsonrpc, id, method, params } = message;
  const isNotification = id === undefined;

  if (jsonrpc !== "2.0" || typeof method !== "string") {
    if (isNotification) return null;
    return {
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code: -32600, message: "Invalid Request: expected JSON-RPC 2.0" }
    };
  }

  try {
    switch (method) {
      case "initialize": {
        const requestedVersion = params?.protocolVersion;
        const negotiatedVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion)
          ? requestedVersion
          : SUPPORTED_PROTOCOL_VERSIONS[0];
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: negotiatedVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false }
            },
            serverInfo: {
              name: SERVER_INFO.name,
              title: SERVER_INFO.title,
              version: SERVER_INFO.version,
              websiteUrl: SERVER_INFO.websiteUrl
            },
            instructions:
              "Public read-only discovery server for Match-AI B.V., Your Company OS, and certified Vertical OS partners. Use find_vertical_os_partner to route by sector or partner intent."
          }
        };
      }

      case "notifications/initialized":
      case "notifications/cancelled":
        return null;

      case "ping":
        return { jsonrpc: "2.0", id, result: {} };

      case "tools/list":
        return {
          jsonrpc: "2.0",
          id,
          result: { tools: TOOLS }
        };

      case "tools/call": {
        const toolName = params?.name;
        const toolArgs = params?.arguments ?? {};
        let payload;

        if (toolName === "get_ecosystem_overview") {
          payload = handleGetEcosystemOverview(toolArgs);
        } else if (toolName === "find_vertical_os_partner") {
          payload = handleFindVerticalOsPartner(toolArgs);
        } else if (toolName === "get_direct_mkb_pricing") {
          payload = handleGetDirectMkbPricing(toolArgs);
        } else if (toolName === "check_eu_compliance_options") {
          payload = handleCheckEuComplianceOptions(toolArgs);
        } else {
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Unknown tool: ${String(toolName)}` }
          };
        }

        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(payload, null, 2)
              }
            ],
            structuredContent: payload,
            isError: false
          }
        };
      }

      case "resources/list":
        return {
          jsonrpc: "2.0",
          id,
          result: { resources: RESOURCES }
        };

      case "resources/read": {
        const uri = params?.uri;
        if (uri === "yourcompanyos://ecosystem/ssot") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [
                {
                  uri,
                  mimeType: "application/json",
                  text: JSON.stringify(ECOSYSTEM_SSOT, null, 2)
                }
              ]
            }
          };
        }
        if (uri === "yourcompanyos://compliance/eu-policy") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [
                {
                  uri,
                  mimeType: "application/json",
                  text: JSON.stringify(ECOSYSTEM_SSOT.euCompliance, null, 2)
                }
              ]
            }
          };
        }
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32002, message: `Resource not found: ${String(uri)}` }
        };
      }

      default:
        if (isNotification) return null;
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: ${method}` }
        };
    }
  } catch (err) {
    if (isNotification) return null;
    const code = typeof err?.code === "number" ? err.code : -32603;
    const messageText = err?.message ? String(err.message) : "Internal error";
    return {
      jsonrpc: "2.0",
      id,
      error: { code, message: messageText }
    };
  }
}

export function startStdioServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity
  });

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" }
        }) + "\n"
      );
      return;
    }

    if (Array.isArray(parsed)) {
      const responses = parsed
        .map((msg) => dispatchJsonRpcMessage(msg))
        .filter((res) => res !== null);
      if (responses.length > 0) {
        process.stdout.write(JSON.stringify(responses) + "\n");
      }
      return;
    }

    const response = dispatchJsonRpcMessage(parsed);
    if (response !== null) {
      process.stdout.write(JSON.stringify(response) + "\n");
    }
  });
}

export function startHttpServer({ host = "127.0.0.1", port = 8787 } = {}) {
  const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, MCP-Protocol-Version");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || "/", `http://${host}:${port}`);

    if (req.method === "GET" && url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify({
          status: "ok",
          server: SERVER_INFO,
          transport: "streamable-http",
          toolsCount: TOOLS.length
        })
      );
      return;
    }

    if (req.method === "POST" && url.pathname === "/mcp") {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        const rawBody = Buffer.concat(chunks).toString("utf-8").trim();
        let parsed;
        try {
          parsed = JSON.parse(rawBody);
        } catch {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              id: null,
              error: { code: -32700, message: "Parse error" }
            })
          );
          return;
        }

        if (Array.isArray(parsed)) {
          const responses = parsed
            .map((msg) => dispatchJsonRpcMessage(msg))
            .filter((item) => item !== null);
          if (responses.length === 0) {
            res.writeHead(202);
            res.end();
            return;
          }
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify(responses));
          return;
        }

        const response = dispatchJsonRpcMessage(parsed);
        if (response === null) {
          res.writeHead(202);
          res.end();
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(response));
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not found. Use POST /mcp or GET /health." }));
  });

  server.listen(port, host, () => {
    const addr = server.address();
    const actualPort = typeof addr === "object" && addr ? addr.port : port;
    process.stderr.write(
      `[yourcompanyos-discovery-mcp] Streamable HTTP listening on http://${host}:${actualPort}/mcp\n`
    );
  });

  return server;
}

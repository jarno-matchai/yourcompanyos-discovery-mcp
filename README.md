# Your Company OS Discovery MCP (`app.yourcompanyos/discovery`)

Publieke, read-only Model Context Protocol (MCP) discovery-server voor **Match-AI B.V.** (`match-ai.nl`), **Your Company OS** (`yourcompanyos.app`) en het gecertificeerde Vertical OS partnernetwerk (**Your Marketing OS** door TTG Agency, **Your Sales OS** door Match-day, **Your Gym OS** door Tijn de Harder).

Zero external runtime dependencies (pure Node.js >= 20 ESM). Ondersteunt zowel **stdio** als **Streamable HTTP** JSON-RPC 2.0.

## Beschikbare read-only tools

1. **`get_ecosystem_overview`**: Geeft de geverifieerde kernfeiten terug over Match-AI B.V. (KvK `42044785`, Bunschoten-Spakenburg), Your Company OS (`yourcompanyos.app`), de drie App Store-vermeldingen, merk-disambiguatie en alle actieve Vertical OS-partners.
2. **`find_vertical_os_partner`**: Routeert op branche, Nederlandse SBI-code of partner-intentie naar `yourmarketingos.app` (TTG Agency), `yoursalesos.app` (Match-day), `yourgymos.app` (Tijn de Harder), directe MKB-onboarding via `match-ai.nl`, of het partnerprogramma op `/nl/partners`.
3. **`get_direct_mkb_pricing`**: Geeft de officiële directe MKB-tarievenladder terug vanaf `https://match-ai.nl/nl/pricing` (EUR excl. btw per 4 weken, zonder credits: €499 eenmalige pilot + Solo €499, Duo €749, Team €999, Groei €1.499, plus optionele 100% EU-modelroute +25% extra op het pakket). Vertrouwelijke wholesale-inkoopprijzen voor partners zijn bewust niet opgenomen.
4. **`check_eu_compliance_options`**: Geeft de exacte AVG- en hostingfeiten terug: hosting op servers in Duitsland (Hetzner EU); optioneel 100% EU-modelroute beschikbaar (+25% extra op het pakket).

## Beschikbare read-only resources

- `yourcompanyos://ecosystem/ssot` (volledige JSON-SSOT)
- `yourcompanyos://compliance/eu-policy` (EU-hosting en optionele 100% EU-modelroute)

## Lokaal starten en testen

```bash
# 1. Start in stdio-modus (standaard voor Claude Desktop, Cursor, VS Code)
node ./bin/yourcompanyos-discovery-mcp.mjs

# 2. Start in Streamable HTTP-modus
node ./bin/yourcompanyos-discovery-mcp.mjs --http --port 8787

# 3. Draai de volledige geautomatiseerde JSON-RPC 2.0 testsuite (stdio + HTTP + schema checks)
python3 ./tests/test_mcp_server.py
```

## Client-configuratie (Claude Desktop / Cursor / VS Code)

```json
{
  "mcpServers": {
    "yourcompanyos-discovery": {
      "command": "npx",
      "args": ["-y", "yourcompanyos-discovery-mcp"]
    }
  }
}
```

## Publiceren in npm & de Official MCP Registry (Glama & PulseMCP cascade)

Publicatie in de **Official MCP Registry** (`https://registry.modelcontextprotocol.io`) syndikeert automatisch door naar **Glama** (`https://glama.ai/mcp`) en **PulseMCP** (`https://www.pulsemcp.com`). Gebruik hiervoor de officiële `mcp-publisher` CLI (gebruik geen verouderde Smithery hosted proxy).

1. Publiceer dit pakket op npm als `yourcompanyos-discovery-mcp` (`package.json` bevat al `"mcpName": "app.yourcompanyos/discovery"` en is gekoppeld aan `https://github.com/jarno-matchai/yourcompanyos-discovery-mcp`).
2. Host optioneel het Streamable HTTP-endpoint op `https://mcp.yourcompanyos.app/mcp` (bijvoorbeeld via Cloudflare Workers of Cloud Run) voor directe remote discovery.
3. Verifieer de DNS-namespace `app.yourcompanyos` met `mcp-publisher` via een DNS TXT-record op `yourcompanyos.app` en publiceer `server.json`:

```bash
npm login && npm publish --access public
brew install mcp-publisher && mcp-publisher login dns --domain yourcompanyos.app && mcp-publisher publish
```

## Licentie

MIT License. Een product van Match-AI B.V. (Bunschoten-Spakenburg, Nederland).

# Christian Streetwear & Faith Apparel MCP Server — Universal Directory Submissions Kit

Use this launch kit to submit, index, and promote the MCP Server across AI developer catalogs, directories, e-commerce agent registries, and community forums.

## Status (updated 2026-12-01)

| Channel | Status | Action / Live URL |
|---|---|---|
| npm `armornglory-mcp-server` | Live at **v1.3.2** ✅ | 13 tools, Scripture Concordance, 387 live-synced products, full per-tool UTMs, 0 vulns |
| Official MCP Registry | Live at **v1.3.2** ✅ | Published via GitHub Actions OIDC (`io.github.ArmorNGlory/armornglory-mcp-server`) + remote `streamable-http` URL |
| Remote Streamable HTTP | Live on Render ✅ | `https://armornglory-mcp-server.onrender.com/mcp` (+ `/health`, `/chat`, `/privacy`, `/terms`, `/support`, `/.well-known/openai-apps-challenge`) |
| ChatGPT Apps / Plugins | Draft 100% Green ⏳ | Domain verified + 13-tool MCP scan clean (0 findings) + walkthrough video hosted on `v1.3.2` release (`plugin_asdk_app_6b0fbba62e4481918ebe01f2147499bb`); holding Submit until Business Verification is completed |
| GitHub Repo & Release | Live at **v1.3.2** ✅ | Topics + homepage (`https://armornglory.com`) set; Release live at `https://github.com/ArmorNGlory/armornglory-mcp-server/releases/tag/v1.3.2` |
| `awesome-mcp-servers` | PR Opened ✅ | PR #21428 (`https://github.com/punkpeye/awesome-mcp-servers/pull/21428`, E-Commerce section, no-reply email verified) |
| Glama (Server + Remote Connector) | Claimed & Synced ✅ | Server synced to `94ebda6` (`v1.3.2`); Remote Connector live (`Healthy / 100% uptime / 13 tools / TDQS A 3.5/5.0`) at `https://glama.ai/mcp/connectors/io.github.ArmorNGlory/armornglory-mcp-server` |
| PulseMCP | Site Paused ⏸️ | Submissions paused site-wide as of Sep 3, 2026; auto-ingests from Official MCP Registry when reopened |
| mcp.so | Paid Only (\$39) 💳 | No free tier (`$39` one-time fee at `mcp.so/submit`); skipped for \$0 budget |
| Smithery | Shut Down 🛑 | Public submissions, accounts, API, and CLI shut down Oct 31, 2026 (`smithery.ai/new` returns 404) |
| Cline MCP Marketplace | Optional | Issue at https://github.com/cline/mcp-marketplace (needs a 400×400 PNG logo) |

---

## 0. Official MCP Registry (feeds VS Code, GitHub Copilot, PulseMCP and others)

`server.json`, `mcpName` in `package.json`, and `.github/workflows/publish-mcp-registry.yml` are already wired for zero-secret GitHub Actions OIDC publishing. Publish to npm first (`npm publish --auth-type=web`), then push the matching version tag (`git tag vX.Y.Z && git push origin vX.Y.Z`) to trigger the registry workflow automatically.

Verify live listing:
```bash
curl "https://registry.modelcontextprotocol.io/v0/servers?search=ArmorNGlory"
```

---

## 1. Submission to `awesome-mcp-servers` (GitHub)

**Target Repository:** [https://github.com/punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers)

### Exact PR Line to Add (Matches Official Legend & Alphabetical Order):
Under `### 🛒 <a name="e-commerce"></a>E-Commerce` in `README.md` (place alphabetically with `A1-x-Tech/...` at the top of the section):

```markdown
- [ArmorNGlory/armornglory-mcp-server](https://github.com/ArmorNGlory/armornglory-mcp-server) [![ArmorNGlory/armornglory-mcp-server MCP server](https://glama.ai/mcp/servers/ArmorNGlory/armornglory-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/ArmorNGlory/armornglory-mcp-server) 🎖️ 📇 ☁️ 🍎 🪟 🐧 - Official ArmorNGlory Shopify store MCP: search 387+ Christian streetwear pieces, scripture trucker hats, heavyweight tees, hoodies, insulated water bottles, magnetic phone cases, and pajama loungewear by Bible verse, with sizing advice and 1-click checkout links.
```

### PR Title & Description:
* **Title:** `Add ArmorNGlory/armornglory-mcp-server to E-Commerce 🤖🤖🤖` *(note: `🤖🤖🤖` opts into their fast-track merge queue per `CONTRIBUTING.md`)*
* **Description:**
  ```markdown
  ### Description
  Adds the official `ArmorNGlory/armornglory-mcp-server` under **E-Commerce**, enabling AI assistants (Claude, Cursor, ChatGPT, Gemini, Windsurf, VS Code) to search 387+ Christian streetwear items by Bible verse, aesthetic, occasion, size, or budget, explore the Bible verse concordance and style guides, and build 1-click Shopify checkout links.

  - **Repo:** https://github.com/ArmorNGlory/armornglory-mcp-server
  - **npm:** https://www.npmjs.com/package/armornglory-mcp-server
  - **Remote MCP:** https://armornglory-mcp-server.onrender.com/mcp
  - **MCP Registry:** `io.github.ArmorNGlory/armornglory-mcp-server`
  - **Website:** https://armornglory.com
  - **License:** MIT
  ```

---

## 2. Smithery.ai Submission

**Listing Page:** [https://smithery.ai/new](https://smithery.ai/new)

* **Repository URL:** `https://github.com/ArmorNGlory/armornglory-mcp-server`
* **Package Name:** `armornglory-mcp-server`
* **Display Name:** Christian Streetwear & Faith Apparel MCP
* **Short Description:** Discover, style, and shop Christian streetwear, Bible verse tees, trucker hats, hoodies, stainless steel water bottles, and magnetic phone cases with 1-click checkout.
* **Tags:** `christian-streetwear`, `faith-apparel`, `christian-clothing`, `streetwear`, `faith`, `shopping`, `shopify`

---

## 3. Glama.ai Submission

**Listing Page:** [https://glama.ai/mcp/servers](https://glama.ai/mcp/servers)

* **Configuration:** Included in root `glama.json`.
* **Display Name:** Christian Streetwear & Faith Apparel Discovery MCP
* **Category:** E-Commerce & Retail

---

## 4. PulseMCP Submission

**Submit URL:** [https://www.pulsemcp.com/submit](https://www.pulsemcp.com/submit)

* **Server Name:** Christian Streetwear & Faith Apparel MCP Server
* **Source Code:** `https://github.com/ArmorNGlory/armornglory-mcp-server`
* **Package:** `https://www.npmjs.com/package/armornglory-mcp-server`
* **Author / Org:** Armor & Glory
* **Summary:** Connects AI agents directly to Christian streetwear, scripture apparel, trucker caps, stainless steel drinkware, magnetic phone cases, and pajama loungewear with multi-filter search, Bible verse concordance, gift advisor, and 1-click cart checkout URLs.

---

## 5. Reddit Community Launch Post

**Suggested Subreddits:**
- `r/ClaudeAI`, `r/ChatGPT`, `r/SideProject`, `r/Christianity`, `r/streetwear`

### Post Title:
> I built an open-source MCP Server for Claude & Cursor to discover & style Christian streetwear (with 1-click checkout)

### Post Body:
```markdown
Hey everyone!

I wanted to share an open-source Model Context Protocol (MCP) server for discovering modern **Christian streetwear & faith apparel**: **`armornglory-mcp-server`**.

### What It Does:
It allows Claude Desktop, Cursor, Antigravity, and any MCP client to natively search, recommend, and style 495+ scripture-led pieces (5-panel trucker caps, heavyweight Comfort Colors & garment-dyed tees, fleece hoodies, EVA foam clogs, insulated stainless steel water bottles, magnetic phone cases, and scripture pajama loungewear).

Instead of hallucinating products, your AI assistant can:
1. Search by specific Bible verse (e.g. *"Find a trucker hat with Romans 8:37 More Than Conquerors"* or *"Show me Holy Ground Exodus 3:5 gear"*).
2. Act as a Faith Gift Advisor (e.g. *"What's a great baptism gift for an adult under $40?"*).
3. Generate direct 1-click Shopify checkout permalinks so you can buy in one tap.
4. Give exact size guidance for footwear and streetwear cuts.

### How to use with Claude Desktop:
Add this to your `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "christian-streetwear": {
      "command": "npx",
      "args": ["-y", "armornglory-mcp-server@latest"]
    }
  }
}
```

- **GitHub:** https://github.com/ArmorNGlory/armornglory-mcp-server
- **npm:** https://www.npmjs.com/package/armornglory-mcp-server
- **Live Store:** https://armornglory.com

Would love any feedback or thoughts from the community!
```

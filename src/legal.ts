/**
 * Dedicated Support, Privacy Policy, and Terms of Service HTML pages
 * for the ArmorNGlory MCP Server & ChatGPT Plugin.
 */

const EFFECTIVE_DATE = "November 28, 2026";
const SUPPORT_EMAIL = "customersupport@armornglory.com";
const STORE_URL = "https://armornglory.com";

function renderPage(title: string, description: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — ArmorNGlory by Armor &amp; Glory</title>
  <meta name="description" content="${description}" />
  <style>
    :root { color-scheme: light; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      max-width: 760px;
      margin: 40px auto;
      padding: 0 20px 60px;
      line-height: 1.65;
      color: #1f2937;
      background: #ffffff;
    }
    header { border-bottom: 1px solid #e5e7eb; padding-bottom: 16px; margin-bottom: 28px; }
    h1 { font-size: 1.85rem; margin: 0 0 6px; color: #111827; }
    h2 { font-size: 1.2rem; margin-top: 28px; color: #111827; }
    p, li { font-size: 1rem; }
    .meta { color: #6b7280; font-size: 0.92rem; margin: 0; }
    .nav { margin-top: 12px; font-size: 0.92rem; }
    .nav a { color: #111827; text-decoration: none; margin-right: 16px; font-weight: 500; }
    .nav a:hover { text-decoration: underline; }
    .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px 18px; margin: 18px 0; }
    a { color: #1d4ed8; }
    footer { margin-top: 44px; padding-top: 16px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 0.9rem; }
  </style>
</head>
<body>
  <header>
    <h1>${title}</h1>
    <p class="meta">ArmorNGlory MCP &amp; ChatGPT Plugin &middot; Published by Armor &amp; Glory (United States) &middot; Effective ${EFFECTIVE_DATE}</p>
    <nav class="nav" aria-label="Legal and support navigation">
      <a href="/support">Support</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/terms">Terms of Service</a>
      <a href="${STORE_URL}" rel="noopener">ArmorNGlory Storefront</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer>
    &copy; 2026 Armor &amp; Glory &middot; United States &middot; Support: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>
  </footer>
</body>
</html>`;
}

export function renderSupportPage(productCount: number, collectionCount: number): string {
  return renderPage(
    "ArmorNGlory Plugin Support",
    "Support and troubleshooting for the ArmorNGlory Christian streetwear, Bible verse concordance, and faith gift advisor ChatGPT plugin.",
    `
    <div class="box">
      <strong>Need help with the ArmorNGlory plugin or an order?</strong><br />
      Email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>. For plugin issues, share the prompt or product involved and what happened. For order support, include your order number from <a href="${STORE_URL}" rel="noopener">armornglory.com</a>. Never send payment card numbers or passwords by email.
    </div>

    <h2>What the ArmorNGlory Plugin Does</h2>
    <p>The ArmorNGlory plugin helps users in the United States explore Bible verse themes and Christian symbolism, get faith gift and church style guidance, check streetwear sizing/fit details, and search ${productCount}+ live-synced products across ${collectionCount} collections (scripture trucker hats, heavyweight tees, hoodies, drinkware, phone cases, and loungewear).</p>

    <h2>External Checkout Only</h2>
    <p>All tools in this plugin are read-only and require no sign-in. The plugin does <strong>not</strong> collect payments, billing details, or shipping addresses inside ChatGPT. If you choose to purchase an item, the plugin generates a direct link to <a href="${STORE_URL}" rel="noopener">armornglory.com</a> (hosted on Shopify), where you review live pricing, shipping, and policies before checking out.</p>

    <h2>Troubleshooting</h2>
    <ul>
      <li><strong>Product availability or pricing looks outdated:</strong> Live prices and stock are always confirmed on the product and checkout pages at <a href="${STORE_URL}" rel="noopener">armornglory.com</a>.</li>
      <li><strong>Broken link or sizing question:</strong> Email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> and our team will help.</li>
    </ul>
    `
  );
}

export function renderPrivacyPage(productCount: number): string {
  return renderPage(
    "ArmorNGlory Plugin Privacy Policy",
    "Privacy Policy for the ArmorNGlory MCP server and ChatGPT plugin.",
    `
    <p>This Privacy Policy explains how <strong>Armor &amp; Glory</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;) handles information when you use the <strong>ArmorNGlory</strong> MCP server and ChatGPT plugin (the &ldquo;Plugin&rdquo;). The Plugin is intended for users in the United States.</p>

    <h2>1. Information Processed by the Plugin</h2>
    <ul>
      <li><strong>No account, login, or payment data:</strong> The Plugin is read-only and does not ask for your name, email address, shipping address, account credentials, or payment card details inside ChatGPT.</li>
      <li><strong>Search &amp; styling parameters:</strong> When you ask ChatGPT to explore Bible verse meanings, find gift ideas, check sizing, or search our ${productCount}+ item catalog, ChatGPT sends tool inputs (such as keywords, scripture references, product category, size, budget, or cart variant IDs for a checkout URL) to our MCP server so it can compute a response in memory.</li>
      <li><strong>No persistent user-query storage in hosted mode:</strong> Our hosted MCP server does not maintain user accounts, does not save personal profiles, and does not write your tool queries to application log files or databases.</li>
      <li><strong>Hosting &amp; edge infrastructure logs:</strong> The Plugin is hosted on Render (United States) behind Cloudflare edge routing. Standard HTTP request metadata (such as IP address, timestamp, HTTP path, and status code) is transiently processed by those infrastructure providers for security, rate limiting, and reliability under their standard retention policies.</li>
    </ul>

    <h2>2. How Information Is Used</h2>
    <p>Tool inputs are used solely in real time to return scripture concordance context, style/gift recommendations, sizing guidance, product details, or a pre-filled Shopify cart URL on <a href="${STORE_URL}" rel="noopener">armornglory.com</a>. We do not sell personal information from Plugin usage.</p>

    <h2>3. External Storefront &amp; Checkout</h2>
    <p>Clicking a product or checkout link opens <a href="${STORE_URL}" rel="noopener">armornglory.com</a> (powered by Shopify). Any browsing, cart activity, or purchase on our website is governed by the storefront&rsquo;s privacy policy published at <a href="${STORE_URL}/policies/privacy-policy" rel="noopener">armornglory.com/policies/privacy-policy</a>.</p>

    <h2>4. Support Emails</h2>
    <p>If you email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>, we use your message solely to respond to your inquiry and retain it only as long as needed to provide support or comply with legal requirements.</p>

    <h2>5. ChatGPT / OpenAI Platform</h2>
    <p>Your conversations in ChatGPT are governed by OpenAI&rsquo;s privacy policy and your OpenAI account settings.</p>

    <h2>6. Children&rsquo;s Privacy</h2>
    <p>The Plugin is not directed to children under 13 and does not knowingly collect personal information from children.</p>

    <h2>7. Your Rights &amp; Contact</h2>
    <p>Because the Plugin does not store user accounts or query histories, we generally do not retain personal data tied to your identity from Plugin calls. For privacy inquiries or deletion requests regarding support emails or storefront orders, contact <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
    `
  );
}

export function renderTermsPage(): string {
  return renderPage(
    "ArmorNGlory Plugin Terms of Service",
    "Terms of Service for the ArmorNGlory MCP server and ChatGPT plugin.",
    `
    <p>These Terms of Service govern your use of the <strong>ArmorNGlory</strong> MCP server and ChatGPT plugin (the &ldquo;Plugin&rdquo;), published by <strong>Armor &amp; Glory</strong> in the United States. By using the Plugin, you agree to these terms.</p>

    <h2>1. Description of Service</h2>
    <p>The Plugin is a free, read-only discovery and guidance assistant offering Bible verse and Christian symbolism context, faith gift and style guides, apparel sizing information, live-synced ArmorNGlory product search, and 1-click checkout links to <a href="${STORE_URL}" rel="noopener">armornglory.com</a>.</p>

    <h2>2. External Purchases, Pricing &amp; Store Policies</h2>
    <p>No purchase is completed inside ChatGPT. All orders, payments, taxes, shipping timelines, and returns take place exclusively on <a href="${STORE_URL}" rel="noopener">armornglory.com</a> and are governed by the live pricing, availability, and store policies shown at checkout (including <a href="${STORE_URL}/policies/terms-of-service" rel="noopener">Store Terms</a> and <a href="${STORE_URL}/policies/refund-policy" rel="noopener">Refund Policy</a>). If product details in the Plugin ever differ from the live storefront, the live storefront controls.</p>

    <h2>3. Acceptable Use</h2>
    <p>You agree not to disrupt, overload, reverse-engineer, or misuse the Plugin or its hosting infrastructure.</p>

    <h2>4. Intellectual Property</h2>
    <p>All Armor &amp; Glory brand names, designs, product photography, and original editorial guides remain the property of Armor &amp; Glory.</p>

    <h2>5. Disclaimer &amp; Limitation of Liability</h2>
    <p>The Plugin is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, express or implied. To the fullest extent permitted by applicable US law, Armor &amp; Glory is not liable for indirect, incidental, special, or consequential damages arising from use of the Plugin.</p>

    <h2>6. Changes &amp; Availability</h2>
    <p>We may update, modify, suspend, or discontinue the Plugin or these Terms at any time. Continued use after updates constitutes acceptance of the revised Terms.</p>

    <h2>7. Contact</h2>
    <p>Questions about these Terms may be directed to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>, or visit our <a href="/support">Support page</a>.</p>
    `
  );
}

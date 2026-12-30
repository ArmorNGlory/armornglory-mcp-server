# ArmorNGlory GEO Content Kit

Generated 2026-12-30 from `data/products.json` (481 active products). Regenerate any time with:

```bash
npm run sync-data && npm run content
```

All article HTML files are pure paste-ready Shopify bodies (zero HTML comment headers) and every publishing field (title, slug, meta description, tags, featured image URL) lives in `content/publish-manifest.json`.

| File | Evergreen | Title |
|---|---|---|
| `content/articles/modern-christian-streetwear-guide.html` | Yes | Modern Christian Streetwear Without the Cheesy Slogans: 2027 Buyer's Guide |
| `content/articles/christian-trucker-hats-scripture-caps.html` | Yes | Christian Trucker Hats and Scripture Caps: The Story Behind Each Piece |
| `content/articles/christian-eva-foam-clogs-faith-slip-ons.html` | Yes | Christian EVA Foam Clogs: Faith Slip-Ons and Honest Sizing Advice |
| `content/articles/meaningful-baptism-gifts.html` | Yes | Meaningful Baptism Gifts for Men, Women, and Teens They Will Actually Use |
| `content/articles/bible-verse-clothing-by-scripture.html` | Yes | Bible Verse Clothing by Scripture: Find Apparel for Your Favorite Passage |
| `content/articles/christian-christmas-gifts-guide.html` | Seasonal (Q4) | Christian Christmas Gifts People Actually Wear: 2027 Gift Guide |
| `content/articles/christian-water-bottles-gym-training-gear.html` | Yes | Christian Water Bottles and Faith Gym Gear Built for Daily Training |
| `content/articles/christian-phone-cases-magsafe-galaxy-s26.html` | Yes | Tough Magnetic Christian Phone Cases for iPhone MagSafe and Samsung Galaxy S26 |
| `content/articles/christian-pajama-pants-faith-loungewear.html` | Yes | Christian Pajama Pants and Faith Loungewear in Sizes XS Through 4XL |
| `content/articles/what-to-wear-to-church-modern-casual-style-guide.html` | Yes | What to Wear to a Modern Church Service: Easy Casual Outfit Formulas |

## Publishing to Shopify
1. Shopify Admin -> **Online Store -> Blog posts -> Create blog post** in the **Style Guides** blog (handle `style-guides`, author `Armor & Glory`).
2. Read the Title, URL handle, meta description, tags, and featured image URL from `content/publish-manifest.json`.
3. Click **`</>` (Show HTML)** and paste the entire `.html` file as-is.
4. Publish the AI & MCP page from `content/pages/ai-and-mcp.html` at `/pages/ai-and-mcp`.
5. Install `content/theme/armornglory-organization-schema.liquid` in the active theme so Google and AI engines connect `armornglory.com` with GitHub, npm, Glama, and the Official MCP Registry.

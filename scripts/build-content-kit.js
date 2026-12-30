#!/usr/bin/env node
/**
 * ArmorNGlory GEO Content Kit generator (Human Writer v3.0 compliant)
 *
 * Builds pure paste-ready Shopify blog articles (HTML) designed to read with
 * unmistakable human warmth and clarity while being cited by AI answer engines
 * (ChatGPT Search, Perplexity, Gemini, Copilot).
 *
 * Every product, price, image and link comes from data/products.json (live synced).
 * Metadata for publishing (title, slug, metaDescription, tags, featuredImage) is
 * written to content/publish-manifest.json so each HTML body stays 100% clean.
 *
 * Output: content/articles/*.html + content/publish-manifest.json + content/README.md
 * Usage:  npm run content
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "data", "products.json"), "utf-8"));
const outDir = join(root, "content", "articles");
mkdirSync(outDir, { recursive: true });

const STORE = "https://armornglory.com";
const GUIDE_YEAR = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();

// Facts verified against https://armornglory.com/policies/shipping-policy and /refund-policy
const POLICY = {
  madeToOrder: "Most ArmorNGlory pieces are made to order.",
  processing: "Production normally takes 2 to 7 business days",
  usShipping: "US delivery runs 2 to 8 business days after shipping",
  intlShipping: "international orders arrive in 10 to 30 business days",
  returns:
    "Because pieces are made to order, we can't accept returns for a wrong size or a change of mind. If anything shows up damaged, misprinted, or wrong, reach out within 14 days of delivery and we'll replace or refund it.",
  shippingUrl: `${STORE}/policies/shipping-policy`,
  refundUrl: `${STORE}/policies/refund-policy`
};

const BANNED_WORD_RE = /\b(embroidered|embroidery|stitched|seamless|seamlessly|elevate|elevated|unlock|unleash|tapestry|delve|holistic|masterclass|utilize|functionality|reimagine|reimagines|reimagined|crusader|knight|holy warrior)\b/i;

// ---------------------------------------------------------------------------
// Helpers (strictly zero dashes, zero semicolons, zero ellipses, zero paren clutter)
// ---------------------------------------------------------------------------
const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function cleanProse(text) {
  if (!text) return "";
  return String(text)
    .replace(/\u2014|\u2013/g, ", ")
    .replace(/\s+--+\s+/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/;/g, ".")
    .replace(/\u2026|\.{3}/g, ".")
    .replace(/\([^)]*\)/g, "")
    .replace(/\b(\d+)\s*[-–—]\s*(\d+)\b/g, "$1 to $2")
    .replace(/\b(XS|S|M|L|XL|2XL|3XL)\s*[-–—]\s*(S|M|L|XL|2XL|3XL|4XL|5XL)\b/gi, "$1 through $2")
    .replace(/\s*,\s*,+/g, ", ")
    .replace(/\s+,/g, ",")
    .replace(/\s+\./g, ".")
    .replace(/\.\.+/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanTitle(rawTitle) {
  const base = String(rawTitle || "").split("|")[0];
  let t = base
    .replace(/\s*\(AOP\)\s*/gi, " ")
    .replace(/\([^)]*\)/g, "")
    .replace(/;/g, " ")
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/\s*&\s*/g, " and ")
    .replace(/,\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  // Convert pure ALL-CAPS short titles to Title Case
  if (t.length >= 4 && t === t.toUpperCase() && /[A-Z]/.test(t)) {
    t = t
      .toLowerCase()
      .replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }
  return t;
}

function cleanSummarySentence(text, max = 165) {
  if (!text) return "";
  let s = cleanProse(text);
  // Remove leading repetition of product title or banned marketing buzzwords
  if (BANNED_WORD_RE.test(s)) {
    s = s
      .replace(/\bseamlessly\b/gi, "easily")
      .replace(/\bseamless\b/gi, "smooth")
      .replace(/\belevated?\b/gi, "sharp")
      .replace(/\bunlock\b/gi, "open")
      .replace(/\butilize\b/gi, "use")
      .replace(/\bfunctionality\b/gi, "features")
      .replace(/\breimagines\b/gi, "reworks")
      .replace(/\breimagined\b/gi, "reworked")
      .replace(/\breimagine\b/gi, "rework");
  }
  if (BANNED_WORD_RE.test(s)) return "";
  const match = s.match(/^(.{30,}?[.!?])(\s|$)/);
  let sent = match ? match[1] : s;
  if (sent.length > max) {
    // Cut at last comma or word boundary cleanly with a period, never an ellipsis
    const slice = sent.slice(0, max - 1);
    const commaCut = slice.lastIndexOf(",");
    if (commaCut > 60) {
      sent = slice.slice(0, commaCut).trim() + ".";
    } else {
      sent = slice.replace(/\s+\S*$/, "").replace(/[,:;]$/, "").trim() + ".";
    }
  }
  if (!/[.!?]$/.test(sent)) sent += ".";
  return sent;
}

const inStock = (p) => p.variants?.some((v) => v.available);
const isProseSafeProduct = (p) =>
  inStock(p) && !BANNED_WORD_RE.test(`${p.title} ${p.handle}`);

function pick(filter, n, seen = new Set()) {
  const out = [];
  for (const p of products) {
    if (out.length >= n) break;
    if (seen.has(p.handle) || !isProseSafeProduct(p) || !filter(p)) continue;
    seen.add(p.handle);
    out.push(p);
  }
  return out;
}

function primaryVerse(p) {
  const refs = p.scriptures || [];
  const handle = ` ${p.handle.replace(/-/g, " ")} `;
  const own = refs.find((s) => handle.includes(` ${s.toLowerCase().replace(/[:–-]/g, " ")} `));
  const raw = own || refs.find((s) => /:\d/.test(s)) || refs[0] || null;
  if (!raw) return null;
  // Convert verse ranges with dashes like 9:24-27 to 9:24 to 27 so zero dashes exist
  return raw.replace(/(\d+)\s*[-–—]\s*(\d+)/g, "$1 to $2");
}

function formatPrice(p) {
  return String(p.priceFormatted || "").replace(/\s*[-–—]\s*/g, " to ");
}

function productList(list, { showVerse = true } = {}) {
  return (
    "<ul>\n" +
    list
      .map((p, idx) => {
        const title = cleanTitle(p.title);
        const ref = showVerse ? primaryVerse(p) : null;
        const versePart = ref && !title.toLowerCase().includes(ref.toLowerCase()) ? ` from ${esc(ref)}` : "";
        const price = esc(formatPrice(p));
        const rawWhy = p.story?.meaningBehindDesign || p.story?.whyYouWillLoveIt || p.story?.summary;
        const why = cleanSummarySentence(rawWhy);
        if (idx % 3 === 1 && why) {
          return `  <li><a href="${esc(p.url)}"><strong>${esc(title)}</strong></a>${versePart}. ${price}. ${esc(why)}</li>`;
        }
        return `  <li><a href="${esc(p.url)}"><strong>${esc(title)}</strong></a>${versePart}, ${price}.${why ? ` ${esc(why)}` : ""}</li>`;
      })
      .join("\n") +
    "\n</ul>"
  );
}

function priceRange(list) {
  if (!list.length) return "";
  const lo = Math.min(...list.map((p) => p.minPrice));
  const hi = Math.max(...list.map((p) => p.maxPrice));
  return lo === hi ? `$${lo.toFixed(2)}` : `$${lo.toFixed(2)} to $${hi.toFixed(2)}`;
}

/**
 * Visible section uses warm declarative subheadings (zero Q&A SEO headings)
 * while the JSON-LD script block still feeds clean FAQPage schema to search & AI crawlers.
 */
function quickAnswersBlock(items) {
  const html =
    "<h2>Sizing, shipping, and common questions</h2>\n" +
    items.map((f) => `<h3>${esc(f.heading)}</h3>\n<p>${f.a}</p>`).join("\n");
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a.replace(/<[^>]+>/g, "") }
    }))
  };
  return `${html}\n\n<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
}

const SHIPPING_QA = {
  heading: "Shipping windows and production times",
  q: "How long does ArmorNGlory take to ship?",
  a: `${POLICY.madeToOrder} Expect 2 to 7 business days for printing, then 2 to 8 business days in the US. Ordering internationally? Plan on 10 to 30 business days. Live rates appear at checkout, and full details sit on our <a href="${POLICY.shippingUrl}">shipping policy page</a>.`
};

const RETURNS_QA = {
  heading: "Returns, replacements, and getting your fit right",
  q: "Can I return or exchange an ArmorNGlory item?",
  a: `${POLICY.returns} Take thirty seconds to check the size chart on the product page before ordering, or send us a quick note if you're stuck between two sizes. Full details live on our <a href="${POLICY.refundUrl}">refund policy page</a>.`
};

const manifest = [];

function writeArticle({ slug, title, metaDescription, tags, featuredImage, evergreen = true, body }) {
  const filePath = join(outDir, `${slug}.html`);
  writeFileSync(filePath, body.trim() + "\n");
  manifest.push({
    type: "article",
    blogTitle: "Style Guides",
    blogHandle: "style-guides",
    author: "Armor & Glory",
    slug,
    title,
    metaDescription,
    tags,
    featuredImage: featuredImage || null,
    evergreen,
    file: `content/articles/${slug}.html`
  });
}

// ---------------------------------------------------------------------------
// Product pools (verified active catalog)
// ---------------------------------------------------------------------------
const byCat = (c) => (p) => p.category === c;
const hats = products.filter(byCat("Hats & Headwear")).filter(isProseSafeProduct);
const truckers = hats.filter((p) => /trucker/i.test(p.handle + p.title));
const clogs = products.filter(byCat("Footwear & Clogs")).filter(isProseSafeProduct);
const tees = products.filter(byCat("T-Shirts & Tops")).filter(isProseSafeProduct);
const hoodies = products.filter(byCat("Hoodies & Sweatshirts")).filter(isProseSafeProduct);
const comfortColorsTees = tees.filter((p) => /comfort colors/i.test(p.rawBody));

// ---------------------------------------------------------------------------
// 1. Modern Christian streetwear guide (Opening shape: blunt-claim)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const teePicks = pick((p) => p.category === "T-Shirts & Tops" && p.scriptures.length > 0, 4, seen);
  const hoodiePicks = pick(byCat("Hoodies & Sweatshirts"), 3, seen);
  const hatPicks = pick(byCat("Hats & Headwear"), 3, seen);
  const clogPicks = pick(byCat("Footwear & Clogs"), 2, seen);

  writeArticle({
    slug: "modern-christian-streetwear-guide",
    title: `Modern Christian Streetwear Without the Cheesy Slogans: ${GUIDE_YEAR} Buyer's Guide`,
    metaDescription: "How to spot Christian streetwear you will actually wear: heavyweight cotton, relaxed drape, and scripture art with depth. Tees, hoodies, caps and clogs.",
    tags: ["Christian streetwear", "Christian clothing", "faith apparel", "buying guide"],
    featuredImage: teePicks[0]?.featuredImage,
    body: `
<p>Good Christian streetwear looks like great streetwear before anyone even reads a word on the front. You've probably seen the usual stuff at youth camps or gift shops. Thin shirts, boxy promo blanks, clip art parodies of soda logos. Nobody wants to wear that to coffee on a Saturday morning.</p>

<p>That's the whole reason we built ArmorNGlory around a different rule. We start with heavier fabrics, relaxed cuts, and artwork that holds its own on a city sidewalk. Then we anchor every graphic in a real Bible passage with a story worth telling.</p>

<h2>Four things that separate streetwear from church giveaways</h2>
<p>Start with fabric weight. A paper-thin promo tee twists at the seams after three washes, while thicker ring-spun cotton hangs cleanly and softens over time. Right now we carry ${comfortColorsTees.length} tees printed on garment-dyed Comfort Colors 1717 blanks because they already feel broken in on day one.</p>

<p>Pay attention to the cut, too. Drop shoulders and relaxed unisex drapes move with you instead of clinging stiffly at the waist. And look at the artwork itself. When a piece connects to Romans 8:37, Exodus 3:5, or Isaiah 40:31 through clean typography or real illustration, it sparks honest conversations without shouting at strangers.</p>

<h2>Heavyweight graphic tees worth starting with</h2>
<p>If you're trying faith streetwear for the first time, a garment-dyed tee is the easiest place to start. Pair it with worn jeans or shorts and you're done.</p>
${productList(teePicks)}
<p>Want to see the full rack? Browse all <a href="${STORE}/collections/t-shirts">Christian graphic t-shirts</a>.</p>

<h2>Warm fleece hoodies and sweatshirts</h2>
<p>Cooler weather is where streetwear really shines. A thick hoodie carries bold back prints and quiet chest marks equally well.</p>
${productList(hoodiePicks)}
<p>You can see every colorway in our <a href="${STORE}/collections/hoodies-sweatshirts">Christian hoodies and sweatshirts collection</a>.</p>

<h2>Everyday scripture hats</h2>
<p>A structured cap does the heavy lifting when you just want to throw on a plain shirt and walk out the door.</p>
${productList(hatPicks)}
<p>Explore the full lineup of <a href="${STORE}/collections/hats-beanies">Christian hats and beanies</a>.</p>

${
  clogPicks.length
    ? `<h2>Easy slip-on faith footwear</h2>
<p>Not every piece has to be cotton. Lightweight foam clogs give you everyday comfort for errands, backyard hangs, or walking back from the gym.</p>
${productList(clogPicks)}
<p>Check out every pair in our <a href="${STORE}/collections/faith-footwear">faith footwear collection</a>.</p>`
    : ""
}

${quickAnswersBlock([
  {
    heading: "What makes clothing count as Christian streetwear",
    q: "What is Christian streetwear?",
    a: "It's faith-based clothing built on modern streetwear proportions, heavier fabrics, and thoughtful art rather than flat event giveaways. You can wear it to the gym, dinner, or Sunday morning and still carry clear biblical meaning."
  },
  {
    heading: "How ArmorNGlory approaches design and scripture",
    q: "What makes ArmorNGlory different from other Christian clothing brands?",
    a: `We build around streetwear cuts, explain the exact passage behind each graphic on the product page, and skip cheesy parodies. Our catalog spans tees, hoodies, 5-panel trucker hats, foam clogs, stainless steel water bottles, magnetic phone cases, pajama pants, and wall art. You can read more on <a href="${STORE}/pages/our-story">our story page</a>.`
  },
  {
    heading: "Unisex tee and hoodie fit tips",
    q: "Are ArmorNGlory shirts unisex?",
    a: "Yes, most of our tees and hoodies have a relaxed unisex fit. Go with your normal size for an easy everyday drape, or size up one notch if you like a roomier oversized silhouette."
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 2. Christian trucker hats (Opening shape: mini-story)
// ---------------------------------------------------------------------------
{
  const hatList = (truckers.length >= 6 ? truckers : hats).slice(0, 8);
  const others = hats.filter((p) => !hatList.includes(p)).slice(0, 4);
  writeArticle({
    slug: "christian-trucker-hats-scripture-caps",
    title: "Christian Trucker Hats and Scripture Caps: The Story Behind Each Piece",
    metaDescription: `Adjustable Christian trucker hats anchored in verses like Romans 8:37 and Exodus 3:5. Fit notes, styling ideas, and stories behind each cap from ${priceRange(hatList)}.`,
    tags: ["Christian hats", "trucker hats", "scripture caps", "Christian gifts for men"],
    featuredImage: hatList[0]?.featuredImage,
    body: `
<p>Most people own at least one cap that lives right by the front door. You grab it before a morning coffee run, a Saturday ballgame, or a quick trip to the hardware store without thinking twice. That's why a scripture cap is the simplest way to carry a verse into ordinary days.</p>

<p>We build our 5-panel trucker hats with a clean front panel, breathable mesh back, and an adjustable snapback that fits without pinching. Prices run ${priceRange(hatList)}, so they work just as well for your own rotation as they do for a birthday or Father's Day gift.</p>

<h2>Scripture trucker caps in the lineup</h2>
<p>Every cap below starts with a single passage or biblical picture, printed crisp across the crown so the design reads cleanly from across a room.</p>
${productList(hatList)}

${
  others.length
    ? `<h2>Dad hats, rope caps, and relaxed fits</h2>
<p>If you prefer a lower crown without mesh in the back, these softer silhouettes sit close and break in fast.</p>
${productList(others)}`
    : ""
}

<h2>Getting the cap fit right</h2>
<p>Our structured trucker caps are one size fits most, covering roughly 21.5 to 23.5 inches around the head with an easy snap closure in back. Dad hats and rope caps sit slightly lower and adjust with a rear strap. Since every blank differs a hair, glance at the specs on the individual product page before checking out.</p>

<h2>Easy ways to wear a statement cap</h2>
<p>Let the hat carry the room. Pair a bold scripture crown with a blank heavyweight tee or muted hoodie, or echo one accent color from the front art in your sneakers. Buying for someone else? Pick the verse that fits their current season first, whether they need courage, peace, or endurance, and let the colorway follow.</p>
<p>See every colorway in our <a href="${STORE}/collections/hats-beanies">Christian hats and beanies collection</a>.</p>

${quickAnswersBlock([
  {
    heading: "Top scripture hats for men and teens",
    q: "What is a good Christian hat for men?",
    a: `A 5-panel scripture trucker hat is our most popular pick because it adjusts easily and pairs with anything casual. Designs anchored in Romans 8:37 and Exodus 3:5 stay near the top every month. Browse the full <a href="${STORE}/collections/hats-beanies">hat collection here</a>.`
  },
  {
    heading: "Sizing for larger or smaller heads",
    q: "Do ArmorNGlory trucker hats fit large heads?",
    a: "Yes. The adjustable snapback covers roughly 21.5 to 23.5 inches in head circumference, which comfortably handles most adult and teen sizes."
  },
  {
    heading: "Why caps make stress-free faith gifts",
    q: "Are Christian hats a good gift?",
    a: "They take all the guesswork out of gifting. You don't have to sneak a peek at someone's shirt tag, and a cap gets worn way more often than a dust-collecting trinket."
  },
  SHIPPING_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 3. Christian EVA foam clogs (Opening shape: honest-question)
// ---------------------------------------------------------------------------
{
  const clogSlugPath = join(outDir, "christian-eva-foam-clogs-faith-slip-ons.html");
  if (clogs.length > 0) {
    const clogList = clogs.slice(0, 10);
    writeArticle({
      slug: "christian-eva-foam-clogs-faith-slip-ons",
      title: "Christian EVA Foam Clogs: Faith Slip-Ons and Honest Sizing Advice",
      metaDescription: `Lightweight Christian EVA foam clogs printed with scripture artwork from ${priceRange(clogList)}. Honest fit guidance and every active design.`,
      tags: ["Christian shoes", "Christian clogs", "faith footwear", "EVA clogs"],
      featuredImage: clogList[0]?.featuredImage,
      body: `
<p>Ever wish you had a pair of easy slip-ons by the back door that actually reflected what you believe? That's where our Christian EVA foam clogs come in. They give you that featherlight, water-friendly feel people love in everyday clogs, wrapped in all-over scripture art instead of plain rubber.</p>

<p>Right now the lineup runs ${priceRange(clogList)} across ${clogs.length} active designs. Each pair uses soft molded EVA foam with a pivoting heel strap and a grippy sole so you can wear them for errands, porch mornings, pool days, or walking out of the gym.</p>

<h2>Scripture foam clogs by design</h2>
<p>Here are ten standout pairs currently in stock, each rooted in a specific Bible verse or symbol.</p>
${productList(clogList)}

<h2>Honest fit advice before you order</h2>
<p>Don't skip this part. Our EVA foam clogs run roomy on purpose, which feels great with thick socks in the fall but can feel loose barefoot if you guess too high. If you normally sit between two shoe sizes or like a snugger fit, <strong>size down one size</strong> and check the foot-length chart on the product page before adding to cart.</p>

<p>Want to see every colorway and pattern? Head over to our <a href="${STORE}/collections/faith-footwear">faith footwear collection</a>.</p>

${quickAnswersBlock([
  {
    heading: "Whether the clogs run big or small",
    q: "Do ArmorNGlory clogs run big or small?",
    a: "They run roomy. If you're between sizes or prefer a closer fit without heavy socks, drop down one size."
  },
  {
    heading: "Care and cleaning for EVA foam",
    q: "How do you clean Christian EVA foam clogs?",
    a: "Rinse them with cool water and mild soap, then let them air dry out of direct scorching heat so the foam holds its exact shape."
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
    });
  } else if (existsSync(clogSlugPath)) {
    unlinkSync(clogSlugPath);
  }
}

// ---------------------------------------------------------------------------
// 4. Baptism & new-believer gifts (Opening shape: everyday-analogy)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const milestone = pick((p) => p.occasions.includes("Baptism & Milestones"), 5, seen);
  const under40 = pick(
    (p) =>
      p.minPrice <= 40 &&
      p.scriptures.length > 0 &&
      ["Hats & Headwear", "T-Shirts & Tops", "Drinkware & Water Bottles", "Phone Cases", "Footwear & Clogs"].includes(p.category),
    5,
    seen
  );
  const forMen = pick((p) => p.occasions.includes("Father's Day & Gifts for Men") && p.category !== "Phone Cases", 4, seen);
  const forWomen = pick((p) => p.occasions.includes("Mother's Day & Gifts for Women"), 4, seen);

  writeArticle({
    slug: "meaningful-baptism-gifts",
    title: "Meaningful Baptism Gifts for Men, Women, and Teens They Will Actually Use",
    metaDescription: "Practical baptism and new-believer gift ideas with real Bible verses: scripture hats, tees, hoodies, water bottles, and phone cases, many under $40.",
    tags: ["baptism gifts", "Christian gifts", "new believer gifts", "confirmation gifts"],
    featuredImage: milestone[0]?.featuredImage || under40[0]?.featuredImage,
    body: `
<p>Most baptism gifts end up in the same quiet spot: on the top shelf of a bedroom closet. A nice plaque or keepsake box is sweet for an afternoon, yet a month later nobody sees it. A great gift for a baptism or confirmation works differently. It shows up in their real week and points right back to the day they went public with their faith.</p>

<p>Wearable scripture and everyday gear pull that off naturally. Pick a verse about new life like 2 Corinthians 5:17, identity like 1 Peter 2:9, or steady courage like Joshua 1:9 and Romans 8:37. Then match it to something they already grab every morning, whether that's a cap, a heavy tee, a stainless steel bottle, or a tough phone case.</p>

${
  milestone.length
    ? `<h2>Pieces built around new beginnings</h2>
<p>These designs speak straight to fresh starts, grace, and stepping into a new chapter.</p>
${productList(milestone)}`
    : ""
}

<h2>Thoughtful baptism gifts under $40</h2>
<p>You don't need to spend a fortune to give something memorable. Every piece below stays at or under $40 and carries real scripture.</p>
${productList(under40)}

<h2>Strong picks for men and teenage guys</h2>
<p>If you're shopping for a husband, brother, dad, or high schooler, stick with structured caps, heavyweight tees, or training gear they'll reach for all week.</p>
${productList(forMen)}

<h2>Warm, everyday picks for women</h2>
<p>Soft hoodies, scripture loungewear, and clean minimalist tees make easy gifts for sisters, friends, and new believers.</p>
${productList(forWomen)}

<h2>Three simple steps for picking the right piece</h2>
<p>Start with the passage first. If they shared a life verse or testimony right before stepping into the water, look for a piece anchored in that exact chapter. Next, choose the format that avoids sizing anxiety. Adjustable hats and stainless steel water bottles fit everybody without guesswork, while phone cases just need their exact phone model. Finally, leave yourself enough calendar breathing room. ${POLICY.processing} before items ship out, so ordering two weeks before the service keeps everything calm.</p>

${quickAnswersBlock([
  {
    heading: "Best baptism gift for an adult man",
    q: "What is a good baptism gift for an adult man?",
    a: `An adjustable scripture trucker hat, a double-wall stainless steel water bottle, or a heavyweight graphic tee works far better than novelty trinkets. Hats are one-size, so you won't have to guess his measurements. Check out our <a href="${STORE}/collections/hats-beanies">Christian hats</a>.`
  },
  {
    heading: "Picking a gift for a brand-new believer",
    q: "What is a good gift for a new believer?",
    a: "Choose something practical with a clear verse about identity or new creation, like 2 Corinthians 5:17 or 1 Peter 2:9. Slip a handwritten card inside explaining why that verse reminded you of them."
  },
  {
    heading: "Budget-friendly faith gifts under $40",
    q: "Are there Christian gifts under $40?",
    a: `Plenty. Lots of our caps, tees, phone cases, clogs, and water bottles sit under $40. Browse the full <a href="${STORE}/collections/all-products">ArmorNGlory catalog</a> to filter by price.`
  },
  SHIPPING_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 5. Bible verse clothing by scripture (Opening shape: surprising-receipt)
// ---------------------------------------------------------------------------
{
  const byVerse = new Map();
  for (const p of products.filter(isProseSafeProduct)) {
    for (const s of p.scriptures) {
      if (!/:\d/.test(s) && s !== "Psalm 23") continue;
      const cleanRef = s.replace(/(\d+)\s*[-–—]\s*(\d+)/g, "$1 to $2");
      if (!byVerse.has(cleanRef)) byVerse.set(cleanRef, []);
      byVerse.get(cleanRef).push(p);
    }
  }
  const verses = [...byVerse.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 24);
  const sections = verses
    .map(([verse, list]) => `<h3>${esc(verse)}</h3>\n${productList(list.slice(0, 3), { showVerse: false })}`)
    .join("\n\n");

  writeArticle({
    slug: "bible-verse-clothing-by-scripture",
    title: "Bible Verse Clothing by Scripture: Find Apparel for Your Favorite Passage",
    metaDescription: "Shop Christian shirts, hoodies, trucker hats, water bottles, and phone cases organized by Bible verse: Romans 8:37, Philippians 4:13, Isaiah 40:31, Psalm 23 and more.",
    tags: ["Bible verse shirts", "scripture apparel", "Christian clothing", "verse gifts"],
    featuredImage: verses[0]?.[1]?.[0]?.featuredImage,
    body: `
<p>Sometimes you aren't shopping for a hoodie or a hat at all. You're shopping for one specific verse that carried you through a long year. Maybe Philippians 4:13 kept you standing through a rough season, or Psalm 23 is the passage your family reads every Thanksgiving.</p>

<p>We organized this page as a plain directory across ${verses.length} of the most requested passages in our ${products.length}-piece store. Scroll to the verse on your heart, see what's currently in stock, and click any item to read the full story behind the art.</p>

<h2>Shop ArmorNGlory designs by Bible verse</h2>
${sections}

<p>Looking for a chapter that didn't make the top ${verses.length}? You can <a href="${STORE}/collections/all-products">browse the full collection</a> or type any book and chapter straight into the store search bar.</p>

${quickAnswersBlock([
  {
    heading: "Finding Philippians 4:13 shirts and gear",
    q: "Where can I find a Philippians 4:13 shirt?",
    a: `We carry Philippians 4:13 pieces across tees, footwear, and accessories. Jump to the Philippians 4:13 list above or run a live <a href="${STORE}/search?q=philippians+4%3A13">store search for Philippians 4:13</a>.`
  },
  {
    heading: "The meaning behind Romans 8:37 More Than Conquerors",
    q: "What does Romans 8:37 More Than Conquerors mean?",
    a: "Paul isn't promising a life free from trouble. He's saying nothing in creation can break God's love for us, even right in the middle of hardship. Athletes, parents, and people walking through tough stretches gravitate to it for that exact reason."
  },
  {
    heading: "Requesting a verse we haven't designed yet",
    q: "Can I request a Bible verse that isn't listed?",
    a: `Sure thing. Send your passage through our <a href="${STORE}/pages/contact">contact page</a>. We drop new scripture pieces regularly and read every reader suggestion.`
  },
  SHIPPING_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 6. Christian Christmas Gift Guide (seasonal: true — keep fresh for Q4)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const holidayPicks = pick((p) => /christmas|nativity|friendsmas|better together|peace on earth|plaid pajama/i.test(`${p.title} ${p.tags.join(" ")}`), 4, seen);
  const menPicks = pick((p) => p.category === "Hats & Headwear" && p.scriptures.length > 0, 4, seen);
  const cozyPicks = pick(byCat("Hoodies & Sweatshirts"), 4, seen);
  const bottleGiftPicks = pick((p) => p.handle.includes("stainless-steel-water-bottle"), 4, seen);
  const stockingUnder35 = pick((p) => p.minPrice <= 35 && ["Phone Cases", "Hats & Headwear", "Drinkware & Water Bottles", "Footwear & Clogs"].includes(p.category), 4, seen);

  writeArticle({
    slug: "christian-christmas-gifts-guide",
    title: `Christian Christmas Gifts People Actually Wear: ${GUIDE_YEAR} Gift Guide`,
    metaDescription: "Practical Christian Christmas gifts for men, women, teens and small groups: scripture trucker hats, hoodies, insulated water bottles, pajama pants and phone cases.",
    tags: ["Christian Christmas gifts", "Christian gifts", "faith gifts", "holiday gift guide"],
    featuredImage: holidayPicks[0]?.featuredImage || cozyPicks[0]?.featuredImage,
    evergreen: false,
    body: `
<p>Shopping for Christmas gifts shouldn't feel like guessing which novelty mug someone doesn't already own. The best faith gifts put a real Bible verse on something they actually reach for all week.</p>

<p>If you want to skip clothing-size stress altogether, adjustable trucker caps, insulated stainless steel water bottles, and tough magnetic phone cases are hard to beat. When you do know their size, a heavyweight hoodie or soft scripture pajama pants turns into their favorite winter layer before New Year's Day.</p>

${
  holidayPicks.length
    ? `<h2>Seasonal favorites and cozy winter prints</h2>
${productList(holidayPicks)}`
    : ""
}

<h2>Easy gifts for dads, husbands, and brothers</h2>
<p>Our structured 5-panel trucker caps adjust across roughly 21.5 to 23.5 inches, so you don't need to guess a size.</p>
${productList(menPicks)}
<p>See the full rack of <a href="${STORE}/collections/hats-beanies">Christian hats and beanies</a>.</p>

<h2>Heavyweight hoodies for cold December mornings</h2>
${productList(cozyPicks)}
<p>Browse all <a href="${STORE}/collections/hoodies-sweatshirts">Christian hoodies and sweatshirts</a>.</p>

<h2>Insulated scripture water bottles for gym and travel</h2>
<p>Every bottle uses a double-wall stainless steel body and a BPA-free lid that keeps water cold up to 24 hours or warm up to 12 hours.</p>
${productList(bottleGiftPicks)}
<p>View all <a href="${STORE}/collections/misc-amp-accessories">drinkware and everyday accessories</a>.</p>

<h2>Teens, small groups, and stocking stuffers under $35</h2>
${productList(stockingUnder35)}

<h2>Holiday ordering reminders</h2>
<p>Give yourself a little cushion before December gets hectic. ${POLICY.madeToOrder} ${POLICY.processing}, and ${POLICY.usShipping}, so ordering two to three weeks before your gift exchange keeps packages off the last-minute panic list. Double-check exact phone models on cases and check each product size chart before placing your order.</p>

${quickAnswersBlock([
  {
    heading: "Gifts for the guy who already has everything",
    q: "What is a good Christian Christmas gift for a man who has everything?",
    a: `Go with something he'll use seven days a week without guessing a shirt size. A scripture trucker cap or a stainless steel water bottle built around Proverbs 4:23 or 1 Corinthians 10:31 hits the mark every time. Browse <a href="${STORE}/collections/hats-beanies">hats</a> or <a href="${STORE}/collections/misc-amp-accessories">drinkware</a>.`
  },
  {
    heading: "Picks that teens and college students love",
    q: "What are good Christian gifts for teens and college students?",
    a: `Tough magnetic phone cases for iPhone and Samsung Galaxy S26, vintage-wash hoodies, plaid scripture pajama pants, and 5-panel trucker hats are the top sellers with students. See <a href="${STORE}/collections/phone-cases">phone cases</a> and <a href="${STORE}/collections/hoodies-sweatshirts">hoodies</a>.`
  },
  {
    heading: "When to place holiday orders",
    q: "When should I order for Christmas delivery?",
    a: `${POLICY.madeToOrder} ${POLICY.processing}, and ${POLICY.usShipping}. Aim to order at least 2 to 3 weeks ahead of Christmas for US delivery, and earlier for international addresses.`
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 7. Christian water bottles & faith gym gear (Opening shape: blunt-claim)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const bottles = pick((p) => p.handle.includes("stainless-steel-water-bottle"), 8, seen);
  const workoutApparel = pick(
    (p) =>
      (p.category === "Activewear & Training" || p.category === "T-Shirts & Tops") &&
      (p.aesthetics.includes("Athletic / Performance") ||
        /workout|gym|running|press on|grace over grind|strong in the lord|pillars|second wind/i.test(`${p.title} ${p.tags.join(" ")}`)),
    6,
    seen
  );
  const gymExtras = pick((p) => /duffel/i.test(p.title) || p.category === "Footwear & Clogs", 4, seen);

  writeArticle({
    slug: "christian-water-bottles-gym-training-gear",
    title: "Christian Water Bottles and Faith Gym Gear Built for Daily Training",
    metaDescription: `Insulated stainless steel Christian water bottles from ${priceRange(bottles)} and heavyweight faith gym tees anchored in 1 Corinthians 10:31, Proverbs 4:23 and Isaiah 40:31.`,
    tags: ["Christian water bottle", "Christian gym wear", "faith activewear", "workout shirts"],
    featuredImage: bottles[0]?.featuredImage,
    body: `
<p>Early alarms and heavy sets have a funny way of showing you what you're actually leaning on. That's the heartbeat behind our Faith Training Gear. Instead of noisy slogans, we paired double-wall stainless steel water bottles, heavyweight cotton pump covers, and athletic tees with verses on endurance, stewardship, and discipline.</p>

<p>The water bottle lineup runs ${priceRange(bottles)} and covers passages like 1 Corinthians 10:31, Proverbs 4:23, Galatians 6:9, and Isaiah 40:31. Throw one in your gym bag or keep it on your desk all afternoon.</p>

<h2>Insulated stainless steel scripture water bottles</h2>
<p>Each bottle pairs a 100% stainless steel double-wall body with a BPA-free polypropylene lid. It keeps cold water chilly for up to 24 hours and holds hot coffee or tea warm for up to 12 hours, without sweating all over your gym bag.</p>
${productList(bottles)}
<p>See every bottle and training extra in <a href="${STORE}/collections/misc-amp-accessories">drinkware and accessories</a>.</p>

<h2>Faith gym tees, pump covers, and running shirts</h2>
<p>If you like warming up in a thick cotton tee before shedding a layer, our Comfort Colors 1717 heavyweight shirts give you a clean drape that doesn't cling. We also carry lighter performance tops for track work and long summer runs.</p>
${productList(workoutApparel)}
<p>Explore the full <a href="${STORE}/collections/activewear">Christian activewear collection</a>.</p>

<h2>Gym duffels and post-workout slip-ons</h2>
<p>Pack your lifting belt, shoes, and towel in a faith-anchored duffel, or slide into foam clogs once you finish your cooldown.</p>
${productList(gymExtras)}

${quickAnswersBlock([
  {
    heading: "Bottle insulation and BPA-free materials",
    q: "Are ArmorNGlory Christian water bottles insulated and BPA-free?",
    a: "Yes. Every Faith Training Gear bottle is built with a double-wall 100% stainless steel body and a BPA-free polypropylene lid, keeping drinks cold up to 24 hours or warm up to 12 hours."
  },
  {
    heading: "Scriptures featured across the bottle series",
    q: "What Bible verses are on the Faith Training Gear water bottles?",
    a: "Current designs include 1 Corinthians 10:31, Proverbs 4:23, Philippians 3:14, Galatians 6:9, Romans 12:2, Colossians 3:23, Psalm 62:6, Psalm 90:17, 1 Corinthians 9:24 to 27, and Psalm 42:1 to 2."
  },
  {
    heading: "Choosing the right Christian gym pump cover",
    q: "What shirts work best as a Christian gym pump cover?",
    a: `Go with a heavyweight relaxed tee like our Comfort Colors 1717 6.1 oz cotton shirts. Order your normal size for a roomy fit, or bump up one size if you want a true oversized pump cover. Browse <a href="${STORE}/collections/activewear">faith activewear</a>.`
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
  });
}

// ---------------------------------------------------------------------------
// 8. Christian Phone Cases (Opening shape: contrarian-confession)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const iphoneCases = pick((p) => p.category === "Phone Cases" && !/samsung|galaxy/i.test(p.handle + p.title), 7, seen);
  const galaxyCases = pick((p) => p.category === "Phone Cases" && /samsung|galaxy|s26/i.test(p.handle + p.title + p.tags.join(" ")), 5, seen);
  const allCases = products.filter(byCat("Phone Cases")).filter(isProseSafeProduct);

  if (allCases.length > 0) {
    writeArticle({
      slug: "christian-phone-cases-magsafe-galaxy-s26",
      title: "Tough Magnetic Christian Phone Cases for iPhone MagSafe and Samsung Galaxy S26",
      metaDescription: `Dual-layer magnetic Christian phone cases from ${priceRange(allCases)} with real Bible verses for iPhone MagSafe and Samsung Galaxy S26, S26 Plus and S26 Ultra.`,
      tags: ["Christian phone case", "Bible verse phone case", "MagSafe case", "Samsung Galaxy S26 case"],
      featuredImage: iphoneCases[0]?.featuredImage || allCases[0]?.featuredImage,
      body: `
<p>Most of us don't want to admit how many times we reach for our phones before noon. It sits on the kitchen counter, rides in the car mount, and lands face down on a desk all afternoon. Putting a real scripture on a case you touch fifty times a day turns a tiny distraction into a quiet reminder of what actually grounds you.</p>

<p>Right now we carry ${allCases.length} active tough magnetic cases ranging from ${priceRange(allCases)}. Each case wraps a hard polycarbonate shell over a shock-absorbing inner liner, with a built-in magnetic ring lined up for iPhone MagSafe chargers and Samsung Galaxy S26 magnetic accessories.</p>

<h2>Scripture magnetic cases for iPhone</h2>
<p>These top designs snap cleanly onto magnetic car mounts, wallets, and bedside chargers while protecting your corners from concrete drops.</p>
${productList(iphoneCases)}

${
  galaxyCases.length
    ? `<h2>Christian cases built for Samsung Galaxy S26, S26 Plus, and S26 Ultra</h2>
<p>Android users usually get left out when brands design faith accessories. We made sure our tough magnetic artwork covers the Samsung Galaxy S26 family too.</p>
${productList(galaxyCases)}`
    : ""
}

<h2>Picking matte vs glossy and verifying your model</h2>
<p>Both finishes share the exact same dual-layer drop protection, so your pick comes down to taste. Matte gives you a low-glare, soft-touch feel that hides fingerprints well. Glossy pushes darker blacks and rich ink saturation if you want the artwork to pop under bright light.</p>

<p>One quick habit saves a headache: open your phone's Settings and tap About before checking out so you select the exact iPhone or Galaxy S26 variant. Ready to browse every design? Shop all ${allCases.length} <a href="${STORE}/collections/phone-cases">Christian phone cases here</a>.</p>

${quickAnswersBlock([
  {
    heading: "MagSafe chargers, mounts, and magnetic wallets",
    q: "Do ArmorNGlory Christian phone cases work with MagSafe chargers and wallets?",
    a: "Yes. Every tough magnetic case has an embedded magnet ring built to snap cleanly onto MagSafe chargers, car mounts, and magnetic wallets on compatible phones."
  },
  {
    heading: "Samsung Galaxy S26 series support",
    q: "Are Samsung Galaxy S26 Christian phone cases available?",
    a: `They are. We carry tough magnetic scripture designs for Samsung Galaxy S26, S26 Plus, and S26 Ultra right alongside our iPhone lineup. View all models in our <a href="${STORE}/collections/phone-cases">phone case collection</a>.`
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
    });
  }
}

// ---------------------------------------------------------------------------
// 9. Christian Pajama Pants & Faith Loungewear (Opening shape: mini-story)
// ---------------------------------------------------------------------------
{
  const pjs = products.filter(byCat("Pajamas & Sleepwear")).filter(isProseSafeProduct);
  if (pjs.length > 0) {
    writeArticle({
      slug: "christian-pajama-pants-faith-loungewear",
      title: "Christian Pajama Pants and Faith Loungewear in Sizes XS Through 4XL",
      metaDescription: `Soft all-over-print Christian pajama pants from ${priceRange(pjs)} inspired by Psalm 23, Noah's Promise, Matthew 6:33 and 1 Peter 2:9 in sizes XS through 4XL.`,
      tags: ["Christian pajamas", "faith loungewear", "Christian gifts for women", "cozy Christian gifts"],
      featuredImage: pjs[0]?.featuredImage,
      body: `
<p>Sunday evening hits differently when you swap out of street clothes, put the kettle on, and finally sit down on the couch. That's the quiet space we designed our faith loungewear for. Instead of giant chest text, these all-over-print pajama pants weave subtle biblical motifs right into classic plaids, florals, and soft heritage patterns.</p>

<p>You'll spot designs inspired by Psalm 23 pastures, Genesis 9 rainbow promises, Matthew 6:28 field lilies, and 1 Peter 2:9 varsity plaids. Prices run ${priceRange(pjs)}, and core women's styles cover sizes XS through 4XL so nobody gets squeezed out of the size run.</p>

<h2>Scripture and plaid Christian pajama pants</h2>
<p>Here are ten favorite prints currently in stock.</p>
${productList(pjs.slice(0, 10))}

<h2>Fabric feel, sizing notes, and washing tips</h2>
<p>We make these lounge pants from 100% brushed polyester at roughly 5.6 oz per square yard, finished with an easy elastic waistband that stays comfortable through long movie nights and slow Saturday mornings. One quick heads-up before you order: each listing is for the pajama pants only, with no matching top included. Pair them with a soft ArmorNGlory tee or crewneck if you want a full lounge set.</p>

<p>Keep them looking fresh by washing cold on a gentle cycle and tumbling dry on low heat. Skip the iron and leave the bleach in the cabinet. Browse every pattern in our <a href="${STORE}/collections/pajamas">Christian pajama pants collection</a>.</p>

${quickAnswersBlock([
  {
    heading: "Size availability from XS through 4XL",
    q: "What sizes do ArmorNGlory Christian pajama pants come in?",
    a: "Core women's all-over-print pajama pants run from XS through 4XL with a relaxed elastic waist. Check the waist and inseam chart on each product page before picking your size."
  },
  {
    heading: "Pants-only listings and matching tops",
    q: "Do the pajama pants include a matching top?",
    a: "Listings include the pajama pants only. Most shoppers pair them with a relaxed ArmorNGlory graphic tee or fleece crewneck for a cozy full outfit."
  },
  SHIPPING_QA,
  RETURNS_QA
])}
`
    });
  }
}

// ---------------------------------------------------------------------------
// 10. What to Wear to a Modern Church Service (Opening shape: honest-question)
// ---------------------------------------------------------------------------
{
  const seen = new Set();
  const churchTees = pick((p) => p.category === "T-Shirts & Tops" && (p.aesthetics.includes("Minimalist Core") || p.scriptures.length > 0), 4, seen);
  const churchLayers = pick(byCat("Hoodies & Sweatshirts"), 4, seen);
  const churchCaps = pick((p) => p.category === "Hats & Headwear" && /dad|rope|two-tone|trucker/i.test(p.handle + p.title), 4, seen);

  writeArticle({
    slug: "what-to-wear-to-church-modern-casual-style-guide",
    title: "What to Wear to a Modern Church Service: Easy Casual Outfit Formulas",
    metaDescription: "Visiting a contemporary or community church this Sunday? Relaxed outfit formulas for men and women using heavyweight tees, hoodies, and subtle faith staples.",
    tags: ["what to wear to church", "church outfit ideas", "Christian streetwear", "casual church outfits"],
    featuredImage: churchTees[0]?.featuredImage || churchLayers[0]?.featuredImage,
    body: `
<p>Standing in front of your closet on Sunday morning wondering if you're overdressing or underdressing? You aren't alone. At most modern non-denominational and community churches, clean everyday casual clothes fit right in. Think dark jeans or straight chinos, clean sneakers or boots, and a well-made tee, crewneck, or overshirt.</p>

<p>If this is your very first visit and you want a quick read on church etiquette before you walk through the lobby doors, check out our companion post, <a href="${STORE}/blogs/church-search/what-to-wear-to-church-when-you-have-no-idea-what-to-wear-to-church">What to Wear to Church When You Have No Idea What to Wear to Church</a>. Once you're ready to put an outfit together, the three simple formulas below work almost anywhere.</p>

<h2>Formula 1: Heavyweight tee under an open overshirt</h2>
<p>Start with a garment-dyed cotton tee in washed charcoal, bone, or olive, then layer an open flannel, denim jacket, or light cardigan on top. You look sharp in thirty seconds flat without looking overdressed.</p>
${productList(churchTees)}

<h2>Formula 2: Clean hoodie or crewneck with dark denim</h2>
<p>Church auditoriums are famous for blasting the air conditioning even in July. A structured fleece hoodie or crewneck paired with dark jeans or tailored chinos keeps you warm and sharp from worship straight through lunch.</p>
${productList(churchLayers)}

<h2>Formula 3: Midweek small groups, youth nights, and coffee hangs</h2>
<p>Weekday gatherings, serve teams, and outdoor church picnics are even more relaxed. A structured scripture cap brings the whole casual outfit together.</p>
${productList(churchCaps)}

<p>Want more options for Sunday through Saturday? Explore the full <a href="${STORE}/collections/all-products">ArmorNGlory store</a>.</p>

${quickAnswersBlock([
  {
    heading: "Wearing jeans, tees, and hoodies on Sunday",
    q: "Can you wear jeans and a t-shirt or hoodie to church?",
    a: "At most contemporary and community churches, yes. Clean jeans with a heavyweight graphic tee, crewneck, or hoodie is normal Sunday wear."
  },
  {
    heading: "Hat etiquette inside the sanctuary",
    q: "Should you take off a hat inside a church service?",
    a: "Caps are common in coffee lobbies, youth rooms, and outdoor fellowship. Inside traditional sanctuaries or during prayer, popping your hat off is still a thoughtful habit."
  },
  SHIPPING_QA
])}
`
  });
}

// Add the AI & MCP Shopify Page to the publish manifest as well
manifest.push({
  type: "page",
  slug: "ai-and-mcp",
  title: "Shop ArmorNGlory With AI: Official MCP Server and Scripture Guide",
  metaDescription: "Connect Claude, ChatGPT, Cursor, Gemini, or VS Code to ArmorNGlory's free official MCP server for live Christian streetwear search, verse lookup, and 1-click checkout.",
  evergreen: true,
  file: "content/pages/ai-and-mcp.html"
});

writeFileSync(join(root, "content", "publish-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

// ---------------------------------------------------------------------------
// Publishing guide
// ---------------------------------------------------------------------------
const articleEntries = manifest.filter((m) => m.type === "article");
const readme = `# ArmorNGlory GEO Content Kit

Generated ${new Date().toISOString().slice(0, 10)} from \`data/products.json\` (${products.length} active products). Regenerate any time with:

\`\`\`bash
npm run sync-data && npm run content
\`\`\`

All article HTML files are pure paste-ready Shopify bodies (zero HTML comment headers) and every publishing field (title, slug, meta description, tags, featured image URL) lives in \`content/publish-manifest.json\`.

| File | Evergreen | Title |
|---|---|---|
${articleEntries.map((w) => `| \`${w.file}\` | ${w.evergreen ? "Yes" : "Seasonal (Q4)"} | ${w.title} |`).join("\n")}

## Publishing to Shopify
1. Shopify Admin -> **Online Store -> Blog posts -> Create blog post** in the **Style Guides** blog (handle \`style-guides\`, author \`Armor & Glory\`).
2. Read the Title, URL handle, meta description, tags, and featured image URL from \`content/publish-manifest.json\`.
3. Click **\`</>\` (Show HTML)** and paste the entire \`.html\` file as-is.
4. Publish the AI & MCP page from \`content/pages/ai-and-mcp.html\` at \`/pages/ai-and-mcp\`.
5. Install \`content/theme/armornglory-organization-schema.liquid\` in the active theme so Google and AI engines connect \`armornglory.com\` with GitHub, npm, Glama, and the Official MCP Registry.
`;
writeFileSync(join(root, "content", "README.md"), readme);

console.log(`[content] Wrote ${articleEntries.length} articles + publish-manifest.json (${products.length} products)`);
for (const w of articleEntries) console.log(`  - ${w.slug}.html (${w.evergreen ? "evergreen" : "seasonal"}) -> ${w.title}`);

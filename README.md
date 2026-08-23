# NF Fragrance

A Netlify-ready storefront for NF Fragrance — a static site (no build step, no
framework, no dependencies) with a live product catalog, filtering, product
pages, and a working cart.

Inspired by the layout conventions of large fragrance retailers, rebuilt as a
small, fast, dark-luxe shop around the five colognes that actually move.

---

## Deploy to Netlify

**Option A — connect the repo (recommended)**

1. Netlify → *Add new site* → *Import an existing project* → pick this repo.
2. Build command: leave **empty**. Publish directory: **`.`**
   (`netlify.toml` already sets both, so the defaults should populate.)
3. Deploy. Every push to the branch redeploys automatically.

**Option B — drag and drop**

Zip the folder (or drag it) onto https://app.netlify.com/drop. Done.

**Option C — CLI**

```bash
npm i -g netlify-cli
netlify deploy --prod --dir .
```

### After the first deploy — set your domain (required)

The canonical tags, `sitemap.xml` and `robots.txt` ship with the placeholder
domain `nffragrance.netlify.app`, which resolves nowhere. Point them at your
real URL in one command:

```bash
./scripts/set-domain.sh https://your-site.netlify.app
```

Run it again any time the domain changes (e.g. when you attach a custom
domain). Leaving the placeholder in place means search engines and social
cards will point at a dead host.

- Form submissions (contact + newsletter) appear under **Site → Forms** in the
  Netlify dashboard. They work automatically — `data-netlify="true"` is already
  on both forms, with honeypot spam protection.
- The social preview image is `assets/img/og-cover.png` (1200×630). Regenerate
  or replace it if you change the branding.

---

## Adding and updating products

Everything lives in **`assets/js/data.js`**. There is no CMS and no database —
edit the file, commit, and Netlify redeploys.

```js
{
  id: "unique-url-safe-id",     // used in product.html?id=...
  name: "Fragrance Name",
  brand: "Brand",
  gender: "Men",                 // Men | Women | Unisex
  family: "Woody Spicy",         // also drives the shop filters
  year: 2015,
  image: "assets/img/yourfile.svg",
  badge: "Bestseller",           // or null for no badge
  blurb: "One or two selling sentences.",
  notes: { top: [], heart: [], base: [] },
  rating: 4.8,
  reviews: 2417,
  variants: [
    { size: "3.4 oz EDP", price: 109.99, retail: 155.00, stock: 26 }
  ]
}
```

### Stock

`variants[].stock` is the live on-hand count and drives the whole UI:

| Stock value | What the site shows                                  |
|-------------|------------------------------------------------------|
| `0`         | Size is disabled, card shows a **Sold out** badge     |
| `1`–`8`     | "Only N left" in gold                                 |
| `9`+        | "In stock" in green                                   |

The cart also clamps quantities to available stock and silently drops any line
whose size sells out between sessions, so a stale cart can never check out more
than you have.

### Filters

Shop filters match on a substring of `family` (`Woody`, `Aromatic`, `Aquatic`).
To add a filter, add a chip in `shop.html` with a `data-filter` value that
appears in the relevant products' `family` string.

### Images

Product art is hand-written SVG in `assets/img/` — sharp at any size, a couple
of KB each, and no external requests. Swapping in photography is a drop-in
change: point `image` at a JPG/PNG/WebP of roughly 400×520 with a transparent
or dark background.

---

## Currently stocked

| Fragrance        | Brand             | Family           | From    |
|------------------|-------------------|------------------|---------|
| Sauvage          | Dior              | Aromatic Fougère | $62.99  |
| Territoire       | Yves De Sistelle  | Woody Spicy      | $29.99  |
| Bleu de Chanel   | Chanel            | Woody Aromatic   | $94.99  |
| Acqua di Giò     | Giorgio Armani    | Aquatic Citrus   | $58.99  |
| Eros             | Versace           | Oriental Fougère | $46.99  |

Prices, sizes and stock counts are placeholders — replace them with your real
numbers in `data.js` before going live.

---

## Wiring up checkout

The cart is fully functional (add, change quantity, remove, totals with
shipping and tax) and persists in `localStorage`. The **Proceed to checkout**
button is intentionally a stub — hook it to your provider in `cart.html`:

```js
document.getElementById("checkout").addEventListener("click", () => {
  const { lines, total } = Cart.totals();
  // → Stripe Checkout / Snipcart / Shopify Buy Button / Netlify Function
});
```

Shipping threshold and tax rate live at the top of `assets/js/app.js`
(`FREE_SHIP`, `TAX_RATE`).

---

## Structure

```
index.html          Home — hero, bestsellers, story, newsletter
shop.html           Catalog with family filters + sorting
product.html        Product detail, reads ?id= from the URL
cart.html           Cart + order summary
contact.html        Netlify Form, shipping & authenticity info
thanks.html         Form success page
404.html            Netlify serves this automatically
netlify.toml        Publish dir, security headers, caching, redirects
_redirects          Pretty-URL fallbacks
assets/css/         Single stylesheet
assets/js/data.js   Product catalog + stock  ← edit this
assets/js/app.js    Cart, card rendering, shared UI
assets/img/         SVG bottle art, favicon, og-cover.png
scripts/            set-domain.sh — rewrites the placeholder domain
```

## Local preview

```bash
python3 -m http.server 8080     # then open http://localhost:8080
# or
npx serve .
```

Opening `index.html` straight from the filesystem works too, though
`product.html?id=…` links behave better over HTTP.

---

## Note on brands

NF Fragrance is an independent retailer. Brand names and trademarks belong to
their respective owners; the site states this in the footer. Comparison
("retail") prices are illustrative — set them to figures you can substantiate
before publishing.

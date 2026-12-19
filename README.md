# Ashwini Communications — Website

Multi-page, dual-language (English + ಕನ್ನಡ) website for **Ashwini Communications**, a mobile shop in Sankeshwar, Hukkeri Taluk, Belgaum District, Karnataka.

Built by **DigiPresence**.

---

## ⚠️ Read this first — what is real and what is placeholder

| Item | Status |
|---|---|
| Phone / WhatsApp number | **DONE** `+91 99455 37853` |
| Store timings + open days | Placeholder (Mon–Sat 9:30–9, Sun 10–8) |
| Phone list, prices, ratings, photos | **SAMPLE DATA** — replace with the shop's real stock |
| Repair list, accessories list | Generic list, no prices |
| Gallery photos | Colour placeholders |
| Address | Real: Sankeshwar, Hukkeri Taluk, Belgaum District |

Prices and ratings on the product pages are dummy values so the layout can be reviewed. **Do not publish until they are replaced.**

---

## 1. Publish on Netlify

1. Unzip `ashwini-communications-site.zip`.
2. Open the Netlify project → **Deploys** tab → drag the unzipped folder (or the zip) into the drop area.
3. `netlify.toml` already sets the publish directory, security headers and caching.

### Forms
Two forms are ready: **repair booking** (`repairs.html`) and **contact** (`contact.html`).
They use Netlify Forms. Turn them on once: Project configuration → **Forms** → **Enable form detection**, then redeploy.
Submissions then appear under Site → Forms; add an email notification there.

---

## 2. The ONE file to edit first — real contact details

Open `assets/js/site.js` and replace:

```js
phoneDisplay: "+91 99455 37853",   // shown on the page
phoneRaw:     "+919945537853",     // used in tel: links
whatsapp:     "919945537853",      // country code + number, no + or spaces
```

Every phone link, WhatsApp button, footer and contact card reads from this file.

---

## 3. Store timings and the "Open now" badge

In `assets/js/site.js`, `hours` uses 24-hour decimals:

```js
hours: { 0: [10, 20], 1: [9.5, 21], ... }   // 9.5 = 9:30 AM, 0 = Sunday
```

The badge on the contact page shows **Open now / Closed now** in Indian Standard Time, whatever the visitor's timezone.

---

## 4. Pages

| File | Page |
|---|---|
| `index.html` | Home — hero, services, categories, popular phones, why us, FAQ |
| `mobiles.html` | Phone catalogue: 20 brands, 62 models, brand + budget filters, search, sort, model counts |
| `product.html` | **Product detail page** — photo gallery, rating, price, variants, colours, highlights, specs, similar products |
| `accessories.html` | Accessories catalogue with category filters and search |
| `repairs.html` | 8 repair services, 4-step process, booking form |
| `offers.html` | EMI calculator, exchange offer, payment methods |
| `gallery.html` | Store photo grid (placeholders) |
| `about.html` | About, values, service area |
| `contact.html` | Address, phone, WhatsApp, timings, message form |
| `thanks.html` | Thank-you page after a form submit |
| `404.html` | Not-found page |

---

## 5. Features

- **Language toggle** (EN / ಕನ್ನಡ) in the header, remembered in the browser, `?lang=kn` also works. Works on the product page too.
- **Brand-wise model count** — every brand chip shows how many models it has, and the line above the grid says e.g. "5 models of Redmi".
- **Brand deep link** — `mobiles.html?brand=Redmi` opens the page already filtered.
- **Product detail page** — 4-photo gallery with thumbnails and dots, rating pill, MRP + discount %, variant picker that changes the price, colour picker, highlight list, spec table, similar products, sticky price bar on mobile.
- **Search + filters + sort** on phones and accessories.
- **EMI calculator** with sliders — price, down payment, tenure, interest.
- **WhatsApp buttons everywhere** with a pre-filled message in the visitor's language.
- **Open / Closed now** badge based on IST store hours.
- **Repair booking** and **contact** forms (Netlify Forms, honeypot included).
- **Mobile-first responsive**, sticky header, slide-in mobile menu.
- **Local SEO**: MobilePhoneStore JSON-LD, meta descriptions, sitemap, robots.txt, SVG favicon.

---

## 6. Adding or changing phones

All phones live in **`catalogue.py`** (one entry per phone). Edit it, then rebuild.

If you only want to hand-edit the HTML, `mobiles.html` is plain HTML: each card is

```html
<article class="product" data-item data-name="redmi a3" data-brand="Redmi"
         data-band="b1" data-price="7499">
```

- `data-name` — searched by the search box (lowercase)
- `data-brand` — must match a brand chip, e.g. `Redmi`
- `data-band` — `b1` (under ₹8,000), `b2` (₹8–15k), `b3` (₹15–25k), `b4` (₹25k+)
- `data-price` — used for sorting and display

The detail page reads from `assets/js/products.js`, which is generated from `catalogue.py`. **If you edit the HTML by hand, edit `products.js` too**, otherwise the detail page will not match the card.

---

## 7. Replacing the gallery placeholders with real photos

In `gallery.html`, each tile is:

```html
<div class="gal-tile g1 reveal"> <svg .../> <span data-i18n="gal.cap1">Store front</span> </div>
```

Put the photo in `assets/img/` and replace the tile with:

```html
<div class="gal-tile reveal" style="background:url('assets/img/store-front.jpg') center/cover">
  <span data-i18n="gal.cap1">Store front</span>
</div>
```

---

## 8. Editing text in both languages

All page text lives in `assets/js/i18n.js`, with `en` and `kn` blocks.
Find the key used in the HTML (`data-i18n="home.h1"`), then edit the same key in both blocks.
After editing, bump `?v=1` to `?v=2` on the script tags and CSS link in each HTML file.

---

## 9. File structure

```
index.html  mobiles.html  product.html  accessories.html  repairs.html
offers.html  gallery.html  about.html  contact.html
thanks.html  404.html
netlify.toml  robots.txt  sitemap.xml  README.md
assets/
  css/style.css
  js/site.js       <- contact details, timings (edit this first)
  js/i18n.js       <- all English + Kannada text
  js/app.js        <- language toggle, filters, EMI calculator, forms
  js/products.js   <- phone data for the detail page (generated)
  js/product.js    <- product detail page logic
  favicon.svg
```

---

## 10. Before going live — checklist

- [ ] Real phone / WhatsApp number in `site.js`
- [ ] Real Google Maps link
- [ ] Real store timings and weekly off
- [ ] Real product list, prices, ratings in `catalogue.py` → rebuild
- [ ] Real product photos
- [ ] Store photos in the gallery
- [ ] Google reviews link on the home page CTA
- [ ] Enable Netlify form detection
- [ ] Replace `ashwinicommunications.netlify.app` in `sitemap.xml` / `robots.txt` with the final domain
- [ ] Submit the sitemap in Google Search Console
- [ ] Add the website link to the client's Google Business Profile

---

## Live catalogue from Google Sheets

The phone and accessory data now comes from the master Google Sheet at runtime.

- Sheet: `1d5rb4lmWX6sefcVTidreZQMd53NrCm2E` (tabs `Mobiles`, `Accessories`, `Repairs`)
- The `Repairs` tab is optional: without it the page keeps the built-in list.
  A row with `price_from` empty shows "Get a quote" instead of a price.
- Function: `netlify/functions/products.js` reads both tabs as CSV, keeps only rows where
  `publish` is TRUE, and returns JSON.
- Route: `/api/products` (see `netlify.toml`)
- Cache: 60 seconds in memory and at the CDN, so the site stays fast.
- If Google is unreachable, the last good copy is served. If the function has never run,
  the catalogue built into `mobiles.html` is shown instead.

**Photos:** drop files into `assets/img/` named `<slug>-1.jpg`, `<slug>-2.jpg` and so on.
The detail page picks them up automatically; a missing photo falls back to the gradient tile.

**Changing the sheet link:** edit `SHEET_ID` at the top of `netlify/functions/products.js`
and redeploy.

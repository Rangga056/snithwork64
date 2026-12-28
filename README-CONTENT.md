# Content guide

The site reads content from Sanity when `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` are set. Without Sanity config it falls back to the JSON files in this repo, so the site and builds always work.

## Option A: Sanity Studio (recommended after setup)

1. Open the Studio at `/studio`.
2. Edit **Site Settings** to change the hero headline, subheadline, hero slides, marquee texts, footer text, secondary USD currency toggle, **Seasonal** toggles (snowfall, Christmas logo), and **How to order & FAQ** content (intro, steps, payment methods, shipping note, FAQ). Brand, nav, and contact links stay in `content/site.json`.
3. Edit or create **Product** documents: name, slug, category, status, price in IDR, scale, description lines, optional specifications (label/value rows), recommended flag, optional custom WhatsApp message, optional Shopee/Tokopedia/TikTok Shop URLs, and any number of photos. Slugs must be unique; duplicating a product requires generating a new slug for the copy.
4. **Guides** documents power `/guides` and `/guides/<slug>` (title, slug, excerpt, optional cover, category, Portable Text body, SEO fields). Three starter guides are included in `content/articles/` and can be seeded with `npm run seed:sanity -- --articles`.
5. **Builds** documents are kept for the "Built with Snithwork64" gallery, which is currently disabled (no `/built` route, nav link, or sitemap entry). Content added here stays ready for when the page is re-enabled.
6. Publish. Vercel rebuilds on publish (or redeploy manually). While zero products are published in Sanity, the 12 local placeholder products stay visible.

## Option B: JSON files in this repo

No database or CMS login needed. Edit, commit, push, Vercel redeploys.

### Site content

Edit `content/site.json`: brand name, tagline, nav links, marquee texts, hero headline/subheadline, hero slides (image path, alt, caption, width, height), currency toggle (`"secondary": "USD"` or `null`), contact URLs, footer text.

### Products

Each product is one file in `content/products/`, for example `part-01.json`:

```json
{
  "slug": "part-01",
  "name": "Part 01",
  "category": "part",
  "priceIdr": 149000,
  "scale": "1:64",
  "status": "ready",
  "images": [
    { "src": "/products/part-01-1.jpg", "alt": "Part 01 front", "width": 1200, "height": 900 },
    { "src": "/products/part-01-2.jpg", "alt": "Part 01 side", "width": 1200, "height": 900 }
  ],
  "description": ["First paragraph.", "Second paragraph."],
  "specs": [
    { "label": "Material", "value": "Resin" },
    { "label": "Compatibility", "value": "1:64 diecast" }
  ],
  "recommended": false,
  "waMessage": null
}
```

Rules (enforced by `lib/validate.ts`, the build fails with the file name and field on mistakes):

- `slug`: unique, lowercase, no spaces. Used in the product URL `/products/<slug>`.
- `category`: `part`, `accessories`, `decal`, or `figure`.
- `status`: `coming_soon`, `ready`, `preorder`, or `sold`.
- `priceIdr`: whole rupiah number, for example `149000` (never `"Rp 149.000"`). Must be positive for `ready`, `preorder`, `sold`. May be `null` only for `coming_soon`.
- `images`: at least 1 entry, each with `src` and `alt`. First image is the cover. USD is calculated automatically from the live IDR to USD rate; nothing to enter.
- `description`: array of non-empty lines. May be `[]`.
- `specs`: optional array of `{ "label": "...", "value": "..." }` objects, both non-empty strings. Shown as a spec table on the product page and added to JSON-LD `additionalProperty`. Omit or use `[]` for none.
- Seeded/placeholder products are searchable via `?q=` (see README catalog params).
- `recommended`: `true` puts the product first in the Recommended list on other product pages.
- `waMessage`: optional custom WhatsApp text for the Order button; `null` uses the default by status.

To add a product: copy an existing file, rename it, change `slug` and fields, save. To remove: delete the file.

### Images

- Local images live in `public/`, for example `public/products/part-01-1.jpg`, referenced as `/products/part-01-1.jpg`.
- Placeholder art in `public/hero/` and `public/products/placeholders/` is regenerated with `npm run placeholders`.
- In Sanity, upload photos directly in the Studio; no file paths needed.

## Checks

```bash
npm test        # validation, currency, WhatsApp, recommendation logic
npm run build   # fails if any content file is invalid
```

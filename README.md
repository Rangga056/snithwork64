# snithwork64

Landing page and product catalog for Snithwork64 (parts, accessories, decals, and figures).
Next.js 16 App Router, statically generated, deployed on Vercel. No database.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build      # static production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run test       # pure logic checks (recommendations, WhatsApp, currency, validation)
```

## Where content lives

All editable content sits outside the components:

- `content/site.json`: marquee lines, hero headline and subheadline, hero slides, socials, currency toggle, footer line, seasonal toggles (`seasonal.snow`, `seasonal.christmasLogo`), and the How to order/FAQ content (`help`).
- `content/products/<slug>.json`: one file per product. `slug` is the URL (`/products/<slug>`).
- `content/articles/<slug>.json`: local fallback guides shown at `/guides/<slug>` (Portable Text body); used when Sanity has no published guides.
- `public/products/<slug>/`: product photos when editing locally; placeholders live in `public/products/placeholders/`.

Product fields:

| Field | Notes |
| --- | --- |
| `name`, `slug` | Required. `slug` is also the filename. |
| `category` | One of `part`, `accessories`, `decal`, `figure`. |
| `priceIdr` | Whole rupiah, integer. May be `null` only when status is `coming_soon`. |
| `scale` | Optional, e.g. `1:64`. |
| `status` | `coming_soon`, `ready`, `preorder`, or `sold`. |
| `images` | Array of `{ src, alt, width?, height? }`, two or more for the gallery. First is the card cover. |
| `description` | Array of paragraphs. |
| `specs` | Optional array of `{ label, value }` pairs, shown as a spec table on the product page and sent as JSON-LD `additionalProperty`. |
| `recommended` | Boolean. Flagged items feed the "Recommended for you" strip. |
| `waMessage` | Optional custom WhatsApp text that overrides the automatic message. |
| `createdAt` | Optional ISO date. Sanity fills this from the document's `_createdAt`; used by Newest added and Recently updated. |
| `updatedAt` | Optional ISO date. Sanity fills this from `_updatedAt`; used by Recently updated. |

### Catalog filter, sort, and pagination

The home catalog shows 9 products per page (3 columns by 3 rows from `md` up, 2 columns on smaller screens) and keeps its state in the URL so links and browser Back work:

- `category`: `part`, `accessories`, `decal`, or `figure` (omit for all). Shown as the Parts index rail.
- `status`: `ready`, `preorder`, `coming_soon`, or `sold` (omit for all availability).
- `q`: free-text search (case- and accent-insensitive, every word must match somewhere). Searches name, slug, category, scale, keywords, description, and specs. Example: `/?q=foil+decal&category=decal#products`. Typing updates the URL with `replaceState` so browser history is not flooded.
- Price range filter (`minPrice` / `maxPrice` in `lib/catalog.ts`) is **hidden from the catalog UI for now**: the Min/Max inputs are not rendered, and those URL params are ignored on load (products without a price are not excluded). The underlying filter and its unit tests stay in place for re-enabling later.
- `sort`: `newest` (default; newest added, Sanity `_createdAt`), `updated` (recently updated, Sanity `_updatedAt`, then `_createdAt`), `recommended` (flagged products first), `name-asc`, `name-desc`, `price-asc`, or `price-desc`. Price sorts keep products without a price at the end.
- `page`: page number, for example `/?status=ready&sort=price-asc&page=2#products`.

Visible filters combine with AND. Changing any filter or sort returns to page 1, and a `Reset filters` button appears whenever something differs from the defaults. Pagination shows numbered pages with ellipsis gaps, Previous/Next buttons (disabled at the ends), and a live range such as `Showing 1-9 of 12 products` or `Showing 10-12 of 12 products`. Invalid params fall back to defaults.

Product page gallery: thumbnails stay in one horizontal row with Previous/Next arrows, click-to-select and mouse drag-to-scroll; touch uses native horizontal panning. The `Full size` button on the main photo opens a centered modal sized to the active image's aspect ratio (never larger than 90vh or the viewport width). Inside the modal: Escape closes, ArrowLeft/ArrowRight change photo, Tab is trapped, body scroll is locked, and focus returns to the opener. Open it on the product page with the `Full size` button.

Sample data: 12 placeholder products (3 per category), all `coming_soon`, no prices. Replace them via the CMS or edit the JSON by hand.

IDR is the base price and displays with the `IDR` prefix (`IDR 149.000`). On product pages the approximate USD price (`≈ US$16.09`) sits on the same line beside the IDR price, with the rate date (`Rate 23 Dec 2026`) on the line below. USD is computed at build time as IDR converted with the rate from `open.er-api.com`, multiplied by 2 as the owner-set USD price. It disappears if the rate fetch fails or `currency.secondary` is `null` in `content/site.json`.

### Motion

- **View Transitions** (React `<ViewTransition>`, no library): clicking a product card morphs its cover photo into the product gallery main photo and back; changing catalog category, availability, sort, or page crossfades the product grid. Search typing does not crossfade. Unsupported browsers simply navigate/update instantly.
- **Price count-up** (`components/PriceCountUp.tsx`): on product pages the IDR price and ≈ USD approximation count up once when the price block scrolls into view. SSR and no-JS show the final price; catalog cards stay static.
- **anime.js text** (`animejs`): the product `<h1>` scrambles once into the real name (`components/ProductTitleScramble.tsx`), and the hero headline splits into words with a staggered rise (`components/HeadlineReveal.tsx`).
- **Catalog and product interactions**: product cards swap to their second photo on hover/focus (desktop), catalog cards stagger in after a filter/sort/page change, and the product panel (tags, status, price plate, spec strip, CTA) enters on one `createTimeline` sequence in `components/ProductPanelMotion.tsx`.
- **Scroll-driven reveals**: description paragraphs and spec rows use native CSS `animation-timeline: view()` inside `@supports` (no JS; static where unsupported).
- **Product page extras**: the full-size gallery modal opens/closes with a scale/fade animation and supports 2× zoom (Zoom/Fit button or double-click) with pointer drag to pan; a copy-link button shows "Copied"/"Copy failed"; on mobile a sticky WhatsApp order bar slides up once the main CTA scrolls out of view.
- **Wheel loader** (`components/WheelLoader.tsx`): line-drawn SVG wheel using anime.js `svg.createDrawable()` for the stroke draw-in and a slow looped rotation of the spoked rim. Used in the server-catalog loading indicator and `app/loading.tsx`; reduced motion shows the complete static wheel.
- All of the above are disabled under `prefers-reduced-motion: reduce`; the final text and prices render without JavaScript.

## Sanity CMS

The Studio is embedded at `/studio`. Without `NEXT_PUBLIC_SANITY_PROJECT_ID`, the site builds from local JSON and `/studio` shows setup steps.

1. Create a free project at https://www.sanity.io/manage with dataset `production`.
2. Add CORS origins `http://localhost:3000` and `https://snithwork64.vercel.app`.
3. Set `NEXT_PUBLIC_SANITY_PROJECT_ID` (and `NEXT_PUBLIC_SANITY_DATASET` if not `production`) in `.env.local` and in Vercel.
4. Deploy, open `/studio`, sign in, and fill the **Site settings** document and **Products**.
5. In Vercel, create a Deploy Hook (Settings → Git → Deploy Hooks) and paste its URL into a Sanity webhook (API → Webhooks, trigger on create/update/delete, filter `_type in ["product", "siteSettings", "article", "build"]`). Publishing in Studio then rebuilds the static site.

### Seed the placeholder products and site settings

`npm run seed:sanity` uploads the 12 placeholder products (two photos each, status Coming soon, no price) and the `siteSettings` document (hero slides, headline, subheadline, ticker lines, footer line, USD conversion on) into Sanity. It rasterizes the SVG placeholders to PNG first so Sanity's image pipeline accepts them.

1. In https://www.sanity.io/manage open the project → **API** → **Tokens** → **Add API token**. Name it `seed script`, role **Editor**.
2. Copy the token into `.env.local` (git-ignored, never sent to Vercel):
   `SANITY_API_WRITE_TOKEN=sk...`
3. Run `npm run seed:sanity`. Open `/studio`; the 12 products and the Site settings document are now editable there. You can delete the token from `.env.local` and revoke it in Sanity afterwards.
4. The script refuses to overwrite existing documents. To reset the placeholders later, run `npm run seed:sanity -- --force` (it replaces the 12 `product-<slug>` documents and `siteSettings`; products added by hand are untouched).
5. To add the three starter guides (waterslide decals, scale comparison, choosing wheels/parts) to Sanity Studio, run `npm run seed:sanity -- --articles`. It uses `createIfNotExists` for `article-<slug>` documents only and never overwrites existing guides or other content.

After seeding, the live site uses the Sanity products. Publishing changes in Studio triggers the webhook/Deploy Hook; if no webhook is configured yet, redeploy in Vercel after publishing.

### Editing content in Sanity Studio

Open `https://snithwork64.vercel.app/studio` after deploy (or `http://localhost:3000/studio` locally) and sign in with the Sanity account that owns the project. The desk lists two places under **Content**: **Products** and **Site settings**.

Changes are saved as drafts first. Click **Publish** (bottom right of the document) to send them live. The webhook triggers a Vercel rebuild, and the site updates in about 1 to 2 minutes. Always publish before leaving a document; an unpublished draft is not on the site.

#### Add a product

1. Go to **Content → Products** and click **Create new**.
2. Fill **Name**. Click **Generate** on **Slug** to build the URL from the name, for example `part-01`. The page URL becomes `/products/<slug>`. Edit the slug before publishing if you want a different URL. Slugs must be unique: if you duplicate a product with **Duplicate**, click **Generate** on the copy's slug to clear the duplicate-slug error.
3. Choose **Category**: `Part`, `Accessories`, `Decal`, or `Figure`.
4. Choose **Status**:
   - `Coming soon`: price is optional; the card shows "Price to be announced"; the button is "Notify me when available".
   - `Ready`: price is required; the button is "Order on WhatsApp".
   - `Pre-order`: price is required; the button is "Pre-order on WhatsApp".
   - `Sold`: price is required; the button is "Ask about restock".
5. Enter **Price (IDR)** as a whole number with no dots, commas, or currency prefix, for example `149000`.
6. **Scale (optional)**: leave empty or type a scale such as `1:64`. When set it shows as a stamp on the card and the spec row; nothing is forced when empty.
7. Under **Photos**, click **Add item** for each photo:
   - Upload the image, set the crop/hotspot, and write **Alt text** that describes the photo (required, used by screen readers and link previews).
   - Add one or more photos. At least one is required.
   - The **first photo** is the card cover and main gallery image. Photos 2 and onward appear as gallery thumbnails. Drag the photo items to reorder them; drag the first one to the top to change the cover.
8. Under **Description paragraphs**, click **Add item** once per paragraph. Keep each paragraph short.
9. Under **Specifications (optional)**, click **Add item** for each spec row and fill **Label** and **Value**, for example `Material` / `Resin`, `Compatibility` / `1:64 diecast`. Rows appear in order as a spec table on the product page and in JSON-LD `additionalProperty`. Leave empty for no table.
10. Turn on **Recommended** if the product should be prioritised in the "Recommended for you" strip on product pages.
11. **Custom WhatsApp message** is optional. If filled, it replaces the automatic order message for this product. Leave it empty for the default message.
12. Click **Publish**. After the rebuild, the product appears in the catalog grid, category filters, and its own `/products/<slug>` page.

#### Edit a product

1. Go to **Content → Products** and click the product.
2. Change any field. To replace a photo, open the photo item, remove the old image, upload the new one, and update **Alt text**.
3. Drag photos to reorder; the first photo is always the card cover.
4. Click **Publish**.

Notes:

- Changing **Slug** on an already-published product changes its URL; the old `/products/<old-slug>` address will return 404 after the next rebuild. Update any shared links.
- Marking an item **Sold** keeps its page live and changes the CTA to "Ask about restock".
- Switching a priced item back to **Coming soon** keeps the price hidden until the status is changed again.

#### Remove a product

1. Go to **Content → Products** and open the product.
2. Open the document menu (**...** at the top right) and choose **Delete**.
3. Confirm. If the document only had a draft, delete the published version too.
4. The removal webhook triggers a rebuild; after it finishes, the product disappears from the grid and its URL returns 404.

To hide a product without deleting it, set **Status** to `Sold` and publish instead.

#### Edit the hero, headline, ticker, or footer

Open **Content → Site settings** (there is only one document).

- **Scrolling ticker lines**: one line per item. Each becomes a phrase in the amber ticker strip at the top of every page. Add, remove, or drag to reorder. At least one is required.
- **Page copy**: an expandable object with editable text for the hero eyebrow (default `Part · Accessories · Decal · Figure`), hero primary and secondary button labels, the hero note, catalog eyebrow/heading/intro, and contact eyebrow/heading/paragraph/button. Empty fields fall back to `content/site.json` -> `copy`. The site no longer assumes every item is 1:64 in any built-in copy. Studio text, URL, and number fields use `sanity/components/ValueInput.tsx` so they always show the stored value, with the built-in default shown as placeholder when the field is empty; color fields use the same pattern in `ColorInput.tsx`.
- **Hero headline**: the large hero line. Keep it short (about 3 to 6 words) so the line breaks stay balanced.
- **Hero subheadline**: the supporting sentence under the headline.
- **Hero carousel slides**: click **Add item**, upload the image, write **Alt text**, and add a short **Caption** (shown in the bottom bar with the slide counter). Drag items to reorder. At least one slide is required. Slides autoplay every 6 seconds in order (first slide shows on load), pause while a carousel control has keyboard focus, and have a Pause/Play control in the bar under the hero; they stop completely under `prefers-reduced-motion`. The carousel is full-bleed edge to edge; use wide landscape images (2400x1350 or larger). Set the image hotspot on the subject (often slightly right of center) so the focal point stays visible when the image is cropped on phones and ultrawide monitors. Keep important details away from the outer 15% top and bottom.
- **Currency → Convert IDR prices to**: choose `US Dollar (USD)` to show an approximate USD price beside IDR on product pages (IDR converted at the build-time rate, then multiplied by 2), with the rate date below. Clear the field to show IDR only. The exchange rate is fetched at build time; if the fetch fails, only IDR is shown.
- **Footer line**: the short sentence next to the logo in the footer.
- Click **Publish** and wait for the rebuild.

Seasonal touches live outside Sanity: `components/BrandLogo.tsx` uses `public/brand/logo-christmas.webp`, and `components/Snowfall.tsx` adds a 30-flake layered CSS-only snow effect to the home page, product pages, 404, and error screens. Flakes mix small dots, 4-point ice crystals, and soft blurred near flakes across three depth layers with gentle sway; motion uses only `transform` and `opacity`, ignores pointer events, sits under the sticky header, and is hidden by `prefers-reduced-motion`.

#### Edit the color palette

Open **Content → Site settings → Color palette**. Three colors control the whole site. Each field has a native color picker beside a hex input; the input placeholder shows the default hex, and the current value is always shown in the input.

| Field | Default | Used for |
| --- | --- | --- |
| Primary (page background) | `#0B0C0E` | Page background, footer, browser theme color, button text on accent |
| Secondary (cards and panels) | `#121417` | Product cards, ticker, panels, footer tint |
| Accent (buttons, ticker, highlights) | `#FFB000` | Buttons, ticker, tags, highlights, focus ring, bottom rules |

Derived automatically from those three (no extra fields):

- Text is light `#F4F1EA` on dark primary colors, or dark `#0B0C0E` on light primary colors, whichever has higher contrast.
- Muted text blends text toward primary; raised surfaces blend secondary toward text; the accent hover shade blends accent toward white.

Notes: the interface is built for dark primary backgrounds, so keep Primary and Secondary dark and Accent bright for good contrast. Placeholder SVG artwork and product photos keep their own colors. Empty or invalid values fall back to the local defaults in `content/site.json`. Click **Publish**; the webhook rebuilds and the palette arrives as CSS variables on `<html>` (`--carbon`, `--carbon-2`, `--carbon-3`, `--bone`, `--steel`, `--signal`, `--signal-bright`).

#### Edit contact details, socials, and WhatsApp number

Open **Content → Site settings → Contact and socials**.

- **WhatsApp number**: digits with country code, for example `6285878698151` (a leading `0` is converted to `62`; `+`, spaces, and dashes are accepted). Every WhatsApp button on the site uses this number, including hero, product cards, product detail CTAs, the contact section, and the footer link.
- **Facebook URL**, **Instagram URL**, **TikTok URL**, **Shopee URL**: full `https://` links. The Contact section shows the handle parsed from the Instagram and TikTok URLs; the footer lists all four plus WhatsApp.
- Leave a field empty or invalid to fall back to the local value in `content/site.json`. Publish to trigger the rebuild.

Site settings fall back to `content/site.json` for any empty field. Brand name, navigation links, and tagline stay in `content/site.json`; edit them there and push to change them.

#### If a change does not appear on the live site

1. Check that the document was **Published**, not just saved as a draft.
2. Check the Sanity webhook (sanity.io/manage → project → API → Webhooks) points at the Vercel Deploy Hook, triggers on create/update/delete, and the filter includes `_type in ["product", "siteSettings", "article", "build"]`.
3. Check Vercel → Deployments for a new build; open its log if it failed.
4. If Sanity is unreachable at build time or returns zero products, the build logs a warning and falls back to the local `content/` files. Check the build log for `[content]` lines.

Data behaviour:

- Site settings: Sanity fields override the matching local `content/site.json` fields when non-empty. Socials, nav, and contact stay in `content/site.json`.
- Products: if Sanity is configured and returns at least one product, those are used. If Sanity is not configured, fails, or has zero products, the local 12 placeholder products are shown so the catalog is never blank while it is being stocked.

Schemas: `sanity/schemaTypes/{product,article,build,siteSettings}.ts`. Queries: `sanity/queries.ts`.

## Content pages and navigation

- `/how-to-order`: ordering steps, payment methods, shipping note, and FAQ (native `<details>`) from **Site settings → How to order & FAQ** (or `content/site.json` `help`), with `FAQPage` + `BreadcrumbList` JSON-LD. Linked from the nav and near the product WhatsApp buttons.
- `/built` is **disabled for now** (route removed, link removed from the nav, not in the sitemap). The Sanity **Builds** schema and `getBuilds()` helper remain so the gallery can be re-enabled later; the page code is in git history.
- `/parts`, `/accessories`, `/decals`, `/figures`: static category landing pages with their own metadata, intro, `CollectionPage`/`ItemList`/`BreadcrumbList` JSON-LD, and product grid. Product breadcrumbs and the footer link here.
- `/guides` and `/guides/<slug>`: guides from Sanity **Guides** documents (or local `content/articles/*.json` fallback), rendered from Portable Text with `Article`/`BreadcrumbList` JSON-LD.
- Product pages can show optional **Shopee URL**, **Tokopedia URL**, and **TikTok Shop URL** buttons ("Also on") when set in Studio. The **Share** button uses the Web Share API on supported devices and falls back to copying the link.
- **Seasonal** toggles in **Site settings → Seasonal** (`snow`, `christmasLogo`) switch the snowfall overlay and Christmas logo on or off without a code change. Defaults live in `content/site.json`.
- Navigation labels/links live in `content/site.json` `nav` (not in Sanity).
- Sitemap (`/sitemap.xml`) includes the home page, four category landings, products with images, guides index and guide pages, and `/how-to-order`.

## Draft preview (Sanity Presentation)

1. Add `SANITY_API_READ_TOKEN` (Sanity project → API → Tokens, Viewer or read access) to `.env.local` and Vercel production env.
2. Optional: set `NEXT_PUBLIC_SITE_URL` (used as the Presentation tool preview origin; falls back to `https://snithwork64.vercel.app`).
3. Open `/studio` → **Presentation** tool. It calls `/api/draft-mode/enable` (implemented with `defineEnableDraftMode` from `next-sanity/draft-mode`) to enable Next Draft Mode, then loads the preview with `perspective: 'drafts'` so unpublished product/site/guide/build edits appear.
4. While Draft Mode is on, a "Draft preview" banner shows at the top with an **Exit preview** button (server action disables draft mode).
5. `/api/draft-mode/enable` returns 503 with a short message when `SANITY_API_READ_TOKEN` is missing; published content is unaffected.

## Server-side catalog (large catalogs)

By default the home catalog ships all products to the client and filters/sorts/paginates in the browser (fast for hundreds of products). For very large catalogs set `NEXT_PUBLIC_CATALOG_SERVER_SEARCH=true` in `.env`/Vercel and redeploy:

- The home page pre-renders only the initial page + counters and `ProductGrid` fetches `/api/catalog?<filters>` on query changes (250ms debounce for typing, previous results stay visible with `aria-busy`, View Transitions/stagger still apply).
- `/api/catalog` reuses `parseCatalogQuery` and `catalogPayload` from `lib/catalog.ts` on the server and responds with `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.
- Product detail pages are still statically generated per product.

## WhatsApp

All order and question CTAs open `https://wa.me/6285878698151` with a pre-filled message built in `lib/whatsapp.ts`. Product messages include the name, IDR price when present, and the product URL. `coming_soon` asks to be notified, `sold` asks about restock, and `waMessage` overrides any of them.

## Deploy on Vercel

1. Push this folder to `https://github.com/Rangga056/snithwork64`.
2. Import the repo in Vercel. Framework preset: Next.js. Build command `npm run build`.
3. Environment variables (optional until Sanity is connected): `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SITE_URL=https://snithwork64.vercel.app`.
4. Deploy. Output routes: `/`, `/products/<slug>` (static), `/studio` (Sanity Studio), `/404`.

## SEO and Google Search Console

- Verification: `public/google3d3188c983275d26.html` is served at `/google3d3188c983275d26.html`, and the meta tag `google-site-verification` is set in `app/layout.tsx` (`fT-00BBi_MPf6xCfLtVDbET3LNw_5ZH393qYrwwprDE`). Google Search Console can verify either the HTML file or the meta tag.
- Metadata: home and product pages set their own title, description, canonical URL, Open Graph, and Twitter tags. The default share image is `public/brand/og-card.png` (1200x630); product pages use the first Sanity photo when available. Set `NEXT_PUBLIC_SITE_URL=https://snithwork64.vercel.app` so canonicals and schema URLs are absolute.
- Structured data: home emits `Organization` and `WebSite` JSON-LD (socials from Sanity, WhatsApp contact point). Product pages emit `Product` JSON-LD (name, images, description, brand, SKU, and `Offer` in IDR with availability when a price exists; offers are omitted while a price is unlisted) plus `BreadcrumbList`.
- Titles and brand: default title `Snithwork64 | Diecast Parts, Accessories, Decals & Figures` (editable in Site settings → SEO), template `%s | Snithwork64`, product titles `<Product> | <Category> | Snithwork64` unless a product SEO title overrides it; `applicationName`, `og:site_name`, Organization/WebSite schema name use `Snithwork64` with `alternateName: snithwork64`.
- Icons and manifest: static files in `public/` (`favicon.ico` with 16/32/48/64/128/256 sizes, `favicon-48x48.png`, `favicon-96x96.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` 180px) are linked explicitly in `app/layout.tsx`; `app/manifest.ts` serves `/manifest.webmanifest`. They replace the old `app/icon.png` and `app/apple-icon.png` so Google gets predictable static URLs.
- Structured data uses the 512px icon as the Organization logo and the 1200x630 `og-card.png` for social images.
- Editable SEO: **Site settings → SEO** holds the home SEO title, description, and keyword array. Product documents have optional **SEO title**, **SEO description**, and **Keywords**; when empty, the product title is `<Product> | <Category> | Snithwork64` and the description uses the first paragraph. Studio inputs for these fields use `ValueInput`.
- Keyword emphasis: home metadata, Open Graph, Twitter cards, Organization/WebSite/WebPage JSON-LD, the home ItemList, and Product JSON-LD all include the Snithwork64 brand and product/category keywords. `robots` enables `max-image-preview: large` for Google.
- Dynamic sitemap: `app/sitemap.xml/route.ts` (`force-dynamic`, CDN cache 5 minutes) reads Sanity on each request, so new or renamed products appear without waiting for a rebuild. It outputs product `lastmod` from `updatedAt ?? createdAt` and image sitemap entries (`image:loc`, `image:title`, `image:caption`) for up to 5 photos per product. `app/robots.ts` serves `/robots.txt` allowing everything except `/studio` and pointing at the sitemap.
- After deploying, open Google Search Console, submit `https://snithwork64.vercel.app/sitemap.xml`, and use URL Inspection -> Request indexing for the home page and key products. Favicon and site-name changes can take days to appear in results; rank position is not guaranteed by on-page changes.

## Placeholder assets

`node scripts/generate-placeholders.mjs` regenerates the 3 hero slide SVGs and 8 product placeholder SVGs. All are clearly labeled as placeholders and can be deleted once real photos exist. Brand assets are in `public/brand/`: `backdrop.png` (owner-supplied), `logo.webp` (original logo), and `logo-christmas.webp` (current active logo with Santa hat, cropped from the owner-supplied 928x1112 asset). `components/BrandLogo.tsx` points at the Christmas logo; change its `src` back to `/brand/logo.webp` and adjust the crop wrapper to revert after the holidays. Static icons in `public/` (`favicon.ico`, `favicon-48x48.png`, `favicon-96x96.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) are generated from the Christmas logo composed on the carbon background; replace those files to change the icon.

## Structure

```
app/                 routes, layout, global styles, studio route
components/          page sections and UI
content/             editable JSON content (fallback + defaults)
hooks/               reduced-motion hook
lib/                 content adapter, currency, recommendations, WhatsApp, validation
sanity/              schema types, queries, client
public/              brand, hero and product placeholder assets
scripts/             placeholder generator
tests/               node:test logic checks
```

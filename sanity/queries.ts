export const PRODUCTS_QUERY = `*[_type == "product" && defined(slug.current)] | order(name asc) {
  _id,
  name,
  "createdAt": _createdAt,
  "updatedAt": _updatedAt,
  "slug": slug.current,
  priceIdr,
  category,
  scale,
  status,
  "images": images[]{
    "src": image.asset->url,
    alt,
    "width": image.asset->metadata.dimensions.width,
    "height": image.asset->metadata.dimensions.height
  },
  description,
  specs[]{label,value},
  recommended,
  waMessage,
  seoTitle,
  seoDescription,
  keywords
}`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  marqueeTexts,
  heroHeadline,
  heroSubheadline,
  "heroSlides": heroSlides[]{
    "src": image.asset->url,
    alt,
    caption,
    "hotspot": image.hotspot{ x, y }
  },
  "currencySecondary": currency.secondary,
  "contact": contact{ whatsappNumber, facebook, instagram, tiktok, shopee },
  "theme": theme{ primary, secondary, accent },
  "seo": seo{ title, description, keywords },
  "copy": copy{
    heroEyebrow,
    heroPrimaryCta,
    heroSecondaryCta,
    heroNote,
    catalogEyebrow,
    catalogTitle,
    catalogIntro,
    contactEyebrow,
    contactTitle,
    contactBody,
    contactCta
  },
  footerText
}`;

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
  keywords,
  shopeeUrl,
  tokopediaUrl,
  tiktokShopUrl
}`;

export const ARTICLES_QUERY = `*[_type == "article" && defined(slug.current)] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  publishedAt,
  "updatedAt": _updatedAt,
  body,
  seoTitle,
  seoDescription,
  keywords,
  "coverSrc": cover.asset->url,
  "coverAlt": coalesce(coverAlt, title),
  "coverWidth": cover.asset->metadata.dimensions.width,
  "coverHeight": cover.asset->metadata.dimensions.height
}`;

export const BUILDS_QUERY = `*[_type == "build"] | order(publishedAt desc) {
  _id,
  title,
  builderName,
  instagramUrl,
  caption,
  publishedAt,
  "images": images[]{
    "src": image.asset->url,
    alt,
    "width": image.asset->metadata.dimensions.width,
    "height": image.asset->metadata.dimensions.height
  }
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
  "seasonal": seasonal{ snow, christmasLogo },
  "help": help{
    intro,
    "steps": steps[]{ title, body },
    "paymentMethods": paymentMethods[]{ label, note },
    shippingNote,
    "faq": faq[]{ question, answer }
  },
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

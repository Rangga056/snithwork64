// Seeds the 12 placeholder products and the siteSettings document into Sanity
// so the owner can edit them in /studio. Requires SANITY_API_WRITE_TOKEN
// (Sanity project -> API -> Tokens, Editor role) in .env.local.
//
//   npm run seed:sanity              # refuses to overwrite existing documents
//   npm run seed:sanity -- --force   # overwrite existing documents
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@sanity/client';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(path.join(root, '.env'));
loadEnvFile(path.join(root, '.env.local'));

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token =
  process.env.SANITY_API_WRITE_TOKEN ||
  process.env.SANITY_WRITE_TOKEN ||
  process.env.SANITY_API_TOKEN;
const force = process.argv.includes('--force');

if (!projectId) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env or .env.local.');
  process.exit(1);
}

if (!token) {
  console.error(
    [
      'Missing write token.',
      'Create one at https://www.sanity.io/manage -> your project -> API -> Tokens',
      'with Editor permissions, then add this line to .env.local:',
      '  SANITY_API_WRITE_TOKEN=<your token>',
      'Then run: npm run seed:sanity',
    ].join('\n'),
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2025-01-01',
  token,
  useCdn: false,
});

const readJson = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));

// Rasterize the SVG placeholders so Sanity's image pipeline accepts them.
async function uploadSvg(svgPath, filename, width) {
  const absPath = path.join(root, 'public', svgPath.replace(/^\/+/, ''));
  const png = await sharp(absPath)
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const asset = await client.assets.upload('image', png, {
    filename,
    contentType: 'image/png',
  });
  return asset._id;
}

function imageRef(assetId) {
  return { _type: 'image', asset: { _type: 'reference', _ref: assetId } };
}

async function seedArticles() {
  const dir = path.join(root, 'content', 'articles');
  const articles = readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((file) => readJson(path.join('content', 'articles', file)));

  const docs = articles.map((article) => ({
    _id: `article-${article.slug}`,
    _type: 'article',
    title: article.title,
    slug: { _type: 'slug', current: article.slug },
    excerpt: article.excerpt,
    ...(article.category ? { category: article.category } : {}),
    publishedAt: article.publishedAt,
    body: article.body,
    ...(article.seoTitle ? { seoTitle: article.seoTitle } : {}),
    ...(article.seoDescription ? { seoDescription: article.seoDescription } : {}),
    ...(article.keywords ? { keywords: article.keywords } : {}),
  }));

  const tx = client.transaction();
  for (const doc of docs) tx.createIfNotExists(doc);
  const result = await tx.commit();
  console.log(
    `Seeded ${docs.length} starter guide(s) with createIfNotExists (existing articles untouched). Transaction: ${result.transactionId}`,
  );
}

async function main() {
  if (process.argv.includes('--articles')) {
    await seedArticles();
    return;
  }

  const existing = await client.fetch(
    '{"products": count(*[_type == "product"]), "settings": count(*[_type == "siteSettings"])}',
  );

  if ((existing.products > 0 || existing.settings > 0) && !force) {
    console.log(
      `Sanity already has ${existing.products} product(s) and ${existing.settings} siteSettings document(s). Nothing changed. Re-run with --force to overwrite the placeholders.`,
    );
    return;
  }

  const site = readJson('content/site.json');
  const productsDir = path.join(root, 'content', 'products');
  const products = readdirSync(productsDir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => ({ file: name, data: readJson(path.join('content', 'products', name)) }));

  console.log('Uploading hero placeholder images...');
  const heroAssets = [];
  for (let i = 1; i <= site.heroSlides.length; i += 1) {
    const slide = site.heroSlides[i - 1];
    heroAssets.push({
      assetId: await uploadSvg(slide.src, `hero-placeholder-${i}.png`, 1600),
      slide,
    });
  }

  console.log('Uploading product placeholder images...');
  const categories = ['part', 'accessories', 'decal', 'figure'];
  const productAssets = {};
  for (const category of categories) {
    productAssets[category] = [
      await uploadSvg(
        `/products/placeholders/${category}-1.svg`,
        `${category}-placeholder-1.png`,
        1200,
      ),
      await uploadSvg(
        `/products/placeholders/${category}-2.svg`,
        `${category}-placeholder-2.png`,
        1200,
      ),
    ];
  }

  const siteSettings = {
    _id: 'siteSettings',
    _type: 'siteSettings',
    marqueeTexts: site.marqueeTexts,
    heroHeadline: site.heroHeadline,
    heroSubheadline: site.heroSubheadline,
    heroSlides: heroAssets.map(({ assetId, slide }, index) => ({
      _key: `seed-hero-${index + 1}`,
      _type: 'object',
      image: {
        ...imageRef(assetId),
        hotspot: { _type: 'object', x: 0.62, y: 0.5 },
      },
      alt: slide.alt,
      caption: slide.caption,
    })),
    currency: { secondary: 'USD' },
    copy: site.copy,
    contact: {
      whatsappNumber: site.contact.whatsappNumber,
      facebook: site.contact.facebook,
      instagram: site.contact.instagram,
      tiktok: site.contact.tiktok,
      shopee: site.contact.shopee,
    },
    theme: {
      primary: site.theme.primary,
      secondary: site.theme.secondary,
      accent: site.theme.accent,
    },
    footerText: site.footerText,
  };

  const productDocs = products.map(({ data }) => ({
    _id: `product-${data.slug}`,
    _type: 'product',
    name: data.name,
    slug: { _type: 'slug', current: data.slug },
    category: data.category,
    ...(data.scale ? { scale: data.scale } : {}),
    status: data.status,
    ...(data.priceIdr != null ? { priceIdr: data.priceIdr } : {}),
    images: productAssets[data.category].map((assetId, index) => ({
      _key: `seed-${data.slug}-${index + 1}`,
      _type: 'object',
      image: imageRef(assetId),
      alt: `${data.name} photo placeholder ${index + 1}`,
    })),
    description: data.description,
    recommended: Boolean(data.recommended),
    ...(data.waMessage ? { waMessage: data.waMessage } : {}),
  }));

  const tx = client.transaction();
  tx.createOrReplace(siteSettings);
  for (const doc of productDocs) tx.createOrReplace(doc);
  const result = await tx.commit();

  console.log(
    `Seeded ${productDocs.length} placeholder products and 1 siteSettings document into project (${projectId.slice(0, 4)}...) dataset ${dataset}.`,
  );
  console.log(`Transaction: ${result.transactionId}`);
  console.log(
    'Open /studio on your site to edit them. If you deployed before seeding, the publish/deploy hook or a redeploy picks them up.',
  );
}

main().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});

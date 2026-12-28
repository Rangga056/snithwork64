import { defineArrayMember, defineField, defineType } from 'sanity';
import { ProductOpenInPresentationInput } from '../components/OpenInPresentationInput';
import { ProductSlugInput } from '../components/PreviewSlugInput';
import { ValueInput, NumberValueInput } from '../components/ValueInput';

const PRICED_STATUSES = ['ready', 'preorder', 'sold'];

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'openInPresentation',
      title: 'Preview',
      type: 'string',
      readOnly: true,
      components: { input: ProductOpenInPresentationInput },
    }),
    defineField({
      name: 'name',
      components: { input: ValueInput },
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      components: { input: ProductSlugInput },
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) =>
        Rule.required().custom(async (value, context) => {
          const slug = typeof value?.current === 'string' ? value.current.trim() : '';
          if (!slug) return true;
          const id = String(context.document?._id ?? '').replace(/^drafts\./, '');
          try {
            const client = context.getClient({ apiVersion: '2025-01-01' });
            const count = await client.fetch<number>(
              `count(*[_type == "product" && slug.current == $slug && !(_id in [$id, "drafts." + $id])])`,
              { slug, id },
            );
            return count === 0 ? true : 'This slug is already used by another product. Click Generate to make a new one.';
          } catch {
            return true;
          }
        }),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          { title: 'Part', value: 'part' },
          { title: 'Accessories', value: 'accessories' },
          { title: 'Decal', value: 'decal' },
          { title: 'Figure', value: 'figure' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'priceIdr',
      title: 'Price (IDR)',
      type: 'number',
      components: { input: NumberValueInput },
      description:
        'Whole rupiah, no decimals or separators. Example: 250000. Optional only while status is Coming soon.',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const status = context.document?.status;
          const required = typeof status === 'string' && PRICED_STATUSES.includes(status);
          if (value === undefined || value === null) {
            return required ? 'Price in IDR is required when status is Ready, Pre-order, or Sold.' : true;
          }
          if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
            return 'Price must be a positive whole number of rupiah.';
          }
          return true;
        }),
    }),
    defineField({
      name: 'scale',
      components: { input: ValueInput },
      title: 'Scale (optional)',
      type: 'string',
      description: 'Shown as a stamp when set, for example 1:64. Leave empty when the item has no scale.',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      initialValue: 'coming_soon',
      options: {
        layout: 'radio',
        list: [
          { title: 'Coming soon', value: 'coming_soon' },
          { title: 'Ready', value: 'ready' },
          { title: 'Pre-order', value: 'preorder' },
          { title: 'Sold', value: 'sold' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: 'First photo is used on product cards. Add two or more for the gallery.',
      options: { layout: 'grid' },
      of: [
        defineArrayMember({
          title: 'Photo',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'alt',
              components: { input: ValueInput },
              title: 'Alt text',
              type: 'string',
              description: 'Describes the photo for screen readers and when the image fails to load.',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'alt', media: 'image' },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: 'description',
      title: 'Description paragraphs',
      type: 'array',
      of: [defineArrayMember({ type: 'string', title: 'Paragraph', components: { input: ValueInput } })],
    }),
    defineField({
      name: 'specs',
      title: 'Specifications (optional)',
      type: 'array',
      description:
        'Key–value rows shown as a spec table on the product page and sent to Google as structured data. Examples: Material — Resin; Compatibility — 1:64 diecast; Contents — 2 sheets. Leave empty for no spec table.',
      of: [
        defineArrayMember({
          title: 'Specification',
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              components: { input: ValueInput },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'value',
              title: 'Value',
              type: 'string',
              components: { input: ValueInput },
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'value' },
          },
        }),
      ],
    }),
    defineField({
      name: 'recommended',
      title: 'Recommended',
      type: 'boolean',
      initialValue: false,
      description: 'Shown in the Recommended for you strip on product pages.',
    }),
    defineField({
      name: 'waMessage',
      components: { input: ValueInput },
      title: 'Custom WhatsApp message',
      type: 'text',
      rows: 3,
      description: 'Overrides the automatic order message for this product. Leave empty to use the default.',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO title',
      type: 'string',
      components: { input: ValueInput },
      description:
        'Optional. Shown in Google results and the browser tab. Leave empty to use "<Product name> | <Category> | Snithwork64".',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO description',
      type: 'text',
      rows: 3,
      components: { input: ValueInput },
      description:
        'Optional. One or two sentences for Google results, around 140-160 characters. Leave empty to use the first description paragraph.',
    }),
    defineField({
      name: 'keywords',
      title: 'Keywords',
      type: 'array',
      of: [defineArrayMember({ type: 'string', title: 'Keyword', components: { input: ValueInput } })],
      description:
        'Optional search terms for this product, for example product name, category, diecast decal, 1:64 decal. Leave empty for automatic keywords.',
    }),
    defineField({
      name: 'shopeeUrl',
      title: 'Shopee URL (optional)',
      type: 'url',
      components: { input: ValueInput },
      description: 'Link to this product on Shopee. Leave empty to hide the Shopee button.',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'tokopediaUrl',
      title: 'Tokopedia URL (optional)',
      type: 'url',
      components: { input: ValueInput },
      description: 'Link to this product on Tokopedia. Leave empty to hide the Tokopedia button.',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'tiktokShopUrl',
      title: 'TikTok Shop URL (optional)',
      type: 'url',
      components: { input: ValueInput },
      description: 'Link to this product on TikTok Shop. Leave empty to hide the TikTok Shop button.',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'status' },
  },
});

import { defineField, defineType } from 'sanity';
import { ArticleOpenInPresentationInput } from '../components/OpenInPresentationInput';
import { ArticleSlugInput } from '../components/PreviewSlugInput';
import { ValueInput } from '../components/ValueInput';

export const article = defineType({
  name: 'article',
  title: 'Guide',
  type: 'document',
  fields: [
    defineField({
      name: 'openInPresentation',
      title: 'Preview',
      type: 'string',
      readOnly: true,
      components: { input: ArticleOpenInPresentationInput },
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      components: { input: ValueInput },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      components: { input: ArticleSlugInput },
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) =>
        Rule.required().custom(async (value, context) => {
          const slug = typeof value?.current === 'string' ? value.current.trim() : '';
          if (!slug) return true;
          const id = String(context.document?._id ?? '').replace(/^drafts\./, '');
          try {
            const client = context.getClient({ apiVersion: '2025-01-01' });
            const count = await client.fetch<number>(
              `count(*[_type == "article" && slug.current == $slug && !(_id in [$id, "drafts." + $id])])`,
              { slug, id },
            );
            return count === 0 ? true : 'This slug is already used by another guide. Click Generate to make a new one.';
          } catch {
            return true;
          }
        }),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      components: { input: ValueInput },
      description: 'One or two sentences shown on the guides index and used as fallback description.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Related category (optional)',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          { title: 'None', value: '' },
          { title: 'Part', value: 'part' },
          { title: 'Accessories', value: 'accessories' },
          { title: 'Decal', value: 'decal' },
          { title: 'Figure', value: 'figure' },
        ],
      },
      description: 'Used to link the guide to a category landing page.',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'cover',
      title: 'Cover image (optional)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'coverAlt',
      title: 'Cover alt text',
      type: 'string',
      components: { input: ValueInput },
      description: 'Required when a cover image is set. Falls back to the title when empty.',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Paragraph', value: 'normal' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
            { title: 'Quote', value: 'blockquote' },
          ],
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
            ],
            annotations: [
              {
                title: 'Link',
                name: 'link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (Rule) => Rule.required().uri({ scheme: ['http', 'https', 'mailto', 'tel'] }),
                  }),
                ],
              },
            ],
          },
        },
      ],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO title',
      type: 'string',
      components: { input: ValueInput },
      description: 'Optional. Leave empty to use the guide title.',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO description',
      type: 'text',
      rows: 3,
      components: { input: ValueInput },
      description: 'Optional. Leave empty to use the excerpt.',
    }),
    defineField({
      name: 'keywords',
      title: 'Keywords',
      type: 'array',
      of: [{ type: 'string', components: { input: ValueInput } }],
      description: 'Optional search terms for this guide.',
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'category', media: 'cover' },
  },
});

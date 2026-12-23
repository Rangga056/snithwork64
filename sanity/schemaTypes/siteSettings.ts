import { defineArrayMember, defineField, defineType } from 'sanity';
import { ColorInput } from '../components/ColorInput';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'marqueeTexts',
      title: 'Scrolling ticker lines',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: 'heroHeadline',
      title: 'Hero headline',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroSubheadline',
      title: 'Hero subheadline',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'heroSlides',
      title: 'Hero carousel slides',
      description:
        'Drag to reorder. Slides autoplay every 6 seconds in order; the first slide shows on load. Use wide landscape photos (for example 2400x1350) and set the hotspot on the subject.',
      type: 'array',
      of: [
        defineArrayMember({
          title: 'Slide',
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
              title: 'Alt text',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
              description: 'Optional line shown under the slide.',
            }),
          ],
          preview: {
            select: { title: 'caption', media: 'image' },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: 'currency',
      title: 'Currency',
      type: 'object',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'secondary',
          title: 'Convert IDR prices to',
          type: 'string',
          options: {
            layout: 'radio',
            list: [{ title: 'US Dollar (USD)', value: 'USD' }],
          },
          description: 'Leave empty to show IDR only. Rate is fetched at build time.',
        }),
      ],
    }),
    defineField({
      name: 'contact',
      title: 'Contact and socials',
      type: 'object',
      description:
        'Leave a field empty to fall back to the local default. WhatsApp buttons and the WhatsApp contact link across the site use this number.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'whatsappNumber',
          title: 'WhatsApp number',
          type: 'string',
          initialValue: '6285878698151',
          description:
            'Digits with country code, no plus or spaces, for example 6285878698151. A leading 0 is converted to 62.',
          validation: (Rule) =>
            Rule.regex(/^\+?[0-9][0-9\s-]{7,19}$/, { name: 'phone number' }).error(
              'Use digits with country code, for example 6285878698151',
            ),
        }),
        defineField({
          name: 'facebook',
          title: 'Facebook URL',
          type: 'url',
          initialValue: 'https://www.facebook.com/share/1FERfSNG6b/?mibextid=wwXIfr',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'instagram',
          title: 'Instagram URL',
          type: 'url',
          initialValue: 'https://www.instagram.com/snithwork/',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'tiktok',
          title: 'TikTok URL',
          type: 'url',
          initialValue: 'https://www.tiktok.com/@voghx1',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'shopee',
          title: 'Shopee URL',
          type: 'url',
          initialValue: 'https://id.shp.ee/S8F1N3FS',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
      ],
    }),
    defineField({
      name: 'theme',
      title: 'Color palette',
      type: 'object',
      description:
        'Three colors drive the whole interface. Use the color picker or type a 6-digit hex value. Text, muted text, raised surfaces, and the accent hover shade are derived automatically. Built for dark primary backgrounds; placeholder artwork and product photos keep their own colors.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'primary',
          title: 'Primary (page background)',
          type: 'string',
          initialValue: '#0B0C0E',
          description: 'Page and footer background. Light or dark text is chosen automatically for contrast.',
          components: { input: ColorInput },
          validation: (Rule) =>
            Rule.regex(/^#[0-9a-fA-F]{6}$/, { name: 'hex color' }).error(
              'Use a 6-digit hex color such as #0B0C0E',
            ),
        }),
        defineField({
          name: 'secondary',
          title: 'Secondary (cards and panels)',
          type: 'string',
          initialValue: '#121417',
          description: 'Cards, ticker, panels, and footer tint. Raised surfaces and muted text are derived automatically.',
          components: { input: ColorInput },
          validation: (Rule) =>
            Rule.regex(/^#[0-9a-fA-F]{6}$/, { name: 'hex color' }).error(
              'Use a 6-digit hex color such as #121417',
            ),
        }),
        defineField({
          name: 'accent',
          title: 'Accent (buttons, ticker, highlights)',
          type: 'string',
          initialValue: '#FFB000',
          description: 'Hover shade is derived automatically. Keep it bright against the primary background.',
          components: { input: ColorInput },
          validation: (Rule) =>
            Rule.regex(/^#[0-9a-fA-F]{6}$/, { name: 'hex color' }).error(
              'Use a 6-digit hex color such as #FFB000',
            ),
        }),
      ],
    }),
    defineField({
      name: 'footerText',
      title: 'Footer line',
      type: 'string',
    }),
  ],
  preview: {
    select: { title: 'heroHeadline' },
  },
});

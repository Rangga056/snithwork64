import { defineArrayMember, defineField, defineType } from 'sanity';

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
      name: 'footerText',
      title: 'Footer line',
      type: 'string',
    }),
  ],
  preview: {
    select: { title: 'heroHeadline' },
  },
});

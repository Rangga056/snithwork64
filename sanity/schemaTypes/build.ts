import { defineArrayMember, defineField, defineType } from 'sanity';
import { ValueInput } from '../components/ValueInput';

export const build = defineType({
  name: 'build',
  title: 'Build',
  type: 'document',
  description: 'Customer or own builds shown on the Built with Snithwork64 page.',
  fields: [
    defineField({
      name: 'title',
      title: 'Build title',
      type: 'string',
      components: { input: ValueInput },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'builderName',
      title: 'Builder name',
      type: 'string',
      components: { input: ValueInput },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Builder Instagram URL (optional)',
      type: 'url',
      components: { input: ValueInput },
      description: 'Link to the builder profile or post, for example https://www.instagram.com/username/',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'text',
      rows: 3,
      components: { input: ValueInput },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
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
              title: 'Alt text',
              type: 'string',
              components: { input: ValueInput },
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: { select: { title: 'alt', media: 'image' } },
        }),
      ],
      validation: (Rule) => Rule.min(1).required(),
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'builderName', media: 'images.0.image' },
  },
});

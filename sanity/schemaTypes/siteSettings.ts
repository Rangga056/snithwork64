import { defineArrayMember, defineField, defineType } from 'sanity';
import { ValueInput } from '../components/ValueInput';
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
      initialValue: ['Small Details Matter', 'Parts', 'Accessories', 'Decals', 'Figures', 'Snithwork64'],
      of: [defineArrayMember({ type: 'string', title: 'Ticker line', components: { input: ValueInput } })],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: 'heroHeadline',
      components: { input: ValueInput },
      title: 'Hero headline',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroSubheadline',
      components: { input: ValueInput },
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
              components: { input: ValueInput },
              title: 'Alt text',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'caption',
              components: { input: ValueInput },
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
          initialValue: 'USD',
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
          components: { input: ValueInput },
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
          components: { input: ValueInput },
          title: 'Facebook URL',
          type: 'url',
          initialValue: 'https://www.facebook.com/share/1FERfSNG6b/?mibextid=wwXIfr',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'instagram',
          components: { input: ValueInput },
          title: 'Instagram URL',
          type: 'url',
          initialValue: 'https://www.instagram.com/snithwork/',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'tiktok',
          components: { input: ValueInput },
          title: 'TikTok URL',
          type: 'url',
          initialValue: 'https://www.tiktok.com/@voghx1',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
        defineField({
          name: 'shopee',
          components: { input: ValueInput },
          title: 'Shopee URL',
          type: 'url',
          initialValue: 'https://id.shp.ee/S8F1N3FS',
          validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'object',
      description:
        'Search and social sharing metadata. Keep the title around 50-60 characters and the description around 140-160 characters. Keywords are used on the home page and as fallback keywords on product pages.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'title',
          title: 'SEO title',
          type: 'string',
          components: { input: ValueInput },
          initialValue: 'Snithwork64 | Diecast Parts, Accessories, Decals & Figures',
        }),
        defineField({
          name: 'description',
          title: 'SEO description',
          type: 'text',
          rows: 3,
          components: { input: ValueInput },
          initialValue:
            'Snithwork64: diecast parts, accessories, decals, and figures. Browse product photos, specs, and order directly on WhatsApp.',
        }),
        defineField({
          name: 'keywords',
          title: 'Keywords',
          type: 'array',
          initialValue: [
            'Snithwork64',
            'Snithwork 64',
            'diecast parts',
            'diecast accessories',
            'diecast decals',
            'waterslide decals',
            'diecast figures',
            '1:64 parts',
            '1:64 decals',
          ],
          of: [
            defineArrayMember({ type: 'string', title: 'Keyword', components: { input: ValueInput } }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'copy',
      title: 'Page copy',
      type: 'object',
      description:
        'Editable section headings, eyebrows, buttons, and notes for the home page. Leave a field empty to use the built-in default.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'heroEyebrow',
          components: { input: ValueInput },
          title: 'Hero eyebrow',
          type: 'string',
          initialValue: 'Part · Accessories · Decal · Figure',
          description: 'Small line above the hero headline.',
        }),
        defineField({
          name: 'heroPrimaryCta',
          components: { input: ValueInput },
          title: 'Hero primary button',
          type: 'string',
          initialValue: 'Browse products',
        }),
        defineField({
          name: 'heroSecondaryCta',
          components: { input: ValueInput },
          title: 'Hero secondary button',
          type: 'string',
          initialValue: 'Chat on WhatsApp',
        }),
        defineField({
          name: 'heroNote',
          components: { input: ValueInput },
          title: 'Hero note',
          type: 'string',
          initialValue: 'Orders and product questions are handled through WhatsApp.',
        }),
        defineField({
          name: 'catalogEyebrow',
          components: { input: ValueInput },
          title: 'Catalog eyebrow',
          type: 'string',
          initialValue: 'Catalog',
        }),
        defineField({
          name: 'catalogTitle',
          components: { input: ValueInput },
          title: 'Catalog heading',
          type: 'string',
          initialValue: 'Parts, accessories, decals, and figures.',
        }),
        defineField({
          name: 'catalogIntro',
          components: { input: ValueInput },
          title: 'Catalog intro line',
          type: 'text',
          rows: 2,
          initialValue:
            'Browse by category. Open any product for photos, specs, and a WhatsApp order line.',
        }),
        defineField({
          name: 'contactEyebrow',
          components: { input: ValueInput },
          title: 'Contact eyebrow',
          type: 'string',
          initialValue: 'Contact',
        }),
        defineField({
          name: 'contactTitle',
          components: { input: ValueInput },
          title: 'Contact heading',
          type: 'string',
          initialValue: 'Ask about any part, decal, or figure.',
        }),
        defineField({
          name: 'contactBody',
          components: { input: ValueInput },
          title: 'Contact paragraph',
          type: 'text',
          rows: 3,
          initialValue:
            'Send us the product name or what you are looking for. We reply on WhatsApp with availability and pricing, and you can also find us on our other channels.',
        }),
        defineField({
          name: 'contactCta',
          components: { input: ValueInput },
          title: 'Contact button',
          type: 'string',
          initialValue: 'Chat on WhatsApp',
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
      name: 'seasonal',
      title: 'Seasonal',
      type: 'object',
      description: 'Turn seasonal decorations on or off without a code change.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'snow',
          title: 'Snowfall overlay',
          type: 'boolean',
          initialValue: true,
          description: 'Shows the animated snow layer across the site.',
        }),
        defineField({
          name: 'christmasLogo',
          title: 'Christmas logo',
          type: 'boolean',
          initialValue: true,
          description: 'Uses the Christmas logo in the header and footer instead of the standard logo.',
        }),
      ],
    }),
    defineField({
      name: 'help',
      title: 'How to order & FAQ',
      type: 'object',
      description: 'Content shown on /how-to-order, including the FAQ rich result.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'intro',
          components: { input: ValueInput },
          title: 'Intro paragraph',
          type: 'text',
          rows: 3,
          initialValue:
            'Orders are handled directly on WhatsApp so we can confirm stock, pricing, and shipping before anything is paid. Domestic orders are billed in IDR; international orders are billed in USD.',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'steps',
          title: 'Ordering steps',
          type: 'array',
          initialValue: [
            { title: 'Pick a product', body: 'Open the catalog and choose the part, accessory, decal, or figure you want. Each product page lists photos, status, prices in IDR with an approximate USD reference, and specifications.' },
            { title: 'Message us on WhatsApp', body: 'Press the WhatsApp button on the product page. The message is pre-filled with the product name, price, and link so we know exactly what you are asking about.' },
            { title: 'Confirm currency, availability, and shipping', body: 'We reply with stock status, the payment currency (IDR for domestic orders, USD for international orders), shipping cost to your destination, and the final total. Custom or pre-order items get an estimated ready date.' },
            { title: 'Pay and receive', body: 'After you confirm, we send payment details that match your order and destination. Orders ship once payment is received, with a tracking number shared on WhatsApp.' },
          ],
          of: [
            defineArrayMember({
              type: 'object',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string', components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
                defineField({ name: 'body', title: 'Body', type: 'text', rows: 3, components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
              ],
              preview: { select: { title: 'title' } },
            }),
          ],
          validation: (Rule) => Rule.min(1).required(),
        }),
        defineField({
          name: 'paymentMethods',
          title: 'Payment methods',
          type: 'array',
          initialValue: [
            { label: 'Domestic orders (IDR)', note: 'Orders shipped within Indonesia are billed and paid in IDR. Bank transfer and e-wallet details are shared when the order is confirmed.' },
            { label: 'International orders (USD)', note: 'Orders shipped outside Indonesia are billed and paid in USD. The available payment method is confirmed on WhatsApp based on your country.' },
            { label: 'Marketplace checkout', note: 'Some products are also listed on Shopee, Tokopedia, or TikTok Shop when linked on the product page; the marketplace handles checkout in its own currency.' },
          ],
          of: [
            defineArrayMember({
              type: 'object',
              fields: [
                defineField({ name: 'label', title: 'Label', type: 'string', components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
                defineField({ name: 'note', title: 'Note', type: 'text', rows: 2, components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
              ],
              preview: { select: { title: 'label' } },
            }),
          ],
          validation: (Rule) => Rule.min(1).required(),
        }),
        defineField({
          name: 'shippingNote',
          components: { input: ValueInput },
          title: 'Shipping note',
          type: 'text',
          rows: 3,
          initialValue:
            'Shipping is arranged after the order is confirmed, for both domestic and international destinations. Courier options, shipping cost, and estimated delivery time depend on where you are and are shared on WhatsApp before payment.',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'faq',
          title: 'FAQ',
          type: 'array',
          initialValue: [
            { question: 'How do I place an order?', answer: 'Open the product page, press the WhatsApp button, and send the pre-filled message. We confirm stock, currency, shipping cost, and payment details in the chat.' },
            { question: 'Do I need an account to buy?', answer: 'No. There is no checkout or account on this site. Every order is confirmed personally on WhatsApp.' },
            { question: 'What do coming soon and pre-order mean?', answer: 'Coming soon means the item is not available yet; use the Notify me button and we will message you when it is ready. Pre-order means we can reserve one for you before stock arrives, with the ready date confirmed on WhatsApp.' },
            { question: 'Are prices in IDR or USD?', answer: 'Product prices are listed in IDR with an approximate USD reference (converted from the current rate and multiplied by 2). Domestic orders are billed and paid in IDR; international orders are billed and paid in USD. The final amount and currency are confirmed on WhatsApp before payment.' },
            { question: 'Do you ship internationally?', answer: 'Yes. We arrange both domestic and international shipping. Options, cost, and delivery time are quoted on WhatsApp for your destination, and international orders are paid in USD.' },
            { question: 'How long does shipping take?', answer: 'Delivery time depends on the destination and courier, so it differs for domestic and international shipments. We share the available options, shipping cost, and estimated delivery time on WhatsApp before payment, plus a tracking number once the parcel ships.' },
            { question: 'Can I combine several products in one order?', answer: 'Yes. Send us the links or names of all the items in one WhatsApp message and we will confirm everything together.' },
          ],
          of: [
            defineArrayMember({
              type: 'object',
              fields: [
                defineField({ name: 'question', title: 'Question', type: 'string', components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
                defineField({ name: 'answer', title: 'Answer', type: 'text', rows: 3, components: { input: ValueInput }, validation: (Rule) => Rule.required() }),
              ],
              preview: { select: { title: 'question' } },
            }),
          ],
          validation: (Rule) => Rule.min(1).required(),
        }),
      ],
    }),
    defineField({
      name: 'footerText',
      components: { input: ValueInput },
      title: 'Footer line',
      type: 'string',
    }),
  ],
  preview: {
    select: { title: 'heroHeadline' },
  },
});

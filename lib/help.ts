import type { HelpContent, SeasonalSettings } from './types.ts';

export const DEFAULT_SEASONAL: SeasonalSettings = {
  snow: true,
  christmasLogo: true,
};

export const DEFAULT_HELP: HelpContent = {
  intro:
    'Orders are handled directly on WhatsApp so we can confirm stock, pricing, and shipping before anything is paid. Message us with the product name or send a link to the product page.',
  steps: [
    {
      title: 'Pick a product',
      body: 'Open the catalog and choose the part, accessory, decal, or figure you want. Each product page lists photos, status, price in IDR, and specifications.',
    },
    {
      title: 'Message us on WhatsApp',
      body: 'Press the WhatsApp button on the product page. The message is pre-filled with the product name, price, and link so we know exactly what you are asking about.',
    },
    {
      title: 'Confirm availability and total',
      body: 'We reply with stock status, shipping cost to your address, and the final total. Custom or pre-order items get an estimated ready date.',
    },
    {
      title: 'Pay and receive',
      body: 'After you confirm, we send payment details. Orders ship once payment is received, with a tracking number shared on WhatsApp.',
    },
  ],
  paymentMethods: [
    { label: 'Bank transfer', note: 'Indonesian bank transfer; account details are shared when the order is confirmed.' },
    { label: 'E-wallet', note: 'Popular e-wallets accepted on request.' },
    { label: 'Marketplace checkout', note: 'Some products are also listed on Shopee, Tokopedia, or TikTok Shop when linked on the product page.' },
  ],
  shippingNote:
    'Shipping is arranged after the order is confirmed. Cost and estimated delivery time depend on the courier and destination and are shared on WhatsApp before payment.',
  faq: [
    {
      question: 'How do I place an order?',
      answer:
        'Open the product page, press the WhatsApp button, and send the pre-filled message. We confirm stock, shipping cost, and payment details in the chat.',
    },
    {
      question: 'Do I need an account to buy?',
      answer:
        'No. There is no checkout or account on this site. Every order is confirmed personally on WhatsApp.',
    },
    {
      question: 'What do coming soon and pre-order mean?',
      answer:
        'Coming soon means the item is not available yet; use the Notify me button and we will message you when it is ready. Pre-order means we can reserve one for you before stock arrives, with the ready date confirmed on WhatsApp.',
    },
    {
      question: 'Are prices in IDR or USD?',
      answer:
        'All prices are set in IDR. The approximate USD figure is only a reference converted from the current rate and multiplied by 2; payment is always calculated in IDR.',
    },
    {
      question: 'How long does shipping take?',
      answer:
        'Delivery time depends on the courier and destination. We share the estimate and tracking number on WhatsApp once the parcel is handed to the courier.',
    },
    {
      question: 'Can I combine several products in one order?',
      answer:
        'Yes. Send us the links or names of all the items in one WhatsApp message and we will confirm everything together.',
    },
  ],
};

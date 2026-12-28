import type { HelpContent, SeasonalSettings } from './types.ts';

export const DEFAULT_SEASONAL: SeasonalSettings = {
  snow: true,
  christmasLogo: true,
};

export const DEFAULT_HELP: HelpContent = {
  intro:
    'Orders are handled directly on WhatsApp so we can confirm stock, pricing, and shipping before anything is paid. Domestic orders are billed in IDR; international orders are billed in USD.',
  steps: [
    {
      title: 'Pick a product',
      body: 'Open the catalog and choose the part, accessory, decal, or figure you want. Each product page lists photos, status, prices in IDR with an approximate USD reference, and specifications.',
    },
    {
      title: 'Message us on WhatsApp',
      body: 'Press the WhatsApp button on the product page. The message is pre-filled with the product name, price, and link so we know exactly what you are asking about.',
    },
    {
      title: 'Confirm currency, availability, and shipping',
      body: 'We reply with stock status, the payment currency (IDR for domestic orders, USD for international orders), shipping cost to your destination, and the final total. Custom or pre-order items get an estimated ready date.',
    },
    {
      title: 'Pay and receive',
      body: 'After you confirm, we send payment details that match your order and destination. Orders ship once payment is received, with a tracking number shared on WhatsApp.',
    },
  ],
  paymentMethods: [
    {
      label: 'Domestic orders (IDR)',
      note: 'Orders shipped within Indonesia are billed and paid in IDR. Bank transfer and e-wallet details are shared when the order is confirmed.',
    },
    {
      label: 'International orders (USD)',
      note: 'Orders shipped outside Indonesia are billed and paid in USD. The available payment method is confirmed on WhatsApp based on your country.',
    },
    {
      label: 'Marketplace checkout',
      note: 'Some products are also listed on Shopee, Tokopedia, or TikTok Shop when linked on the product page; the marketplace handles checkout in its own currency.',
    },
  ],
  shippingNote:
    'Shipping is arranged after the order is confirmed, for both domestic and international destinations. Courier options, shipping cost, and estimated delivery time depend on where you are and are shared on WhatsApp before payment.',
  faq: [
    {
      question: 'How do I place an order?',
      answer:
        'Open the product page, press the WhatsApp button, and send the pre-filled message. We confirm stock, currency, shipping cost, and payment details in the chat.',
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
        'Product prices are listed in IDR with an approximate USD reference (converted from the current rate and multiplied by 2). Domestic orders are billed and paid in IDR; international orders are billed and paid in USD. The final amount and currency are confirmed on WhatsApp before payment.',
    },
    {
      question: 'Do you ship internationally?',
      answer:
        'Yes. We arrange both domestic and international shipping. Options, cost, and delivery time are quoted on WhatsApp for your destination, and international orders are paid in USD.',
    },
    {
      question: 'How long does shipping take?',
      answer:
        'Delivery time depends on the destination and courier, so it differs for domestic and international shipments. We share the available options, shipping cost, and estimated delivery time on WhatsApp before payment, plus a tracking number once the parcel ships.',
    },
    {
      question: 'Can I combine several products in one order?',
      answer:
        'Yes. Send us the links or names of all the items in one WhatsApp message and we will confirm everything together.',
    },
  ],
};

import type { Fact, Source } from '../types-facts';

// Steps for live location on the "I feel unsafe" page.
const D = '2026-12-26';

export const sources: Record<string, Source> = {
  unsafeWhatsappAndroid: {
    title: 'WhatsApp Help Center: How to use live location (Android)',
    url: 'https://faq.whatsapp.com/480865177351335/?cms_platform=android',
    checkedOn: D,
  },
  unsafeWhatsappIphone: {
    title: 'WhatsApp Help Center: How to use live location (iPhone)',
    url: 'https://faq.whatsapp.com/480865177351335/?cms_platform=iphone',
    checkedOn: D,
  },
  unsafeMapsAndroid: {
    title: 'Google Maps Help: Share your real-time location with others (Android)',
    url: 'https://support.google.com/maps/answer/15437054?hl=en&co=GENIE.Platform%3DAndroid',
    checkedOn: D,
  },
  unsafeMapsIphone: {
    title: 'Google Maps Help: Share your real-time location with others (iPhone)',
    url: 'https://support.google.com/maps/answer/15437054?hl=en&co=GENIE.Platform%3DiOS',
    checkedOn: D,
  },
};

export const facts: Record<string, Fact> = {};

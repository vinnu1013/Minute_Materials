export const CANONICAL_NAP = {
  brandName: 'Minute Materials',
  legalName: 'Minute Materials Express Hardware & MEP Supply',
  siteUrl: 'https://www.minutematerials.online',
  email: 'minutematerials@gmail.com',
  phoneE164: '+918332869926',
  phoneDisplay: '+91 83328 69926',
  phoneDigits: '8332869926',
  whatsappUrl: 'https://wa.me/918332869926',
  streetAddress: 'Chinthalkunta / LB Nagar Ring Road, Near Vanasthalipuram',
  city: 'Hyderabad',
  region: 'Telangana',
  postalCode: '500074',
  country: 'IN',
  fullAddress:
    'Chinthalkunta / LB Nagar Ring Road, Near Vanasthalipuram, Hyderabad, Telangana 500074, India',
  hoursDisplay: '6:00 AM – 11:00 PM',
  hoursOpens: '06:00',
  hoursCloses: '23:00',
  geoLat: 17.343629,
  geoLng: 78.554161,
  priceRange: '₹₹',
  primaryAreasServed: [
    'LB Nagar',
    'Vanasthalipuram',
    'Hastinapuram',
    'Nagole',
    'Kothapet',
    'Uppal',
    'Malakpet',
    'Boduppal',
    'BN Reddy Nagar',
  ],
} as const;

export interface FaqItem {
  id: string;
  category:
    | 'Delivery & Areas'
    | 'Ordering & Material List'
    | 'Pricing & Payment'
    | 'Returns & Brands';
  question: string;
  answer: string;
}

/**
 * Single source of truth for FAQs — rendered verbatim on /faqs AND inside FAQPage JSON-LD.
 * Every answer starts with a direct, quotable 1–2 sentence AEO answer before supporting details.
 */
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Delivery & Areas',
    question: 'How fast does Minute Materials deliver to active construction sites?',
    answer:
      'Orders within 5 km of our Chinthalkunta / LB Nagar Ring Road hub arrive in 15 to 30 minutes. This covers LB Nagar (10–18 min), Vanasthalipuram (15–22 min), Hastinapuram (15–25 min), Nagole (18–28 min), and Kothapet (18–28 min); extended zones including Uppal, Malakpet, Boduppal, and BN Reddy Nagar arrive in 28 to 45 minutes.',
  },
  {
    id: 'faq-2',
    category: 'Delivery & Areas',
    question: 'What are your daily dispatch operating hours?',
    answer:
      'Minute Materials operates 7 days a week from 6:00 AM – 11:00 PM IST. Early-morning dispatch lets contractors stock up before labor shifts begin, while late-evening runs support urgent apartment leaks and power faults.',
  },
  {
    id: 'faq-3',
    category: 'Ordering & Material List',
    question: 'How does the Text Material List & WhatsApp slip ordering work?',
    answer:
      'Paste or send your plumber or electrician material list directly via our Text Material List tool or WhatsApp at +91 83328 69926. Our catalog matcher converts typed lines (item, size, and quantity) into ready-to-checkout cart items in seconds, or you can message the raw list straight to our counter desk for manual packing.',
  },
  {
    id: 'faq-4',
    category: 'Ordering & Material List',
    question: 'Can I order if a specific pipe size or fitting is not listed online?',
    answer:
      'Yes—call +91 83328 69926 or message our WhatsApp desk to request unlisted fittings or bulk trade sizes. Beyond our live online SKUs, our warehouse stocks specialty reducers, heavy gate valves, conduit accessories, and switchgear for same-trip dispatch.',
  },
  {
    id: 'faq-5',
    category: 'Pricing & Payment',
    question: 'Do I have to pay an advance online before dispatch?',
    answer:
      'No—₹0 online advance is required for standard orders. You can inspect every pipe diameter, wire gauge, and ISI seal at your gate and pay with UPI on delivery or Cash on Delivery (COD).',
  },
  {
    id: 'faq-6',
    category: 'Pricing & Payment',
    question: 'Are there free delivery thresholds or extra hidden charges?',
    answer:
      'Orders of ₹499 or more qualify for free express delivery, and orders booked alongside a technician also receive free delivery. Item prices and transparent delivery/handling fees shown in the cart are the exact net amounts you pay at the door with zero surprise GST add-ons.',
  },
  {
    id: 'faq-7',
    category: 'Pricing & Payment',
    question: 'Do you offer wholesale rates for builders and full-building contracts?',
    answer:
      'Yes—plumbers, electricians, and civil contractors receive trade wholesale pricing on bulk pipe bundles, wire cartons, and apartment switchgear sets. Send your BOQ or material list via WhatsApp (+91 83328 69926) or email minutematerials@gmail.com for a rapid quote.',
  },
  {
    id: 'faq-8',
    category: 'Returns & Brands',
    question: 'What brands of pipes, wires, and hardware are stocked?',
    answer:
      'We stock 100% genuine ISI-certified brands including Ashirvad, Sudhakar, Cera, Polycab, Anchor by Panasonic, and Maru Electricals. All CPVC pipes, UPVC drainage, FRLS copper cables, modular switches, MCBs, and hardware tools are sourced directly from authorized distributor channels.',
  },
  {
    id: 'faq-9',
    category: 'Returns & Brands',
    question: 'What if my technician ordered 1/2 inch fittings instead of 3/4 inch by mistake?',
    answer:
      'Unused, uncut, and undamaged items in original condition can be exchanged on the next rider run or directly at our Chinthalkunta / LB Nagar Ring Road hub. Call +91 83328 69926 with your Booking ID and our team will swap the size promptly.',
  },
];

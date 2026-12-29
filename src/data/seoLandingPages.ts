export type SeoLandingSlug =
  | 'plumbing-materials-lb-nagar'
  | 'electrical-materials-lb-nagar'
  | 'hardware-supplies-lb-nagar'
  | 'plumbers-electricians-lb-nagar'
  | 'bulk-orders-hyderabad';

export interface LandingHighlightItem {
  title: string;
  brands: string;
  details: string;
  specs: string;
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingScenarioItem {
  title: string;
  description: string;
}

export interface SeoLandingPageData {
  slug: SeoLandingSlug;
  path: string;
  navLabel: string;
  cardTitle: string;
  cardSubtitle: string;
  cardAccent: 'blue' | 'emerald' | 'slate' | 'amber' | 'orange';
  badge: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  heroIntro: string;
  whatsappPrefill: string;
  catalogCategory: string;
  catalogCtaLabel: string;
  schemaKind: 'CollectionPage' | 'Service' | 'BulkService';
  schemaServiceType: string;
  metrics: Array<{ value: string; label: string; highlight?: 'amber' | 'emerald' | 'slate' }>;
  sectionsHeading: string;
  sectionsSubheading: string;
  highlights: LandingHighlightItem[];
  scenariosHeading: string;
  scenarios: LandingScenarioItem[];
  areasHeading: string;
  areasExpressCopy: string;
  areasBulkCopy: string;
  trustHeading: string;
  trustBullets: string[];
  faqs: LandingFaqItem[];
}

export const EXPRESS_FIVE_KM_AREAS = [
  'Chinthalkunta',
  'Vanasthalipuram',
  'Mansoorabad',
  'Hastinapuram',
  'B.N. Reddy Nagar',
  'Hayathnagar',
  'Nagole',
  'Kothapet',
  'Dilsukhnagar',
  'Saroornagar',
  'Karmanghat',
  'Uppal',
  'Moosarambagh',
  'Champapet',
  'Meerpet',
  'Almasguda',
] as const;

export const SEO_LANDING_PAGES: SeoLandingPageData[] = [
  {
    slug: 'plumbing-materials-lb-nagar',
    path: '/plumbing-materials-lb-nagar',
    navLabel: 'Plumbing Materials',
    cardTitle: 'Plumbing Materials',
    cardSubtitle: 'CPVC, uPVC, SWR · Ashirvad & Sudhakar',
    cardAccent: 'blue',
    badge: '15–30 Min Plumbing Supply · LB Nagar',
    metaTitle: 'Plumbing Materials in LB Nagar | Minute Materials',
    metaDescription:
      'Order Ashirvad & Sudhakar CPVC, uPVC & SWR pipes, brass fittings & valves in LB Nagar in 15–30 mins. Bulk supply across Hyderabad. Call +91 83328 69926.',
    h1: 'Plumbing Materials, CPVC, uPVC & SWR Pipes in LB Nagar',
    heroIntro:
      'Stock up on factory-sealed Ashirvad and Sudhakar CPVC, uPVC, and SWR pipes, brass-threaded MTA/FTA transitions, concealed valves, and solvent cements without leaving the site. Express riders dispatch within 15–30 minutes across our 5 km LB Nagar hub radius, while dedicated mini-trucks fulfill full-building bulk plumbing orders across every part of Hyderabad.',
    whatsappPrefill:
      'Hi Minute Materials, I need plumbing materials (CPVC/uPVC/SWR pipes & fittings) delivered in LB Nagar / Hyderabad. Here is my list:',
    catalogCategory: 'plumbing',
    catalogCtaLabel: 'Browse Live Plumbing Catalog',
    schemaKind: 'CollectionPage',
    schemaServiceType: 'Plumbing Materials Supply & Express Delivery',
    metrics: [
      { value: '15–30 Min', label: 'LB Nagar 5 km Express ETA', highlight: 'amber' },
      { value: 'Ashirvad · Sudhakar', label: 'Genuine ISI Pipe Brands', highlight: 'slate' },
      { value: '₹0 Advance', label: 'Inspect Pipe Size & Pay UPI', highlight: 'emerald' },
      { value: 'All Hyderabad', label: 'Mini-Truck Bulk Dispatch', highlight: 'slate' },
    ],
    sectionsHeading: 'Stocked Pipe Systems, Brass Fittings & Drainage Essentials',
    sectionsSubheading:
      'Every fitting diameter (1/2", 3/4", 1", 1-1/4", 1-1/2", 2", 75 mm, 110 mm) is cross-checked by our counter desk before leaving Chinthalkunta Check Post.',
    highlights: [
      {
        title: 'CPVC Hot & Cold Water Pipes & Fittings',
        brands: 'Ashirvad · Sudhakar',
        details:
          'SDR-11 and SDR-13.5 pressure lines built for concealed bathroom loops, geyser inlets, and solar water heater headers.',
        specs: '1/2" to 2" · IS 15778 · Elbows, tees, couplers, unions & brass MTA/FTA',
      },
      {
        title: 'uPVC Cold Water Risers & Borewell Lines',
        brands: 'Ashirvad · Sudhakar',
        details:
          'Schedule 40 and Schedule 80 cold-water distribution pipes for terrace tanks, booster pump drops, and garden supply runs.',
        specs: '1/2" to 4" · ASTM D-1785 · Tank connectors, end caps & reducers',
      },
      {
        title: 'SWR Drainage, Vent & Soil Pipe Stacks',
        brands: 'Sudhakar · Ashirvad',
        details:
          'Type A and Type B rubber-ring and selfit drainage systems engineered for quiet multi-floor bathroom and kitchen stacks.',
        specs: '75 mm (2.5"), 110 mm (4"), 160 mm (6") · Nahani traps, P-traps & bends',
      },
      {
        title: 'Valves, Sealants & Sanitaryware Spares',
        brands: 'Cera · Ashirvad · Approved ISI',
        details:
          'Ball valves, gate valves, angle cocks, bib cocks, flush tank internals, PTFE Teflon tape, and medium-bodied CPVC/uPVC solvent cements.',
        specs: 'Concealed & exposed trim · Single-piece repair or carton packs',
      },
    ],
    scenariosHeading: 'How Plumbers & Site Engineers Order from Us',
    scenarios: [
      {
        title: 'Mid-Shift Fitting Shortages (15–30 Min Bike Drop)',
        description:
          'Missing three brass FTA elbows or a 100 ml yellow CPVC solvent tin? Snap a photo of your rough slip or text the size and quantity on WhatsApp—a rider reaches your gate before concrete or adhesive sets.',
      },
      {
        title: 'Full 10ft / 3m Pipe Bundles & Apartment Risers',
        description:
          'Order complete bathroom rough-in sets, SWR soil stacks, and terrace tank manifolds. Bundles load straight onto a dedicated mini-truck or goods auto for direct unloading at your site anywhere in Hyderabad.',
      },
      {
        title: 'Exact Size Swap for Unused Fittings',
        description:
          'Picked 3/4" instead of 1/2"? Keep the item unused and uncut in clean condition—call +91 83328 69926 and we swap it on the next dispatch run.',
      },
    ],
    areasHeading: 'Areas We Serve for Plumbing Delivery',
    areasExpressCopy:
      '15–30 minute express dispatch within 5 km of Chinthalkunta Check Post / LB Nagar covering Chinthalkunta, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
    areasBulkCopy:
      'Planning a full bathroom shaft, independent house, or apartment block outside East Hyderabad? We supply bulk plumbing pipe bundles, valves, and carton-pack fittings across every area in Hyderabad with scheduled mini-truck delivery and WhatsApp quotations.',
    trustHeading: 'Why Contractors Rely on Minute Materials Plumbing Desk',
    trustBullets: [
      'Zero-login ordering: call +91 83328 69926, paste a typed material list, or send a handwritten Telugu/English slip photo on WhatsApp.',
      'Separate verification of yellow CPVC solvent vs. clear uPVC glue so joints pass hydro-pressure tests before plastering.',
      'Open-box gate inspection with ₹0 online advance—pay via UPI or Cash after counting every elbow and pipe length.',
      'Daily 6:00 AM – 11:00 PM IST dispatch so early-shift plumbers never wait for shutters to open.',
    ],
    faqs: [
      {
        question: 'Can you deliver 10ft Ashirvad or Sudhakar pipes in LB Nagar within 30 minutes?',
        answer:
          'Compact fittings, valves, and adhesives reach your LB Nagar site in 15–30 minutes by two-wheeler. Full 10ft/3m CPVC, uPVC, and SWR pipe bundles are dispatched by dedicated goods auto or mini-truck from Chinthalkunta Check Post, typically arriving in 25–45 minutes depending on loading and site access.',
      },
      {
        question: 'Do you supply bulk CPVC and SWR plumbing orders outside LB Nagar?',
        answer:
          'Yes. While our 15–30 minute express zone covers a 5 km radius around LB Nagar, we supply bulk plumbing pipe bundles and complete sanitaryware packages for contractors, builders, and apartments across every area in Hyderabad.',
      },
      {
        question: 'How do I send a handwritten plumbing material slip without creating an account?',
        answer:
          'Tap the WhatsApp button on this page, send a clear photo of your handwritten slip or type the list (item, diameter, brand, and quantity), and our counter team replies with itemized pricing for instant confirmation—no login required.',
      },
    ],
  },
  {
    slug: 'electrical-materials-lb-nagar',
    path: '/electrical-materials-lb-nagar',
    navLabel: 'Electrical Materials',
    cardTitle: 'Electrical Materials',
    cardSubtitle: 'Wires, MCBs, switches · Polycab & Anchor',
    cardAccent: 'emerald',
    badge: '15–30 Min Electrical Supply · LB Nagar',
    metaTitle: 'Electrical Materials in LB Nagar | Minute Materials',
    metaDescription:
      'Buy Polycab FRLS wires, Anchor Penta switches, MCBs, RCCBs & conduits in LB Nagar with 15–30 min delivery. All-Hyderabad bulk supply. Call +91 83328 69926.',
    h1: 'Electrical Materials, Wires, Switchgear & Modular Switches in LB Nagar',
    heroIntro:
      'Get genuine Polycab FRLS copper wire coils, Anchor Penta modular switches, sockets, MCBs, 30mA RCCBs, metal distribution boards, and PVC conduit accessories delivered to your site in 15–30 minutes around Chinthalkunta Check Post and LB Nagar. For apartment wiring and commercial fit-outs, we dispatch full carton bulk electrical orders across all of Hyderabad.',
    whatsappPrefill:
      'Hi Minute Materials, I need electrical materials (Polycab wires, Anchor switches, MCB/DB or conduits) in LB Nagar / Hyderabad. Here is my list:',
    catalogCategory: 'electrical',
    catalogCtaLabel: 'Browse Live Electrical Catalog',
    schemaKind: 'CollectionPage',
    schemaServiceType: 'Electrical Materials Supply & Express Delivery',
    metrics: [
      { value: '15–30 Min', label: 'LB Nagar 5 km Express ETA', highlight: 'amber' },
      { value: 'Polycab · Anchor', label: '100% Sealed Coils & Plates', highlight: 'emerald' },
      { value: '90m Coils', label: '0.75 to 6.0 sq mm FRLS Wire', highlight: 'slate' },
      { value: 'All Hyderabad', label: 'Bulk Cartons & BOQ Quotes', highlight: 'slate' },
    ],
    sectionsHeading: 'Core Electrical Stock for Domestic & Commercial Wiring',
    sectionsSubheading:
      'Every wire gauge, color code, and breaker curve is checked against your slip before dispatch so electricians stay on schedule.',
    highlights: [
      {
        title: 'FRLS Multistrand Copper Wires (90m Coils)',
        brands: 'Polycab · ISI Certified',
        details:
          'Flame Retardant Low Smoke 99.97% pure electrolytic copper coils across Red, Yellow, Blue, Black, and Green insulation.',
        specs: '1.0 / 1.5 sq mm (lighting & 6A) · 2.5 sq mm (16A) · 4.0 / 6.0 sq mm (AC, geyser & feeders)',
      },
      {
        title: 'Modular Switches, Sockets & Cover Plates',
        brands: 'Anchor Penta · Anchor Roma',
        details:
          '6A and 16A/20A one-way/two-way switches, fan regulators, indicator lamps, TV/RJ45 sockets, and matching concealed modular plates.',
        specs: '1M to 18M plates · GI & PVC surface/concealed mounting boxes',
      },
      {
        title: 'Switchgear, MCBs, RCCBs & DB Enclosures',
        brands: 'Polycab · Anchor · Trade ISI',
        details:
          'Single-pole to four-pole B-curve and C-curve MCBs, 30mA RCCB/ELCB earth-leakage breakers, isolators, and double-door distribution boards.',
        specs: '6A to 63A · 4-way, 6-way, 8-way, 12-way SPN & TPN DBs',
      },
      {
        title: 'PVC Conduits, Bends & Pull-Wire Accessories',
        brands: 'Maru · Approved ISI',
        details:
          'Rigid and flexible electrical conduits, deep junction boxes, fan hooks, GI saddle clamps, PVC insulation tapes, wire lugs, and cable ties.',
        specs: '19 mm & 25 mm HMS/MMS conduit · Slab-stage & chasing supplies',
      },
    ],
    scenariosHeading: 'Built for Electricians, Panel Builders & Urgent Fault Repairs',
    scenarios: [
      {
        title: 'Exact Color-Coded Wire Coils in Minutes',
        description:
          'Running short of 2.5 sq mm Black neutral or 1.5 sq mm Green earth mid-pull? Message your required color and gauge on WhatsApp so you finish pulling the circuit without mixing colors.',
      },
      {
        title: 'Tripping MCB & Emergency Switchboard Faults',
        description:
          'When an evening short-circuit hits a flat or shop near LB Nagar, our desk stays open until 11:00 PM IST to dispatch replacement 32A/40A breakers, 16A power sockets, and tape immediately.',
      },
      {
        title: 'Slab-Stage & Finishing-Stage Apartment Bulk Supply',
        description:
          'Send a consolidated Excel or WhatsApp BOQ for full flat wiring, DB dressing, and modular switch trim sets. We quote wholesale carton pricing and deliver across Hyderabad on your milestone dates.',
      },
    ],
    areasHeading: 'Areas We Serve for Electrical Delivery',
    areasExpressCopy:
      '15–30 minute express dispatch inside our 5 km LB Nagar hub zone: Chinthalkunta, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
    areasBulkCopy:
      'For villas, apartments, offices, and retail fit-outs anywhere in Hyderabad, we arrange bulk carton supply of Polycab wire coils, Anchor Penta switch sets, DB panels, and conduit bundles with scheduled vehicle delivery.',
    trustHeading: 'Why Electricians Order Electrical Stock Here',
    trustBullets: [
      'Original manufacturer seals and batch numbers on every Polycab FRLS coil and Anchor switch carton—zero loose or duplicate wire.',
      'Quick order by phone (+91 83328 69926), pasted text list, or photo of your electrician’s rough wiring slip.',
      '₹0 advance on standard orders: verify amperage ratings, pole count, and coil colors at your gate before paying UPI or Cash.',
      'Need an electrician too? Pair your material drop with an on-demand electrician visit from our LB Nagar desk.',
    ],
    faqs: [
      {
        question: 'Are Polycab wires and Anchor Penta switches delivered sealed with invoice?',
        answer:
          'Yes. All Polycab FRLS coils and Anchor Penta modular switches are dispatched in original factory-sealed packaging sourced from authorized distributor channels, with a clear itemized bill for every order.',
      },
      {
        question: 'What wire colors and gauges are kept ready for immediate LB Nagar dispatch?',
        answer:
          'We keep 0.75, 1.0, 1.5, 2.5, 4.0, and 6.0 sq mm Polycab FRLS 90m coils stocked in Red, Yellow, Blue, Black, and Green for 15–30 minute dispatch across LB Nagar and neighboring 5 km zones.',
      },
      {
        question: 'Can I book bulk electrical materials for an apartment project in West or Central Hyderabad?',
        answer:
          'Yes. Send your BOQ or floor-wise switch and wire schedule on WhatsApp (+91 83328 69926) to receive wholesale pricing and scheduled bulk dispatch anywhere across Hyderabad.',
      },
    ],
  },
  {
    slug: 'hardware-supplies-lb-nagar',
    path: '/hardware-supplies-lb-nagar',
    navLabel: 'Hardware & Tools',
    cardTitle: 'Hardware & Tools',
    cardSubtitle: 'Fasteners, blades, sealants & site tools',
    cardAccent: 'slate',
    badge: '15–30 Min Hardware & Technician Supply',
    metaTitle: 'Hardware Supplies in LB Nagar | Minute Materials',
    metaDescription:
      'Order hardware tools, fasteners, wall plugs, SDS drill bits, cutting blades, M-Seal & sealants in LB Nagar in 15–30 mins. Bulk site supply across Hyderabad.',
    h1: 'Hardware Supplies, Fasteners & Technician Tools in LB Nagar',
    heroIntro:
      'Never pause a drilling, chasing, waterproofing, or repair shift because of a missing blade, anchor bolt, or tube of silicone. Minute Materials keeps everyday site consumables, fasteners, adhesives, and trade hand tools packed for 15–30 minute delivery within 5 km of LB Nagar—plus bulk box and carton supply for construction crews across all of Hyderabad.',
    whatsappPrefill:
      'Hi Minute Materials, I need hardware supplies / technician tools in LB Nagar / Hyderabad. Here is my list:',
    catalogCategory: 'tools',
    catalogCtaLabel: 'Browse Hardware & Tools Catalog',
    schemaKind: 'CollectionPage',
    schemaServiceType: 'Hardware Supplies & Technician Tools Delivery',
    metrics: [
      { value: '15–30 Min', label: 'Express Consumables Drop', highlight: 'amber' },
      { value: '6 AM – 11 PM', label: 'Open for Early & Late Shifts', highlight: 'slate' },
      { value: 'Zero Login', label: 'Call, Text List or Slip Photo', highlight: 'emerald' },
      { value: 'Box & Bulk', label: 'Site Refills Across Hyderabad', highlight: 'slate' },
    ],
    sectionsHeading: 'Everyday Site Hardware & Technician Consumables',
    sectionsSubheading:
      'Stocked for plumbers, electricians, carpenters, tile setters, AC technicians, and home maintenance teams.',
    highlights: [
      {
        title: 'Fasteners, Drywall Screws & Anchors',
        brands: 'Trade-Grade Hardware',
        details:
          'POP drywall screws, SS wood screws, GI washers, rawl wall plugs, anchor fasteners, GI saddle clamps, and threaded rods for mounting DBs, geysers, and pipe runs.',
        specs: 'Loose packs or full contractor boxes (6 mm, 8 mm, 10 mm, 12 mm)',
      },
      {
        title: 'Cutting Wheels, SDS Drill Bits & Blades',
        brands: 'Heavy-Duty Site Consumables',
        details:
          '4" diamond masonry/tile blades, metal cutting discs, hacksaw blades, SDS-Plus hammer bits, HSS drill bits, and wall-chasing accessories.',
        specs: '4" / 5" wheels · Masonry, steel & wood boring bits',
      },
      {
        title: 'Sealants, Adhesives, Tapes & Waterproofing',
        brands: 'M-Seal · Approved Sealants',
        details:
          'Clear/white silicone sealants, epoxy putty, high-density PTFE Teflon tape, PVC electrical tape, masking tape, foam sprays, and tile grout helpers.',
        specs: 'Individual tubes/rolls or carton supply',
      },
      {
        title: 'Technician Hand Tools & Measuring Gear',
        brands: 'Verified Trade Tools',
        details:
          'Pipe wrenches, adjustable spanners, insulated screwdrivers, combination pliers, wire strippers, voltage testers, hacksaw frames, and measuring tapes.',
        specs: 'Single replacement tool or complete technician starter kits',
      },
    ],
    scenariosHeading: 'Designed for Zero Idle Time on Active Jobsites',
    scenarios: [
      {
        title: 'Replace a Broken Blade or Tester Instantly',
        description:
          'A chipped tile wheel or dead phase tester stalls work immediately. One WhatsApp message gets a replacement tool from Chinthalkunta Check Post to your doorway in 15–30 minutes.',
      },
      {
        title: 'Bundle Hardware with Pipe & Wire Runs',
        description:
          'Add rawl plugs, pipe clamps, insulation tape, and silicone onto your plumbing or electrical order to qualify for free delivery on ₹499+ orders with a single gate check.',
      },
      {
        title: 'Monthly Consumable Refills for Apartments & Sites',
        description:
          'Facility managers and civil contractors across Hyderabad send one recurring WhatsApp checklist for box-quantity fasteners, tapes, and safety consumables—packed cleanly and delivered on schedule.',
      },
    ],
    areasHeading: 'Areas We Serve for Hardware Supplies',
    areasExpressCopy:
      '15–30 minute express drop within 5 km of LB Nagar: Chinthalkunta, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
    areasBulkCopy:
      'Need box quantities of fasteners, cutting wheels, adhesives, or complete maintenance toolkits outside our express ring? We deliver bulk hardware orders to active residential and commercial projects across every neighborhood in Hyderabad.',
    trustHeading: 'Straightforward Hardware Ordering — No App Required',
    trustBullets: [
      'Share item photos on WhatsApp if you do not know the exact fastener thread or drill bit size—our counter matches it visually.',
      'Transparent net pricing on loose packs and box quantities with zero hidden handling surprises.',
      'Pay by Cash or UPI on delivery after inspecting size, length, and grade at your gate.',
      'Immediate support on +91 83328 69926 every day from 6:00 AM to 11:00 PM IST.',
    ],
    faqs: [
      {
        question: 'Can I order small quantities like one Teflon tape, silicone tube, or drill bit?',
        answer:
          'Yes. You can order single repair items as well as full contractor boxes. Orders of ₹499 or more (or orders paired with a technician visit) qualify for free express delivery inside our LB Nagar 5 km zone.',
      },
      {
        question: 'What if I am unsure which anchor fastener or pipe clamp size to order?',
        answer:
          'Just send a quick photo next to a coin or tape measure on WhatsApp (+91 83328 69926). Our hardware desk confirms the matching diameter and packs it for rapid dispatch.',
      },
      {
        question: 'Do you supply bulk hardware consumables to builders across Hyderabad?',
        answer:
          'Yes. We supply carton-pack screws, blades, sealants, tapes, and toolkits to apartments, renovation contractors, and commercial sites across all areas of Hyderabad.',
      },
    ],
  },
  {
    slug: 'plumbers-electricians-lb-nagar',
    path: '/plumbers-electricians-lb-nagar',
    navLabel: 'Plumbers & Electricians',
    cardTitle: 'Plumbers & Electricians',
    cardSubtitle: 'On-demand repairs + materials together',
    cardAccent: 'amber',
    badge: 'On-Demand Technicians · LB Nagar',
    metaTitle: 'Plumbers & Electricians in LB Nagar | Minute Materials',
    metaDescription:
      'Book trusted plumbers & electricians near LB Nagar, Vanasthalipuram & Chinthalkunta. Know required materials first & get parts delivered together.',
    h1: 'On-Demand Plumbers & Electricians Near LB Nagar, Hyderabad',
    heroIntro:
      'Skip calling five contacts to fix a leaking concealed valve or tripping MCB—and avoid paying extra for waiting while a technician hunts for spare parts. Book an experienced local plumber or electrician from Minute Materials around Chinthalkunta Check Post and LB Nagar, get an honest list of required parts, and receive genuine Ashirvad, Sudhakar, Polycab, or Anchor materials directly at your door.',
    whatsappPrefill:
      'Hi Minute Materials, I need to book a Plumber / Electrician near LB Nagar. Issue & location:',
    catalogCategory: 'all',
    catalogCtaLabel: 'View Spare Parts & Materials',
    schemaKind: 'Service',
    schemaServiceType: 'On-Demand Plumber and Electrician Dispatch Service',
    metrics: [
      { value: 'Free Delivery', label: 'When Materials Ship with Tech', highlight: 'emerald' },
      { value: 'LB Nagar + 5 km', label: 'Fast Local Technician Reach', highlight: 'amber' },
      { value: '6 AM – 11 PM', label: 'Urgent Leak & Power Faults', highlight: 'slate' },
      { value: 'Genuine Parts', label: 'No Duplicate Fittings Used', highlight: 'slate' },
    ],
    sectionsHeading: 'Common Plumbing & Electrical Jobs We Handle Daily',
    sectionsSubheading:
      'Transparent part selection before installation: technicians diagnose the exact issue, confirm required items, and install sealed brand spares.',
    highlights: [
      {
        title: 'Leak Repairs, Concealed Valves & Bathroom Fittings',
        brands: 'Plumbing Service',
        details:
          'Active tap/bib-cock leaks, broken angle valves, flush tank repairs, geyser connection leaks, shower diverter swaps, and kitchen drain blockages.',
        specs: 'Genuine Ashirvad / Sudhakar / Cera spares brought right to your flat',
      },
      {
        title: 'Overhead Tank, Motor Pump & Pipe Extensions',
        brands: 'Plumbing Service',
        details:
          'CPVC/uPVC terrace line repairs, float valve installation, NRV/ball valve replacements, bathroom renovation rough-ins, and pressure line fixes.',
        specs: 'Hydro-checked solvent joints · Neat site cleanup',
      },
      {
        title: 'MCB Tripping, Short Circuits & DB Troubleshooting',
        brands: 'Electrical Service',
        details:
          'Urgent power outage diagnosis, earth-leakage RCCB tripping checks, burnt neutral bar repairs, inverter/stabilizer hookups, and AC/geyser point wiring.',
        specs: 'Polycab FRLS copper cables & rated B/C-curve breakers',
      },
      {
        title: 'Switchboards, Sockets, Lights & Fan Installations',
        brands: 'Electrical Service',
        details:
          'Modular switch and 16A socket replacements, fan regulator swaps, LED tube/panel mounting, ceiling/exhaust fan fitting, and new room wiring points.',
        specs: 'Anchor Penta / Roma matched modular plates & safe earthing checks',
      },
    ],
    scenariosHeading: 'Why Booking Technician + Materials Together Saves Time & Money',
    scenarios: [
      {
        title: 'Step 1: Share Issue by Call or WhatsApp (No Login)',
        description:
          'Call +91 83328 69926 or send a quick photo/voice note of the leak or switchboard problem along with your location near LB Nagar or Vanasthalipuram.',
      },
      {
        title: 'Step 2: Know Exact Required Materials Upfront',
        description:
          'Our supervisor and technician verify which valve, pipe diameter, MCB rating, or switch module is needed—so you approve clear material prices before anything is fitted.',
      },
      {
        title: 'Step 3: Technician Arrives + Free Material Delivery',
        description:
          'Materials ordered alongside a booked technician qualify for free express delivery. Inspect the sealed spares at your gate and pay conveniently by UPI or Cash.',
      },
    ],
    areasHeading: 'Areas We Serve for Plumbers & Electricians',
    areasExpressCopy:
      'Priority on-demand plumber and electrician dispatch within 5 km of LB Nagar covering Chinthalkunta, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
    areasBulkCopy:
      'Managing full-building plumbing or electrical fit-out works across other parts of Hyderabad? Share your project scope on WhatsApp for dedicated crew coordination and bulk material supply straight to your site anywhere in Hyderabad.',
    trustHeading: 'No Guesswork. No Overpriced Unbranded Spares.',
    trustBullets: [
      'Direct phone & WhatsApp booking with our Chinthalkunta Check Post desk—no automated app runaround.',
      'Free express material delivery when spares are ordered alongside your plumber or electrician visit.',
      'Transparent itemized billing: clear separation between labor/visit charges and sealed MRP/trade material costs.',
      'Open 7 days a week from 6:00 AM to 11:00 PM IST for morning renovations and late-evening emergencies.',
    ],
    faqs: [
      {
        question: 'How fast can a plumber or electrician reach LB Nagar or Vanasthalipuram?',
        answer:
          'For urgent leaks, power trips, and standard repairs inside our 5 km LB Nagar hub zone, our desk assigns the nearest available plumber or electrician immediately—call +91 83328 69926 or WhatsApp your location for the live arrival window.',
      },
      {
        question: 'Do I have to buy materials separately if I book a technician?',
        answer:
          'No. You can book a technician first to confirm the exact required parts, and we dispatch genuine sealed spares straight from our hub with free delivery alongside your visit.',
      },
      {
        question: 'Are late-evening electrical or plumbing emergencies covered?',
        answer:
          'Yes. Our dispatch desk operates daily from 6:00 AM to 11:00 PM IST to handle evening MCB trips, burnt sockets, leaking taps, and bathroom pipe issues.',
      },
    ],
  },
  {
    slug: 'bulk-orders-hyderabad',
    path: '/bulk-orders-hyderabad',
    navLabel: 'Bulk Orders Hyderabad',
    cardTitle: 'Bulk Orders (All Hyd)',
    cardSubtitle: 'Contractors, builders & BOQ quotes',
    cardAccent: 'orange',
    badge: 'B2B & Contractor Supply · All Hyderabad',
    metaTitle: 'Bulk Plumbing & Electrical Orders Hyderabad',
    metaDescription:
      'Wholesale bulk supply of Ashirvad pipes, Polycab wires, Anchor switches & hardware for builders & apartments across all of Hyderabad. WhatsApp BOQ quote.',
    h1: 'Bulk Plumbing, Electrical & Hardware Orders Across Hyderabad',
    heroIntro:
      'Built for civil contractors, builders, apartment associations, interior teams, and commercial projects across every zone of Hyderabad. Send your Excel BOQ, typed list, or photo of a handwritten slip on WhatsApp to receive fast wholesale quotations covering Ashirvad & Sudhakar pipes, Polycab FRLS wire cartons, Anchor Penta switch sets, switchgear, and hardware consumables—with scheduled mini-truck dispatch citywide.',
    whatsappPrefill:
      'Hi Minute Materials, I want a bulk/contractor quotation for delivery in Hyderabad. Project area & material list / BOQ:',
    catalogCategory: 'all',
    catalogCtaLabel: 'Check Standard Catalog SKUs',
    schemaKind: 'BulkService',
    schemaServiceType: 'B2B Bulk Plumbing, Electrical & Hardware Supply',
    metrics: [
      { value: 'All Hyderabad', label: 'Citywide Mini-Truck Supply', highlight: 'amber' },
      { value: 'Trade Rates', label: 'Bundle & Carton Wholesale', highlight: 'emerald' },
      { value: 'WhatsApp BOQ', label: 'Fast Slip & PDF Quotations', highlight: 'slate' },
      { value: 'GST Invoice', label: 'Proper Billing for Projects', highlight: 'slate' },
    ],
    sectionsHeading: 'What We Supply in Bulk for Apartments, Villas & Commercial Sites',
    sectionsSubheading:
      'From slab-stage conduit drops to final-stage switches and valves—one consolidated supply partner keeps every floor moving on time.',
    highlights: [
      {
        title: 'Full-Building Plumbing Packages',
        brands: 'Ashirvad · Sudhakar · Cera',
        details:
          'Bulk bundles of 10ft/3m CPVC (SDR-11/13.5), uPVC (Sch 40/80), and SWR drainage stacks, plus floor-wise brass transition fittings, gate valves, and sanitaryware.',
        specs: 'Stage-wise dispatch: Shaft/Riser · Bathroom Rough-In · Finishing',
      },
      {
        title: 'Project Electrical Wire & Switchgear Lots',
        brands: 'Polycab · Anchor Penta · Maru',
        details:
          'Master cartons of 90m FRLS copper coils, bulk modular switch & socket sets, MCB/RCCB distribution boards, and full-floor rigid conduit bundles.',
        specs: 'Sealed manufacturer batch consistency across every flat',
      },
      {
        title: 'Site Hardware & Consumable Refills',
        brands: 'Trade-Grade Boxes',
        details:
          'Carton quantities of anchor fasteners, drywall screws, diamond cutting blades, SDS bits, silicone sealants, Teflon tapes, and solvent cements.',
        specs: 'Weekly or milestone-based replenishment schedules',
      },
      {
        title: 'Apartment Maintenance & RWA Contracts',
        brands: 'Multi-Brand One Invoice',
        details:
          'Recurring monthly maintenance stock for gated communities, hospitals, schools, and hostels—combining spare valves, breakers, switches, and tools.',
        specs: 'Dedicated supervisor on +91 83328 69926',
      },
    ],
    scenariosHeading: 'Frictionless B2B Ordering — Zero Portals or Logins',
    scenarios: [
      {
        title: 'Send BOQ, PDF, Excel or Handwritten Slip on WhatsApp',
        description:
          'No lengthy vendor onboarding forms. Message your rough notebook photo, PDF list, or site engineer’s text breakdown directly to +91 83328 69926 (or email minutematerials@gmail.com).',
      },
      {
        title: 'Receive Clear Wholesale Line-Item Quote',
        description:
          'Our trade desk confirms live brand availability (Ashirvad, Sudhakar, Polycab, Anchor), pipe SDR/schedule specs, and bundled transport cost for your exact Hyderabad site pin code.',
      },
      {
        title: 'Phased Mini-Truck Delivery + Express Gap-Fills',
        description:
          'Heavy bulk loads arrive on scheduled mini-trucks anywhere across Hyderabad. If your site is within 5 km of LB Nagar, missing mid-shift extras are topped up in 15–30 minutes by bike.',
      },
    ],
    areasHeading: 'Areas We Serve Across Hyderabad',
    areasExpressCopy:
      'Priority 15–30 minute express gap-fill delivery within 5 km of our Chinthalkunta Check Post / LB Nagar hub: Chinthalkunta, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
    areasBulkCopy:
      'Full Hyderabad bulk coverage: we deliver bulk plumbing, electrical, and hardware loads to Gachibowli, Kondapur, Madhapur, Kukatpally, Miyapur, Manikonda, Banjara Hills, Jubilee Hills, Secunderabad, Begumpet, Shamshabad, Adibatla, Pocharam, Kompally, Attapur, Mehdipatnam, and every surrounding construction corridor.',
    trustHeading: 'Why Builders & Contractors Consolidate with Minute Materials',
    trustBullets: [
      'One WhatsApp thread for plumbing, electrical, and hardware—no juggling three separate wholesale shops.',
      '100% authorized distributor stock with clear itemized GST billing for builder accounts and audits.',
      'Fast morning dispatch starting 6:00 AM IST so unloading wraps up before city traffic peaks.',
      'Dedicated human trade desk (+91 83328 69926) ready for revision changes and phased site releases.',
    ],
    faqs: [
      {
        question: 'Which areas of Hyderabad do you cover for bulk orders?',
        answer:
          'We supply bulk plumbing, electrical, and hardware orders across every area in Hyderabad—including East Hyderabad, Secunderabad, Central Hyderabad, West/IT corridors (Gachibowli, Kondapur, Kukatpally, Manikonda), and outer growth corridors like Shamshabad, Adibatla, and Pocharam.',
      },
      {
        question: 'How do I get a wholesale quote for my building BOQ?',
        answer:
          'Send your Excel/PDF BOQ, typed item list, or handwritten slip photo on WhatsApp (+91 83328 69926) or email minutematerials@gmail.com with your project location and preferred brands (e.g., Ashirvad, Sudhakar, Polycab, Anchor). Our trade desk responds promptly with line-item pricing.',
      },
      {
        question: 'Can bulk materials be delivered in phased batches instead of all at once?',
        answer:
          'Yes. Most apartment and villa projects prefer phased deliveries (conduit/slab stage, shaft/plumbing rough-in, and finishing switches/valves). Share your milestone schedule and we dispatch batch-by-batch as site storage permits.',
      },
    ],
  },
];

export const SEO_LANDING_MAP: Record<SeoLandingSlug, SeoLandingPageData> =
  SEO_LANDING_PAGES.reduce((acc, item) => {
    acc[item.slug] = item;
    return acc;
  }, {} as Record<SeoLandingSlug, SeoLandingPageData>);

export function getSeoLandingBySlug(slug: string): SeoLandingPageData | null {
  const clean = (slug || '').toLowerCase().replace(/^\/+|\/+$/g, '') as SeoLandingSlug;
  return SEO_LANDING_MAP[clean] || null;
}

export function resolveSeoLandingFromPath(pathname: string): SeoLandingSlug | null {
  const clean = (pathname || '').toLowerCase().replace(/^\/+|\/+$/g, '');
  if (clean in SEO_LANDING_MAP) {
    return clean as SeoLandingSlug;
  }
  return null;
}

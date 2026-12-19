export interface DeliveryZoneSku {
  label: string;
  brand: string;
  category: 'plumbing' | 'electrical' | 'tools';
  searchQuery: string;
  note: string;
}

export interface DeliveryZone {
  slug: string;
  name: string;
  shortTitle: string;
  distanceKm: string;
  etaWindow: string;
  pincodes: string[];
  routeCorridor: string;
  metaTitle: string;
  metaDescription: string;
  heroSummary: string;
  landmarks: string[];
  bikeDispatchNote: string;
  miniTruckNote: string;
  pipeTransportRule: string;
  localInsight: string;
  popularSkus: DeliveryZoneSku[];
}

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    slug: 'lb-nagar',
    name: 'LB Nagar',
    shortTitle: 'LB Nagar Ring Road',
    distanceKm: '1.8 km',
    etaWindow: '10–18 minutes',
    pincodes: ['500074', '500035'],
    routeCorridor: 'NH-65 & Inner Ring Road Junction',
    metaTitle: 'Plumbing & Electrical Delivery in LB Nagar | 10–18 Min',
    metaDescription:
      'Express 10–18 minute plumbing pipes, electrical wires, switches & hardware delivery across LB Nagar (500074). Order online or via WhatsApp slip.',
    heroSummary:
      'LB Nagar is our primary express zone, served directly from the Chinthalkunta / LB Nagar Ring Road hub just 1.8 km away. Two-wheeler riders reach residential lanes, commercial complexes, and metro-side renovation sites in 10 to 18 minutes daily from 6:00 AM to 11:00 PM.',
    landmarks: [
      'LB Nagar Metro Station & Crossroads',
      'Chinthalkunta Junction',
      'Central Commercial Complex & Kamineni Road',
      'L.B. Nagar Inner Ring Road Service Lanes',
      'Snehapuri Colony & Shivaganga Colony',
    ],
    bikeDispatchNote:
      'All compact hardware—brass elbows, CPVC tees, solvent tins, 90m FRLS wire coils, modular switches, MCBs, and hand tools—ships immediately by two-wheeler with ₹0 advance.',
    miniTruckNote:
      'Bulk apartment orders (25+ pipe lengths, full box wire cartons, or complete bathroom sanitary sets) are loaded into a dedicated Tata Ace / mini-truck within 20 minutes and unloaded at your site gate.',
    pipeTransportRule:
      'Standard 10ft / 3m Ashirvad CPVC, UPVC, and SWR pipe bundles are transported exclusively by mini-truck or roof-rack carrier to prevent bending along busy NH-65 flyover turns. Cut pieces up to 4ft can ride on express bikes when requested.',
    localInsight:
      'Most LB Nagar emergency calls happen between 7:30 AM and 11:00 AM near Kamineni Hospital Road and Snehapuri Colony for concealed geyser line transitions, replacement MCBs, and washbasin connection pipes.',
    popularSkus: [
      {
        label: 'Ashirvad CPVC SDR-11 Pipes & Brass Elbows',
        brand: 'Ashirvad',
        category: 'plumbing',
        searchQuery: 'CPVC',
        note: '1/2" to 1-1/4" sizes for bathroom concealed hot/cold lines',
      },
      {
        label: 'FRLS Multistrand Copper Wires (90m)',
        brand: 'Polycab',
        category: 'electrical',
        searchQuery: 'wire',
        note: '1.0, 1.5, 2.5 & 4.0 sq mm coils for AC and geyser circuits',
      },
      {
        label: 'Modular Switches, Sockets & Cover Plates',
        brand: 'Anchor',
        category: 'electrical',
        searchQuery: 'switch',
        note: 'Roma / Penta modular fittings for quick flat renovations',
      },
      {
        label: 'PTFE Teflon Tape, M-Seal & Solvent Cement',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'seal',
        note: 'Essential leak-stop kits for emergency callouts',
      },
    ],
  },
  {
    slug: 'vanasthalipuram',
    name: 'Vanasthalipuram',
    shortTitle: 'Vanasthalipuram & Panama',
    distanceKm: '2.8 km',
    etaWindow: '15–22 minutes',
    pincodes: ['500070', '500074'],
    routeCorridor: 'Chinthalkunta – Panama Godown – Sushma Road',
    metaTitle: 'Plumbing & Electrical Delivery in Vanasthalipuram | 15–22 Min',
    metaDescription:
      'Get Ashirvad pipes, Sudhakar UPVC, wires, switches & tools delivered across Vanasthalipuram, Panama Godown & Sushma in 15–22 minutes.',
    heroSummary:
      'Vanasthalipuram receives dedicated loop dispatch along the Panama Godown, Sushma Crossroads, and Phase I–IV internal roads. Independent homes, duplex villas, and active G+2 builds get verified ISI plumbing and electrical stock in 15 to 22 minutes.',
    landmarks: [
      'Panama Godown Bus Stop',
      'Sushma Crossroads & Rythu Bazaar Road',
      'Vanasthalipuram NGO Colony & Phase I–IV',
      'Sachivalaya Nagar & Ganesh Temple Road',
      'Auto Nagar Industrial Perimeter',
    ],
    bikeDispatchNote:
      'Single-bag repair runs (angle valves, flush tank spares, tap washers, 16A power sockets, RCCBs, and insulation tape) dispatch via bike riders familiar with NGO Colony and Phase III cross-lanes.',
    miniTruckNote:
      'For independent house plumbing stages and borewell-to-terrace riser lines, our mini-truck drops full 10ft/3m pipe bundles, 4" SWR drainage stacks, and conduit bundles right inside narrow residential gates.',
    pipeTransportRule:
      '10ft / 3m CPVC, UPVC, and 110mm SWR pipe stacks move by mini-truck using Chinthalkunta internal bypass to avoid peak Rythu Bazaar congestion. Verify gate width above 6.5 ft for truck drop-off.',
    localInsight:
      'Duplex and independent house builds in NGO Colony and Sachivalaya Nagar frequently order overhead tank float valves, 1" UPVC column risers, and heavy-duty 30mA RCCB breakers alongside morning plumber shifts.',
    popularSkus: [
      {
        label: 'Sudhakar UPVC & SWR Drainage Pipes',
        brand: 'Sudhakar',
        category: 'plumbing',
        searchQuery: 'UPVC',
        note: 'Overhead tank cold-water risers and 4" rainwater drops',
      },
      {
        label: 'Brass MTA / FTA Transitions & Ball Valves',
        brand: 'Ashirvad',
        category: 'plumbing',
        searchQuery: 'brass',
        note: 'Heavy-duty threaded adapters for villa terrace manifolds',
      },
      {
        label: 'SPN / TPN Distribution Boxes & MCBs',
        brand: 'Anchor',
        category: 'electrical',
        searchQuery: 'MCB',
        note: '6A–63A C-Curve breakers and 30mA RCCBs for borewell protection',
      },
      {
        label: 'POP Screws, Wall Plugs & Cable Clips',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'screws',
        note: 'Box packs for false-ceiling and surface casing installations',
      },
    ],
  },
  {
    slug: 'hastinapuram',
    name: 'Hastinapuram',
    shortTitle: 'Hastinapuram & BN Reddy Belt',
    distanceKm: '3.1 km',
    etaWindow: '15–25 minutes',
    pincodes: ['500079', '500070'],
    routeCorridor: 'Sagar Ring Road – Bairamalguda – Hastinapuram',
    metaTitle: 'Plumbing & Electrical Delivery in Hastinapuram | 15–25 Min',
    metaDescription:
      'Fast 15–25 minute plumbing pipes, electrical cables, MCBs & hardware delivery to Hastinapuram, BN Reddy Nagar & Sagar Ring Road.',
    heroSummary:
      'Covering Hastinapuram, BN Reddy Nagar, and the Sagar Ring Road residential stretch, our southern rider route cuts through Bairamalguda to deliver hardware, CPVC fittings, and copper wiring in 15 to 25 minutes.',
    landmarks: [
      'Hastinapuram South & Central Colonies',
      'BN Reddy Nagar Main Road',
      'Sagar Ring Road Junction',
      'Bairamalguda Flyover Approach',
      'Jillelaguda & Meerpet Link Road',
    ],
    bikeDispatchNote:
      'Urgent shortfall orders—extra PVC bends, brass extension nipples, 2-way switches, LED drivers, drill bits, and cutting wheels—ride directly by two-wheeler to keep masonry and tiling crews moving.',
    miniTruckNote:
      'Multi-floor apartment construction along BN Reddy Nagar and Hastinapuram South gets scheduled mini-truck drops for full conduit bundles, 20-length pipe orders, and sanitaryware cartons.',
    pipeTransportRule:
      'All 10ft / 3m rigid PVC electrical conduits and CPVC/UPVC water pipes are strapped flat on mini-trucks to avoid mid-pipe sagging over Sagar Ring Road speed breakers.',
    localInsight:
      'Contractors across Hastinapuram and BN Reddy Nagar commonly pair morning electrical chasing orders (4" diamond wall-chasing blades, 20mm/25mm heavy conduits, concealed metal boxes) with same-trip afternoon plumbing solvent refills.',
    popularSkus: [
      {
        label: 'Rigid PVC Electrical Conduits & Flexible Pipes',
        brand: 'Maru',
        category: 'electrical',
        searchQuery: 'conduit',
        note: '20mm & 25mm heavy-gauge slab and wall-chasing conduits',
      },
      {
        label: 'Diamond Wall-Chasing & Cut-Off Blades',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'blade',
        note: '4" masonry tile wheels and SDS-Plus hammer drill bits',
      },
      {
        label: 'CPVC Diverter Fittings & Concealed Valves',
        brand: 'Ashirvad',
        category: 'plumbing',
        searchQuery: 'valve',
        note: 'Pre-tiling pressure-test ready bathroom assemblies',
      },
      {
        label: '4.0 sq mm & 2.5 sq mm Power Wiring Coils',
        brand: 'Polycab',
        category: 'electrical',
        searchQuery: 'sq mm',
        note: 'Dedicated AC, kitchen, and geyser home-run feeders',
      },
    ],
  },
  {
    slug: 'nagole',
    name: 'Nagole',
    shortTitle: 'Nagole & Alkapuri Colony',
    distanceKm: '4.5 km',
    etaWindow: '18–28 minutes',
    pincodes: ['500068', '500039'],
    routeCorridor: 'LB Nagar Ring Road – Kamineni – Nagole Crossroads',
    metaTitle: 'Plumbing & Electrical Delivery in Nagole | 18–28 Min',
    metaDescription:
      'Order genuine ISI plumbing pipes, electrical switches, FRLS wires & hardware in Nagole & Alkapuri Colony. 18–28 min dispatch, ₹0 advance.',
    heroSummary:
      'Our northeast Ring Road dispatch lane reaches Nagole, Alkapuri Colony, and Mansoorabad in 18 to 28 minutes. Gated communities, villa layouts, and commercial showrooms along the Musi corridor get genuine ISI materials with zero online advance.',
    landmarks: [
      'Nagole Metro Station & X Roads',
      'Alkapuri Colony & Sai Baba Temple Road',
      'Mansoorabad Main Road & GSI Bandlaguda Link',
      'Snehapuri – Nagole Inner Ring Road',
      'Jaipuri Colony & Rock Town',
    ],
    bikeDispatchNote:
      'Express bikes cover gated-society security handoffs quickly for replacement washbasin waste couplings, braided connection pipes, floor drain jalis, fan regulators, and 6A/16A sockets.',
    miniTruckNote:
      'Large villa interior projects in Bandlaguda and Alkapuri Colony can book mini-truck loads for complete SWR drainage stacks, UPVC terrace manifolds, and multi-coil wiring cartons with open-box inspection at the gate.',
    pipeTransportRule:
      '10ft / 3m pipe bundles travel by mini-truck via the Inner Ring Road (never strapped lengthwise to bikes). For high-rise gated societies, inform dispatch of service-lift height so we pre-bundle appropriately.',
    localInsight:
      'Alkapuri Colony and Nagole homeowners most frequently request exact-match stainless-steel braided connection pipes, cockroach-trap floor jalis, and modular switch upgrades during evening repair windows (5:00 PM – 9:00 PM).',
    popularSkus: [
      {
        label: 'SS Braided Connection Pipes & Basin Fittings',
        brand: 'Hardware',
        category: 'plumbing',
        searchQuery: 'connection',
        note: '1/2" x 12", 18", 24" & 36" geyser and basin flex pipes',
      },
      {
        label: 'Floor Drain Jalis & Waste Pipes',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'drain',
        note: '4"x4", 5"x5" & 6"x6" cockroach-trap stainless jalis',
      },
      {
        label: 'Concealed Modular Plates & USB Sockets',
        brand: 'Anchor',
        category: 'electrical',
        searchQuery: 'socket',
        note: 'Clean-finish flat renovation switchgear & regulators',
      },
      {
        label: 'PVC Casing Patti & Insulation Tapes',
        brand: 'Maru',
        category: 'electrical',
        searchQuery: 'casing',
        note: '3/4", 1" & 1.5" surface wiring channels for office refits',
      },
    ],
  },
  {
    slug: 'kothapet',
    name: 'Kothapet',
    shortTitle: 'Kothapet & Mohan Nagar',
    distanceKm: '4.1 km',
    etaWindow: '18–28 minutes',
    pincodes: ['500035', '500060'],
    routeCorridor: 'NH-65 West – Victoria Memorial – Kothapet',
    metaTitle: 'Plumbing & Electrical Delivery in Kothapet | 18–28 Min',
    metaDescription:
      'Rapid 18–28 minute plumbing, electrical wire, switch & hardware delivery to Kothapet, Mohan Nagar & Chaitanyapuri. Pay Cash/UPI on delivery.',
    heroSummary:
      'Moving straight west along NH-65 past Victoria Memorial Metro, our Kothapet corridor serves Mohan Nagar, Chaitanyapuri, and Saroornagar in 18 to 28 minutes—ideal for busy apartment maintenance committees and retail fit-outs.',
    landmarks: [
      'Kothapet Fruit Market Road & Metro Station',
      'Mohan Nagar & Telephone Colony',
      'Victoria Memorial Metro Junction',
      'Chaitanyapuri Main Road',
      'Saroornagar Lake Approach',
    ],
    bikeDispatchNote:
      'Tight older apartment lanes around Mohan Nagar and Telephone Colony are best served by our agile two-wheeler fleet carrying brass valves, concealed flush spares, breakers, test lamps, and electrical tools.',
    miniTruckNote:
      'Full-flat remodeling orders exceeding 25 kg or containing 10ft/3m pipes dispatch by mini-truck during early morning (6:30 AM – 9:30 AM) or midday windows to clear NH-65 traffic smoothly.',
    pipeTransportRule:
      '10ft / 3m pipe bundles require mini-truck dispatch with street-level gate drop. If a Chaitanyapuri lane is under 8 ft wide, riders meet your crew at the main cross-junction for quick hand carry.',
    localInsight:
      'Apartment associations in Kothapet and Saroornagar regularly order emergency sump-pump isolation valves, 3-phase MCBs, and CPVC repair couplers for weekend plumbing shutdowns.',
    popularSkus: [
      {
        label: 'UPVC / CPVC Gate Valves & Repair Couplers',
        brand: 'Ashirvad',
        category: 'plumbing',
        searchQuery: 'coupler',
        note: 'Fast-cure riser leak repair and tank isolation valves',
      },
      {
        label: 'Heavy-Duty Pipe Wrenches & Hacksaw Frames',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'wrench',
        note: '10"–14" wrenches and bi-metal blades for old GI pipe cuts',
      },
      {
        label: 'Single-Pole & Double-Pole MCB Breakers',
        brand: 'Anchor',
        category: 'electrical',
        searchQuery: 'MCB',
        note: 'Quick-swap replacement breakers for shop and flat DBs',
      },
      {
        label: 'FRLS Copper House Wires (1.0–4.0 sq mm)',
        brand: 'Polycab',
        category: 'electrical',
        searchQuery: 'copper',
        note: 'Full 90m reels for rewiring older flats in Mohan Nagar',
      },
    ],
  },
  {
    slug: 'uppal',
    name: 'Uppal',
    shortTitle: 'Uppal & Habsiguda Link',
    distanceKm: '7.4 km',
    etaWindow: '28–42 minutes',
    pincodes: ['500039', '500092'],
    routeCorridor: 'Inner Ring Road – Nagole – Uppal Crossroads',
    metaTitle: 'Plumbing & Electrical Delivery in Uppal | 28–42 Min',
    metaDescription:
      'Express 28–42 minute delivery of Ashirvad pipes, Polycab wires, Anchor switches & hardware tools to Uppal & Boduppal link. Order via WhatsApp slip.',
    heroSummary:
      'Uppal and the surrounding Boduppal / Peerzadiguda link are covered via our extended Inner Ring Road express corridor in 28 to 42 minutes. Ideal for scheduled contractor stock runs, bulk pipe drops, and urgent commercial repairs.',
    landmarks: [
      'Uppal Crossroads & Metro Station',
      'Uppal Stadium Road & Survey of India Approach',
      'Ramanthapur & Habsiguda Link Road',
      'Boduppal & Peerzadiguda Junction',
      'Uppal Industrial Development Area (IDA)',
    ],
    bikeDispatchNote:
      'Mid-shift critical shortages—specialized brass reducers, 63A isolators, SDS masonry drill bits, silicone/epoxy putties, and solvent cement tins—dispatch immediately on express bikes along the Ring Road.',
    miniTruckNote:
      'Because Uppal sits in our extended zone, combining multiple plumbing and electrical items into one mini-truck order lowers site downtime and qualifies for bulk contractor trade pricing.',
    pipeTransportRule:
      'All 10ft / 3m CPVC, UPVC, SWR, and conduit bundles ship via mini-truck directly along the Nagole–Uppal flyover corridor. Confirm unloading point and contact phone at the site gate before dispatch.',
    localInsight:
      'Commercial fit-outs near Uppal IDA and residential sites toward Boduppal commonly submit consolidated text material lists via WhatsApp before 8:00 AM so bikes and mini-trucks arrive synced with labor shifts.',
    popularSkus: [
      {
        label: 'Industrial CPVC/UPVC Solvent Cement & Adhesives',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'cement',
        note: '50 ml, 100 ml & 250 ml tins for full-floor piping runs',
      },
      {
        label: 'Distribution Boards & 3-Phase Protection',
        brand: 'Anchor',
        category: 'electrical',
        searchQuery: 'DB',
        note: 'TPN/SPN metal enclosures and RCCB safety switches',
      },
      {
        label: 'Commercial SWR Drainage & Fittings',
        brand: 'Sudhakar',
        category: 'plumbing',
        searchQuery: 'SWR',
        note: '75mm & 110mm elbows, tees, and door-bends for multi-floor stacks',
      },
      {
        label: 'Wire Strippers, Pliers & Voltage Testers',
        brand: 'Hardware',
        category: 'tools',
        searchQuery: 'tester',
        note: 'Insulated technician hand tools ready for site dispatch',
      },
    ],
  },
];

export function getDeliveryZoneBySlug(slug: string): DeliveryZone | undefined {
  const clean = (slug || '').toLowerCase().trim().replace(/\/+$/, '');
  return DELIVERY_ZONES.find((z) => z.slug === clean);
}

export function resolveDeliveryZoneFromPath(pathname: string): string | null {
  const match = (pathname || '').match(/^\/delivery\/([^/?#]+)\/?$/i);
  if (!match || !match[1]) return null;
  const slug = match[1].toLowerCase().trim();
  return DELIVERY_ZONES.some((z) => z.slug === slug) ? slug : null;
}

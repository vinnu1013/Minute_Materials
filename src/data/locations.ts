export interface HyderabadLocation {
  slug: string;
  name: string;
  tier: 1 | 2;
  etaWindow: string;
  distanceFromHub: string;
  corridor: string;
  pincodes: string[];
  lat: number;
  lng: number;
  landmarks: string[];
  localOverview: string;
  dispatchNote: string;
  popularFocus: string;
  nearbySlugs: string[];
}

export const HYDERABAD_LOCATIONS: HyderabadLocation[] = [
  // =========================================================================
  // TIER 1: Express 15–30 Min Delivery Zone around Chinthalkunta / LB Nagar
  // =========================================================================
  {
    slug: 'chinthalkunta',
    name: 'Chinthalkunta',
    tier: 1,
    etaWindow: '10–15 min',
    distanceFromHub: '0.5–1.5 km',
    corridor: 'Chinthalkunta Check Post / NH-65',
    pincodes: ['500074'],
    lat: 17.3436,
    lng: 78.5542,
    landmarks: ['Chinthalkunta Check Post', 'Inner Ring Road Junction', 'Vijayawada Highway Stretch'],
    localOverview:
      'Located directly beside our primary dispatch warehouse at Chinthalkunta Check Post, residential apartments, workshops, and commercial complexes here receive our fastest rider and auto turnarounds.',
    dispatchNote:
      'Immediate counter pickup or 10–15 minute bike drop for fittings, wires, switches, and tools; goods autos leave continuously for 10ft/3m pipe bundles.',
    popularFocus: 'Ashirvad CPVC fittings, Polycab FRLS wire coils, Anchor Penta switch sets, and emergency valve replacements.',
    nearbySlugs: ['lb-nagar', 'vanasthalipuram', 'mansoorabad', 'hastinapuram'],
  },
  {
    slug: 'lb-nagar',
    name: 'LB Nagar',
    tier: 1,
    etaWindow: '10–18 min',
    distanceFromHub: '1.2–2.5 km',
    corridor: 'LB Nagar Crossroads / Metro Station Corridor',
    pincodes: ['500074'],
    lat: 17.3457,
    lng: 78.5522,
    landmarks: ['LB Nagar Metro Station', 'Ranga Reddy District Court Road', 'LB Nagar Ring Road Flyover'],
    localOverview:
      'As East Hyderabad’s busiest commercial and residential interchange, LB Nagar sites demand uninterrupted replenishment of concealed plumbing, modular electrical gear, and site tools.',
    dispatchNote:
      'Two-wheelers weave past crossroads traffic in 10–18 minutes; mini-trucks handle full bathroom rough-in pipe stacks and DB panel lots.',
    popularFocus: 'CPVC/uPVC pipes, MCBs, 30mA RCCBs, Anchor modular plates, and fast-moving renovation hardware.',
    nearbySlugs: ['chinthalkunta', 'kothapet', 'saroornagar', 'mansoorabad', 'dilsukhnagar'],
  },
  {
    slug: 'vanasthalipuram',
    name: 'Vanasthalipuram',
    tier: 1,
    etaWindow: '15–22 min',
    distanceFromHub: '2.0–4.0 km',
    corridor: 'Panama Godown / Auto Nagar Road',
    pincodes: ['500070'],
    lat: 17.3304,
    lng: 78.5678,
    landmarks: ['Panama Godown', 'Auto Nagar Main Road', 'Sushma Theatre Circle', 'Red Tank Area'],
    localOverview:
      'Independent houses, duplex villas, and active mid-rise apartments across Vanasthalipuram rely on our daily morning dispatch starting at 6:00 AM IST.',
    dispatchNote:
      'Bike drops reach colony lanes in 15–22 minutes; dedicated goods autos unload Ashirvad and Sudhakar 10ft bundles right at residential gates.',
    popularFocus: 'Terrace uPVC risers, SDR-11 CPVC bathroom loops, Polycab AC wiring coils, and gate valves.',
    nearbySlugs: ['chinthalkunta', 'bn-reddy-nagar', 'hastinapuram', 'hayathnagar'],
  },
  {
    slug: 'mansoorabad',
    name: 'Mansoorabad',
    tier: 1,
    etaWindow: '15–22 min',
    distanceFromHub: '2.0–3.5 km',
    corridor: 'Mansoorabad Main Road / Sahara Estate',
    pincodes: ['500068'],
    lat: 17.3502,
    lng: 78.5681,
    landmarks: ['Sahara Estate', 'GSI Colony Road', 'Mansoorabad Lake Stretch'],
    localOverview:
      'Fast-growing gated communities and multi-floor apartments around Mansoorabad and Sahara Estate order both urgent maintenance spares and stage-wise construction stock.',
    dispatchNote:
      'Direct access via NH-65 and inner roads delivers bike orders in 15–22 minutes and scheduled mini-trucks for SWR drainage bundles.',
    popularFocus: 'SWR 110 mm soil pipes, modular switches, LED batten supplies, and silicone/epoxy sealants.',
    nearbySlugs: ['lb-nagar', 'nagole', 'chinthalkunta', 'hayathnagar'],
  },
  {
    slug: 'hastinapuram',
    name: 'Hastinapuram',
    tier: 1,
    etaWindow: '15–25 min',
    distanceFromHub: '2.5–4.0 km',
    corridor: 'Nagarjuna Sagar Road / Hastinapuram South & North',
    pincodes: ['500079'],
    lat: 17.3264,
    lng: 78.5453,
    landmarks: ['Hastinapuram Crossroads', 'Sagar Road Commercial Belt', 'Omkar Nagar'],
    localOverview:
      'Heavy apartment construction and independent home upgrades along Nagarjuna Sagar Road make Hastinapuram one of our highest-volume express zones.',
    dispatchNote:
      'Quick straight-line routing via Ring Road keeps compact fittings and wire deliveries under 25 minutes daily from 6:00 AM to 11:00 PM.',
    popularFocus: 'Brass MTA/FTA fittings, CPVC solvent cement, 2.5 sq mm & 4.0 sq mm Polycab cables, and drywall screws.',
    nearbySlugs: ['chinthalkunta', 'vanasthalipuram', 'bn-reddy-nagar', 'meerpet'],
  },
  {
    slug: 'bn-reddy-nagar',
    name: 'B.N. Reddy Nagar',
    tier: 1,
    etaWindow: '18–28 min',
    distanceFromHub: '3.5–5.0 km',
    corridor: 'Nagarjuna Sagar Highway / B.N. Reddy Cheruvu',
    pincodes: ['500070'],
    lat: 17.3198,
    lng: 78.5567,
    landmarks: ['B.N. Reddy Nagar Bus Stop', 'Vanasthalipuram Connector', 'Cheruvu Katta Road'],
    localOverview:
      'Villa layouts and apartment blocks across B.N. Reddy Nagar order complete rough-in kits and fast repair spares with zero advance payment at the gate.',
    dispatchNote:
      'Express two-wheelers handle switchboard repairs and valve leaks in 18–28 minutes; mini-trucks supply bulk pipe cartons for new floors.',
    popularFocus: 'Overhead tank valves, Sudhakar SWR pipes, Maru conduits, and Anchor Penta sockets.',
    nearbySlugs: ['vanasthalipuram', 'hastinapuram', 'almasguda', 'meerpet'],
  },
  {
    slug: 'hayathnagar',
    name: 'Hayathnagar',
    tier: 1,
    etaWindow: '20–30 min',
    distanceFromHub: '4.0–5.5 km',
    corridor: 'NH-65 Vijayawada Highway Corridor',
    pincodes: ['501505'],
    lat: 17.3266,
    lng: 78.6054,
    landmarks: ['Hayathnagar Bus Depot', 'RTC Colony', 'Pedda Amberpet Approach'],
    localOverview:
      'Serving residential colonies, schools, and highway commercial projects along NH-65, Hayathnagar gets both rapid bike gap-fills and full contractor loads.',
    dispatchNote:
      'Straight NH-65 highway dispatch enables fast morning drops for early labor shifts and same-day bulk mini-truck deliveries.',
    popularFocus: 'Borewell uPVC pipes, submersible pump cable/accessories, heavy gate valves, and DB boxes.',
    nearbySlugs: ['vanasthalipuram', 'mansoorabad', 'nagole', 'chinthalkunta'],
  },
  {
    slug: 'nagole',
    name: 'Nagole',
    tier: 1,
    etaWindow: '18–28 min',
    distanceFromHub: '3.5–4.8 km',
    corridor: 'Nagole Metro / Inner Ring Road',
    pincodes: ['500068'],
    lat: 17.3712,
    lng: 78.5594,
    landmarks: ['Nagole Metro Station', 'Alkapuri X Roads', 'Musi Bridge Corridor'],
    localOverview:
      'Apartments, hospitals, and retail fit-outs around Nagole and Alkapuri count on verified genuine brands and rapid Ring Road delivery.',
    dispatchNote:
      'Bypassing inner traffic on the Ring Road lets riders reach Nagole sites in 18–28 minutes with factory-sealed electrical and plumbing items.',
    popularFocus: 'Polycab FRLS coils, C-curve MCBs, Anchor Roma/Penta switches, and CPVC concealed valves.',
    nearbySlugs: ['uppal', 'mansoorabad', 'lb-nagar', 'kothapet'],
  },
  {
    slug: 'kothapet',
    name: 'Kothapet',
    tier: 1,
    etaWindow: '16–26 min',
    distanceFromHub: '3.0–4.2 km',
    corridor: 'Chaitanyapuri / Kothapet Fruit Market Road',
    pincodes: ['500035'],
    lat: 17.3676,
    lng: 78.5413,
    landmarks: ['Victoria Memorial Metro', 'Ashtalakshmi Temple Road', 'Chaitanyapuri Junction'],
    localOverview:
      'Commercial showrooms, apartment associations, and dense residential lanes in Kothapet use our WhatsApp slip ordering for instant repair and renovation parts.',
    dispatchNote:
      'Fast two-wheeler dispatch navigates colony lanes smoothly; heavy pipe bundles arrive by compact goods auto.',
    popularFocus: 'Modular switch replacements, brass angle cocks, Teflon tapes, LED fittings, and SDS drill bits.',
    nearbySlugs: ['lb-nagar', 'dilsukhnagar', 'nagole', 'saroornagar'],
  },
  {
    slug: 'dilsukhnagar',
    name: 'Dilsukhnagar',
    tier: 1,
    etaWindow: '18–28 min',
    distanceFromHub: '3.8–5.0 km',
    corridor: 'NH-65 Metro Corridor / Dilsukhnagar Bus Depot',
    pincodes: ['500060'],
    lat: 17.3688,
    lng: 78.5247,
    landmarks: ['Dilsukhnagar Metro Station', 'Konark Theatre Lane', 'Gaddiannaram Road'],
    localOverview:
      'Hostels, coaching centers, commercial plazas, and older apartment blocks in Dilsukhnagar rely on us for quick electrical fault repairs and plumbing replacements until 11:00 PM.',
    dispatchNote:
      'Dedicated riders deliver compact switchboards, MCBs, flush internals, and valves in 18–28 minutes straight off the main highway corridor.',
    popularFocus: 'Emergency MCB/RCCB swaps, 16A power sockets, flush tank kits, bib cocks, and PVC conduit repair parts.',
    nearbySlugs: ['kothapet', 'moosarambagh', 'saroornagar', 'champapet'],
  },
  {
    slug: 'saroornagar',
    name: 'Saroornagar',
    tier: 1,
    etaWindow: '15–25 min',
    distanceFromHub: '2.5–4.0 km',
    corridor: 'Saroornagar Lake / Gaddiannaram Road',
    pincodes: ['500035'],
    lat: 17.3574,
    lng: 78.5284,
    landmarks: ['Saroornagar Indoor Stadium', 'Saroornagar Lake Road', 'HUDA Complex'],
    localOverview:
      'Established colonies and apartment rebuilds around Saroornagar lake benefit from direct Ring Road access and genuine brand guarantees.',
    dispatchNote:
      'Bikes dispatch continuously from Chinthalkunta Check Post for fast leak and wiring repairs; bulk pipe orders arrive by auto or mini-truck.',
    popularFocus: 'Ashirvad CPVC repair kits, Cera sanitaryware spares, Polycab 1.5/2.5 sq mm wire, and rawl plugs.',
    nearbySlugs: ['lb-nagar', 'karmanghat', 'dilsukhnagar', 'kothapet'],
  },
  {
    slug: 'karmanghat',
    name: 'Karmanghat',
    tier: 1,
    etaWindow: '15–25 min',
    distanceFromHub: '2.5–4.2 km',
    corridor: 'Karmanghat Hanuman Temple / Inner Ring Road',
    pincodes: ['500079'],
    lat: 17.3431,
    lng: 78.5269,
    landmarks: ['Karmanghat Hanuman Temple', 'Green Park Colony', 'Inner Ring Road Stretch'],
    localOverview:
      'Active apartment projects and renovation contractors across Karmanghat use our zero-login WhatsApp slip flow to keep crews running without hardware shop trips.',
    dispatchNote:
      'Express two-wheeler delivery reaches sites along the Ring Road in 15–25 minutes; 10ft pipes ship via mini-truck.',
    popularFocus: 'Concealed diverter fittings, CPVC/uPVC solvent cements, cutting wheels, and modular plates.',
    nearbySlugs: ['saroornagar', 'champapet', 'hastinapuram', 'lb-nagar'],
  },
  {
    slug: 'uppal',
    name: 'Uppal',
    tier: 1,
    etaWindow: '20–30 min',
    distanceFromHub: '4.5–5.5 km',
    corridor: 'Uppal Metro / Inner Ring Road North',
    pincodes: ['500039'],
    lat: 17.4058,
    lng: 78.5591,
    landmarks: ['Uppal Metro Station', 'Rajiv Gandhi Cricket Stadium Road', 'Uppal X Roads'],
    localOverview:
      'Commercial offices, IT parks, and high-rise residences along the Uppal Ring Road receive fast express top-ups as well as scheduled bulk electrical and plumbing lots.',
    dispatchNote:
      'Direct north Ring Road route brings express bike drops in 20–30 minutes and full carton loads via mini-truck.',
    popularFocus: 'Polycab power cables, SPN/TPN DB enclosures, Sudhakar SWR risers, and anchor fasteners.',
    nearbySlugs: ['nagole', 'tarnaka', 'mansoorabad', 'ecil'],
  },
  {
    slug: 'moosarambagh',
    name: 'Moosarambagh',
    tier: 1,
    etaWindow: '20–30 min',
    distanceFromHub: '4.5–5.5 km',
    corridor: 'Moosarambagh Metro / Malakpet Link',
    pincodes: ['500036'],
    lat: 17.3728,
    lng: 78.5136,
    landmarks: ['Moosarambagh Metro Station', 'TV Tower Road', 'Saleem Nagar Stretch'],
    localOverview:
      'Dense residential apartments and retail shops around Moosarambagh depend on our evening-friendly dispatch for urgent electrical faults and plumbing leaks.',
    dispatchNote:
      'Fast two-wheeler routing across NH-65 connects our hub to Moosarambagh in 20–30 minutes.',
    popularFocus: 'Modular switches, fault-replacement breakers, flexible drain hoses, and silicone sealants.',
    nearbySlugs: ['dilsukhnagar', 'kothapet', 'champapet', 'saroornagar'],
  },
  {
    slug: 'champapet',
    name: 'Champapet',
    tier: 1,
    etaWindow: '18–28 min',
    distanceFromHub: '3.5–4.8 km',
    corridor: 'IS Sadan / Champapet Crossroads',
    pincodes: ['500059'],
    lat: 17.3452,
    lng: 78.5128,
    landmarks: ['Champapet X Roads', 'IS Sadan Junction', 'Owaisi Hospital Connector'],
    localOverview:
      'Homes, clinics, and commercial interiors in Champapet order everyday plumbing hardware, wires, and on-demand technician visits with zero login.',
    dispatchNote:
      'Inner Ring Road access keeps express bike drops under 28 minutes and accommodates scheduled goods auto deliveries.',
    popularFocus: 'Angle valves, Teflon tape, M-Seal, Anchor Penta switches, and electrical insulation tapes.',
    nearbySlugs: ['karmanghat', 'saroornagar', 'meerpet', 'dilsukhnagar'],
  },
  {
    slug: 'meerpet',
    name: 'Meerpet',
    tier: 1,
    etaWindow: '18–28 min',
    distanceFromHub: '3.5–5.0 km',
    corridor: 'Meerpet Lake / Badangpet Link Road',
    pincodes: ['500097'],
    lat: 17.3264,
    lng: 78.5245,
    landmarks: ['Meerpet Municipal Office Road', 'Jillelaguda', 'TKR College Road'],
    localOverview:
      'High residential build activity around Meerpet and Jillelaguda makes it a prime hub for bulk pipe bundles and mid-shift bike refills.',
    dispatchNote:
      'Riders cut across Hastinapuram-Meerpet connectors in 18–28 minutes; full house rough-in bundles dispatch via mini-truck.',
    popularFocus: 'Ashirvad SDR-11 CPVC pipes, SWR bends & traps, Maru conduits, and POP drywall screws.',
    nearbySlugs: ['hastinapuram', 'almasguda', 'bn-reddy-nagar', 'karmanghat'],
  },
  {
    slug: 'almasguda',
    name: 'Almasguda',
    tier: 1,
    etaWindow: '20–30 min',
    distanceFromHub: '4.2–5.8 km',
    corridor: 'Badangpet / Almasguda Villa Corridor',
    pincodes: ['500058'],
    lat: 17.3088,
    lng: 78.5326,
    landmarks: ['Almasguda Main Road', 'Badangpet Junction', 'Gurramguda Approach'],
    localOverview:
      'New villa colonies and plotted developments in Almasguda rely on our trade pricing and reliable morning material dispatches.',
    dispatchNote:
      'Compact orders reach Almasguda sites in 20–30 minutes; dedicated mini-trucks bring bulk plumbing stacks and wiring cartons.',
    popularFocus: 'Full villa plumbing rough-in sets, borewell risers, earthing wires, and heavy-duty fasteners.',
    nearbySlugs: ['meerpet', 'bn-reddy-nagar', 'hastinapuram', 'vanasthalipuram'],
  },

  // =========================================================================
  // TIER 2: Hyderabad-Wide Same-Day Bulk & Project Delivery Zone
  // =========================================================================
  {
    slug: 'madhapur',
    name: 'Madhapur',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '21–24 km',
    corridor: 'HITEC City / Durgam Cheruvu / West Hyderabad',
    pincodes: ['500081'],
    lat: 17.4483,
    lng: 78.3915,
    landmarks: ['Mindspace Junction', 'Ayyappa Society', 'Image Hospital Road'],
    localOverview:
      'Commercial office interiors, coliving residences, and apartment projects in Madhapur source consolidated bulk plumbing, electrical, and hardware shipments on wholesale trade pricing.',
    dispatchNote:
      'Scheduled same-day or next-morning mini-truck delivery directly to project basements and unloading bays across Madhapur.',
    popularFocus: 'Master cartons of Polycab FRLS wire, Anchor modular sets, commercial CPVC stacks, and box-pack fasteners.',
    nearbySlugs: ['gachibowli', 'kondapur', 'jubilee-hills', 'manikonda'],
  },
  {
    slug: 'gachibowli',
    name: 'Gachibowli',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '24–27 km',
    corridor: 'ORR Exit / IT Corridor West',
    pincodes: ['500032'],
    lat: 17.4401,
    lng: 78.3489,
    landmarks: ['Gachibowli Flyover', 'Bio-Diversity Junction', 'TNGOs Colony'],
    localOverview:
      'High-rise towers, gated communities, and corporate fit-out contractors in Gachibowli order stage-wise bulk MEP supplies with itemized GST invoicing.',
    dispatchNote:
      'Direct Outer Ring Road (ORR) mini-truck transport from LB Nagar avoids city bottlenecks for morning site unloading.',
    popularFocus: 'Bulk Ashirvad/Sudhakar SWR & CPVC risers, FRLS feeder cables, TPN distribution boards, and site consumables.',
    nearbySlugs: ['financial-district', 'kondapur', 'madhapur', 'manikonda'],
  },
  {
    slug: 'kondapur',
    name: 'Kondapur',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '23–26 km',
    corridor: 'Kothaguda / Botanical Garden Road',
    pincodes: ['500084'],
    lat: 17.4622,
    lng: 78.3568,
    landmarks: ['Kothaguda Junction', 'Botanical Garden Road', 'RTA Kondapur'],
    localOverview:
      'Rapid apartment finishing and villa renovations across Kondapur depend on our reliable batch-consistent electrical switches, wires, and plumbing fittings.',
    dispatchNote:
      'Same-day scheduled mini-truck dispatch with WhatsApp BOQ verification and clear trade quotations.',
    popularFocus: 'Floor-wise Anchor Penta/Roma kits, Polycab 90m cartons, CPVC bathroom fittings, and SDS/cutting blades.',
    nearbySlugs: ['madhapur', 'gachibowli', 'miyapur', 'kukatpally'],
  },
  {
    slug: 'kukatpally',
    name: 'Kukatpally',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '20–23 km',
    corridor: 'NH-65 / KPHB Colony',
    pincodes: ['500072'],
    lat: 17.4849,
    lng: 78.4138,
    landmarks: ['KPHB Metro', 'JNTU Crossroads', 'Kukatpally Housing Board'],
    localOverview:
      'Apartment redevelopment builders, hostels, and retail contractors across Kukatpally and KPHB consolidate bulk plumbing and electrical orders in one WhatsApp thread.',
    dispatchNote:
      'Mini-truck and goods auto fleet handles carton-pack electrical lots and 10ft/3m pipe bundles straight to site.',
    popularFocus: 'Bulk uPVC/CPVC pipe bundles, FRLS copper wire boxes, MCB/RCCB arrays, and hardware box refills.',
    nearbySlugs: ['miyapur', 'kondapur', 'ameerpet', 'kompally'],
  },
  {
    slug: 'banjara-hills',
    name: 'Banjara Hills',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '14–17 km',
    corridor: 'Road No. 1 to Road No. 14 / Central Hyderabad',
    pincodes: ['500034'],
    lat: 17.4126,
    lng: 78.4482,
    landmarks: ['GVK One Area', 'KBR Park Perimeter', 'Road No. 12 Junction'],
    localOverview:
      'Luxury residences, clinics, restaurants, and boutique interior projects in Banjara Hills source 100% genuine sealed plumbing and electrical brands for zero rework.',
    dispatchNote:
      'Timely early-morning mini-truck delivery wraps up unloading before daytime peak traffic restrictions.',
    popularFocus: 'Heavy brass CPVC fittings, concealed valves, Polycab FRLS coils, Anchor modular switches, and sealants.',
    nearbySlugs: ['jubilee-hills', 'begumpet', 'ameerpet', 'mehdipatnam'],
  },
  {
    slug: 'jubilee-hills',
    name: 'Jubilee Hills',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '16–19 km',
    corridor: 'Jubilee Hills Check Post / Road No. 36 & 45',
    pincodes: ['500033'],
    lat: 17.4326,
    lng: 78.4071,
    landmarks: ['Jubilee Hills Check Post', 'Peddamma Temple Road', 'Film Nagar Link'],
    localOverview:
      'Architects and bungalow contractors in Jubilee Hills order curated, batch-matched plumbing stacks, wiring cartons, and modular switch schedules with full GST billing.',
    dispatchNote:
      'Scheduled morning dispatch by covered mini-truck ensures damage-free unloading of modular plates and long pipes.',
    popularFocus: 'Ashirvad SDR-11 pressure lines, Cera spares, Polycab 4.0/6.0 sq mm AC/feeder coils, and brass transition fittings.',
    nearbySlugs: ['banjara-hills', 'madhapur', 'manikonda', 'begumpet'],
  },
  {
    slug: 'secunderabad',
    name: 'Secunderabad',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '13–16 km',
    corridor: 'Paradise / RP Road / East Marredpally',
    pincodes: ['500003', '500026'],
    lat: 17.4399,
    lng: 78.4983,
    landmarks: ['Paradise Circle', 'Secunderabad Railway Station', 'Clock Tower Stretch'],
    localOverview:
      'Institutional buildings, hostels, commercial complexes, and renovation teams across Secunderabad use our bulk trade desk for single-invoice multi-brand supply.',
    dispatchNote:
      'Same-day mini-truck runs connect East Hyderabad hub to Secunderabad sites for scheduled bulk releases.',
    popularFocus: 'Multi-floor SWR drainage stacks, armored/FRLS cables, switchgear panels, and maintenance fasteners.',
    nearbySlugs: ['tarnaka', 'begumpet', 'sainikpuri', 'ecil'],
  },
  {
    slug: 'miyapur',
    name: 'Miyapur',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '25–28 km',
    corridor: 'Miyapur Metro / Bollaram Road',
    pincodes: ['500049'],
    lat: 17.4969,
    lng: 78.3548,
    landmarks: ['Miyapur X Roads', 'Allwyn Colony Road', 'Madinaguda Approach'],
    localOverview:
      'Large residential townships and multi-tower projects in Miyapur source bulk pipe bundles, conduits, and electrical cartons on milestone delivery schedules.',
    dispatchNote:
      'Direct highway/ORR dispatch brings bulk contractor loads on pre-confirmed arrival slots.',
    popularFocus: 'Ashirvad & Sudhakar 10ft bundles, Maru slab conduits, Polycab wire cartons, and box drywall screws.',
    nearbySlugs: ['kukatpally', 'kondapur', 'kompally', 'gachibowli'],
  },
  {
    slug: 'attapur',
    name: 'Attapur',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '13–16 km',
    corridor: 'PVNR Expressway / Mehdipatnam Link',
    pincodes: ['500048'],
    lat: 17.3676,
    lng: 78.4281,
    landmarks: ['Attapur Pillar 143', 'Inner Ring Road South', 'Upperpally'],
    localOverview:
      'Apartment builders and commercial complexes along the PVNR Expressway corridor receive rapid trade quotations and consolidated bulk vehicle drops.',
    dispatchNote:
      'Southern Inner Ring Road routing connects our LB Nagar warehouse directly to Attapur sites.',
    popularFocus: 'CPVC/SWR plumbing packages, Polycab residential wiring lots, Anchor modular boxes, and valves.',
    nearbySlugs: ['mehdipatnam', 'rajendranagar', 'banjara-hills', 'shamshabad'],
  },
  {
    slug: 'mehdipatnam',
    name: 'Mehdipatnam',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '13–16 km',
    corridor: 'PVNR Expressway / Rethibowli',
    pincodes: ['500028'],
    lat: 17.395,
    lng: 78.4401,
    landmarks: ['Rethibowli Junction', 'PVNR Pillar 1', 'Tolichowki Road'],
    localOverview:
      'Serving residential rebuilds, clinics, and commercial interiors across Mehdipatnam and Tolichowki with verified ISI brands and clear bulk billing.',
    dispatchNote:
      'Same-day mini-truck delivery scheduled around site unloading windows.',
    popularFocus: 'Replacement risers, modular switch plates, RCCB safety breakers, and plumbing sealants.',
    nearbySlugs: ['attapur', 'banjara-hills', 'manikonda', 'rajendranagar'],
  },
  {
    slug: 'begumpet',
    name: 'Begumpet',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '14–16 km',
    corridor: 'SP Road / Begumpet Flyover',
    pincodes: ['500016'],
    lat: 17.4447,
    lng: 78.4664,
    landmarks: ['Prakash Nagar Metro', 'Begumpet Airport Road', 'Greenlands'],
    localOverview:
      'Corporate offices, hospitals, and hotel facility teams in Begumpet order recurring maintenance stock and full project electrical/plumbing packages.',
    dispatchNote:
      'Early-morning or late-evening bulk vehicle drops keep commercial sites uninterrupted.',
    popularFocus: 'Commercial switchgear, DB boxes, brass valve sets, LED accessories, and anchor fasteners.',
    nearbySlugs: ['ameerpet', 'secunderabad', 'banjara-hills', 'tarnaka'],
  },
  {
    slug: 'ameerpet',
    name: 'Ameerpet',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '14–17 km',
    corridor: 'NH-65 Central / SR Nagar',
    pincodes: ['500016', '500038'],
    lat: 17.4375,
    lng: 78.4483,
    landmarks: ['Ameerpet Metro Interchange', 'Maitrivanam', 'SR Nagar'],
    localOverview:
      'Commercial buildings, hostels, and renovation teams across Ameerpet source bulk electrical distribution gear, plumbing spares, and contractor consumables.',
    dispatchNote:
      'Same-day bulk dispatch with WhatsApp quote confirmation and GST billing.',
    popularFocus: 'Heavy-duty MCBs, 16A/20A socket grids, flush internals, Teflon tape boxes, and cable ties.',
    nearbySlugs: ['begumpet', 'banjara-hills', 'kukatpally', 'secunderabad'],
  },
  {
    slug: 'tarnaka',
    name: 'Tarnaka',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '10–12 km',
    corridor: 'Tarnaka Metro / Habsiguda',
    pincodes: ['500007', '500017'],
    lat: 17.4278,
    lng: 78.5326,
    landmarks: ['Tarnaka Crossroads', 'Osmania University Road', 'Habsiguda'],
    localOverview:
      'Just up the corridor from Uppal, Tarnaka and Habsiguda sites enjoy short turnaround times for bulk plumbing stacks, wires, and apartment maintenance orders.',
    dispatchNote:
      'Quick same-day mini-truck delivery north from our LB Nagar hub via Uppal Ring Road.',
    popularFocus: 'Ashirvad CPVC risers, Polycab FRLS cartons, modular switches, and bathroom renovation kits.',
    nearbySlugs: ['uppal', 'secunderabad', 'sainikpuri', 'ecil'],
  },
  {
    slug: 'sainikpuri',
    name: 'Sainikpuri',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '15–18 km',
    corridor: 'AS Rao Nagar / Kapra',
    pincodes: ['500094'],
    lat: 17.4848,
    lng: 78.5453,
    landmarks: ['Sainikpuri X Roads', 'AS Rao Nagar Circle', 'Yapral Approach'],
    localOverview:
      'Independent bungalows, villa renovations, and cafes across Sainikpuri and AS Rao Nagar order full-stage plumbing and electrical bundles at wholesale rates.',
    dispatchNote:
      'Same-day scheduled mini-truck transport directly through the Uppal–ECIL corridor.',
    popularFocus: 'SDR-11 CPVC bathroom loops, overhead tank uPVC lines, Anchor Roma/Penta switches, and tools.',
    nearbySlugs: ['ecil', 'tarnaka', 'secunderabad', 'kompally'],
  },
  {
    slug: 'ecil',
    name: 'ECIL',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '13–16 km',
    corridor: 'ECIL Crossroads / Moula Ali / Cherlapally',
    pincodes: ['500062'],
    lat: 17.4698,
    lng: 78.5673,
    landmarks: ['ECIL X Roads', 'Radhika Theatre', 'Cherlapally Industrial Belt'],
    localOverview:
      'Industrial sheds, fabrication units, and growing residential blocks near ECIL and Cherlapally source bulk pipes, heavy switchgear, and hardware consumables.',
    dispatchNote:
      'Same-day mini-truck supply with proper GST documentation for factory and contractor accounts.',
    popularFocus: 'Industrial PVC conduits, 4.0/6.0 sq mm cables, gate valves, cutting wheels, and anchor bolts.',
    nearbySlugs: ['sainikpuri', 'uppal', 'tarnaka', 'kompally'],
  },
  {
    slug: 'kompally',
    name: 'Kompally',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '24–28 km',
    corridor: 'NH-44 North Hyderabad Corridor',
    pincodes: ['500014', '500100'],
    lat: 17.5364,
    lng: 78.4844,
    landmarks: ['Suchitra Junction', 'Kompally Highway Belt', 'Dulapally Road'],
    localOverview:
      'Rapidly expanding villa communities and commercial complexes along NH-44 in Kompally consolidate phased bulk orders for plumbing and electrical rough-in.',
    dispatchNote:
      'Scheduled mini-truck runs via ORR/NH-44 deliver full pipe bundles and wire master cartons.',
    popularFocus: 'Complete villa CPVC/SWR kits, Polycab coil pallets, DB enclosures, and fastener cartons.',
    nearbySlugs: ['secunderabad', 'sainikpuri', 'ecil', 'kukatpally'],
  },
  {
    slug: 'shamshabad',
    name: 'Shamshabad',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '20–24 km',
    corridor: 'RGIA Airport / ORR South Corridor',
    pincodes: ['501218'],
    lat: 17.2403,
    lng: 78.4294,
    landmarks: ['RGIA Approach Road', 'Shamshabad Town', 'Fab City / Maheswaram Link'],
    localOverview:
      'Warehouses, logistics parks, farmhouses, and residential projects near Shamshabad order bulk borewell, plumbing, electrical, and hardware packages.',
    dispatchNote:
      'Direct ORR south mini-truck dispatch delivers full site loads on pre-confirmed arrival times.',
    popularFocus: 'uPVC Schedule 80 lines, SWR stacks, armored/FRLS cables, heavy clamps, and site tools.',
    nearbySlugs: ['rajendranagar', 'attapur', 'almasguda', 'bn-reddy-nagar'],
  },
  {
    slug: 'rajendranagar',
    name: 'Rajendranagar',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '16–20 km',
    corridor: 'PVNR Expressway / Budvel / Kismatpur',
    pincodes: ['500030'],
    lat: 17.3264,
    lng: 78.4041,
    landmarks: ['Rajendranagar X Roads', 'Kismatpur Road', 'Budvel Hub'],
    localOverview:
      'Emerging gated villa enclaves and high-rise developments across Rajendranagar and Kismatpur use our wholesale BOQ desk for consistent multi-brand deliveries.',
    dispatchNote:
      'Scheduled mini-truck access via ORR/PVNR Expressway supports morning bulk unloading.',
    popularFocus: 'Ashirvad CPVC/uPVC stacks, Maru conduits, Polycab wire boxes, and Anchor modular kits.',
    nearbySlugs: ['attapur', 'shamshabad', 'financial-district', 'mehdipatnam'],
  },
  {
    slug: 'financial-district',
    name: 'Financial District',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '27–31 km',
    corridor: 'Nanakramguda / Kokapet / Neopolis ORR',
    pincodes: ['500032'],
    lat: 17.4193,
    lng: 78.3422,
    landmarks: ['Nanakramguda Junction', 'WaveRock Road', 'Kokapet Neopolis Link'],
    localOverview:
      'Commercial towers, luxury high-rises, and large interior fit-out teams in Nanakramguda and Kokapet source bulk MEP material packages with GST billing.',
    dispatchNote:
      'Direct ORR transport bypasses central traffic for reliable bulk mini-truck drops.',
    popularFocus: 'High-volume FRLS cables, switchgear panels, Schedule 80 plumbing manifolds, and anchor fasteners.',
    nearbySlugs: ['gachibowli', 'manikonda', 'rajendranagar', 'madhapur'],
  },
  {
    slug: 'manikonda',
    name: 'Manikonda',
    tier: 2,
    etaWindow: 'Same-Day Bulk',
    distanceFromHub: '20–24 km',
    corridor: 'Puppalaguda / Alkapur Township / Raidurgam',
    pincodes: ['500089'],
    lat: 17.4055,
    lng: 78.3886,
    landmarks: ['Lanco Hills Road', 'Alkapur Township', 'Puppalaguda'],
    localOverview:
      'Dense residential apartment growth in Manikonda and Puppalaguda drives steady bulk orders for finishing-stage switches, bathroom plumbing, and contractor hardware.',
    dispatchNote:
      'Same-day mini-truck delivery with direct WhatsApp BOQ quoting and transparent itemized bills.',
    popularFocus: 'Anchor Penta/Roma flat packs, Polycab 90m wire coils, CPVC valve sets, and silicone/grout consumables.',
    nearbySlugs: ['financial-district', 'gachibowli', 'jubilee-hills', 'mehdipatnam'],
  },
];

export const LOCATION_MAP: Record<string, HyderabadLocation> = HYDERABAD_LOCATIONS.reduce(
  (acc, loc) => {
    acc[loc.slug] = loc;
    return acc;
  },
  {} as Record<string, HyderabadLocation>
);

export const TIER_1_LOCATIONS = HYDERABAD_LOCATIONS.filter((l) => l.tier === 1);
export const TIER_2_LOCATIONS = HYDERABAD_LOCATIONS.filter((l) => l.tier === 2);

export function getLocationBySlug(slug: string): HyderabadLocation | null {
  const clean = (slug || '').toLowerCase().replace(/^\/+|\/+$/g, '');
  return LOCATION_MAP[clean] || null;
}

export function resolveLocationFromPath(pathname: string): string | null {
  const match = (pathname || '').match(/^\/locations\/([a-z0-9-]+)\/?$/i);
  if (!match || !match[1]) return null;
  const slug = match[1].toLowerCase();
  return LOCATION_MAP[slug] ? slug : null;
}

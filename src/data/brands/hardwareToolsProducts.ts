import { Product } from '../../types';
import { singleProduct, multiSizeProduct } from '../../admin/productHelpers';

/**
 * Hardware & Tools catalog products (42 product groups across Technician Hand Tools,
 * Fasteners & Anchors, Blades & Drill Bits, Electrical Hardware, Plumbing Hardware,
 * and Sealants & Civil).
 */
export const HARDWARE_TOOLS_PRODUCTS: Product[] = [
  // ==========================================================================
  // 1. TECHNICIAN HAND TOOLS
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-neon-line-voltage-tester',
    baseName: 'Neon Line Voltage Tester',
    category: 'tools',
    subcategory: 'Testers',
    brand: 'Minute Hardware',
    unit: 'piece',
    popular: true,
    image: '/products/hardware-tools/neon-line-voltage-tester.webp',
    description:
      'Neon line voltage phase tester screwdriver for AC live wire detection. Search terms: tester, teste, line tester, phase tester.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Voltage Range': '100V – 500V AC',
      'Application': 'Electrical phase & live circuit testing',
    },
    sizes: [
      { size: '140 mm (500V)', price: 10 },
      { size: 'Heavy-Duty Insulated', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-short-stubby-screwdriver',
    name: 'Short / Stubby Screwdriver (1.5" – 2" Shaft)',
    category: 'tools',
    subcategory: 'Screwdrivers',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/short-stubby-screwdriver.webp',
    description:
      'Compact stubby screwdriver with 1.5 inch – 2 inch shaft for tight switchboard and cabinet spaces. Search terms: short screwdriver, stubby screwdriver, screw driver.',
    specifications: {
      'Shaft Length': '1.5 Inch – 2 Inch',
      'Selling Unit': '1 Pc',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-long-insulated-screwdriver',
    baseName: 'Long Insulated Screwdriver',
    category: 'tools',
    subcategory: 'Screwdrivers',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/long-insulated-screwdriver.webp',
    description:
      'Long insulated electrician screwdriver for deep concealed boxes and distribution boards. Search terms: long screwdriver, screw driver.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Insulation': 'Shock-resistant grip & shaft',
    },
    sizes: [
      { size: '6"', price: 10 },
      { size: '8"', price: 10 },
      { size: '10"', price: 10 },
      { size: '12"', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-2-in-1-reversible-screwdriver',
    name: '2-in-1 Reversible Screwdriver (6 mm x 150 mm)',
    category: 'tools',
    subcategory: 'Screwdrivers',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/2-in-1-reversible-screwdriver.webp',
    description:
      'Dual-tip reversible flat & Phillips screwdriver (6 mm x 150 mm). Search terms: 2-in-1 screwdriver, reversible screw driver.',
    specifications: {
      'Standard Size': '6 mm x 150 mm',
      'Selling Unit': '1 Pc',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-insulated-combination-pliers',
    baseName: 'Insulated Combination Pliers',
    category: 'tools',
    subcategory: 'Pliers & Cutters',
    brand: 'Minute Hardware',
    unit: 'piece',
    popular: true,
    image: '/products/hardware-tools/insulated-combination-pliers.webp',
    description:
      'Heavy-duty insulated combination cutting & gripping pliers for electrical and hardware work. Search terms: cutting plier, combination plier, cutting player, plice.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Grip': 'Insulated anti-slip sleeves',
    },
    sizes: [
      { size: '6" (150 mm)', price: 10 },
      { size: '8" (200 mm)', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-long-nose-side-cutting-pliers',
    name: 'Long Nose & Side Cutting Pliers (6" / 150 mm)',
    category: 'tools',
    subcategory: 'Pliers & Cutters',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/long-nose-side-cutting-pliers.webp',
    description:
      'Precision long needle-nose & side wire cutting pliers (6 inch / 150 mm). Search terms: nose plier, side cutter, cutting plier.',
    specifications: {
      'Standard Size': '6 Inch (150 mm)',
      'Selling Unit': '1 Pc',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-heavy-duty-pipe-wrench',
    baseName: 'Heavy-Duty Pipe Wrench',
    category: 'tools',
    subcategory: 'Pipe Wrenches',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/heavy-duty-pipe-wrench.webp',
    description:
      'Heavy-duty cast-iron plumbing pipe wrench for GI and threaded pipe installation. Search terms: pipe wrench, pipe wrenches, plumber wrench.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Jaw': 'Hardened serrated steel',
    },
    sizes: [
      { size: '10"', price: 10 },
      { size: '12"', price: 10 },
      { size: '14"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-adjustable-spanner-wrench',
    baseName: 'Adjustable Spanner / Wrench',
    category: 'tools',
    subcategory: 'Spanners',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/adjustable-spanner-wrench.webp',
    description:
      'Chrome vanadium adjustable screw wrench / crescent spanner for taps, valves, and nuts. Search terms: adjustable spanner, screw wrench, spanner.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Material': 'Chrome Vanadium Steel',
    },
    sizes: [
      { size: '6"', price: 10 },
      { size: '8"', price: 10 },
      { size: '10"', price: 10 },
      { size: '12"', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-double-ended-ring-spanner-set',
    name: 'Double-Ended / Ring Spanner Set (6 mm – 22 mm, Set of 8)',
    category: 'tools',
    subcategory: 'Spanners',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'set',
    image: '/products/hardware-tools/double-ended-ring-spanner-set.webp',
    description:
      '8-piece double-ended ring spanner set covering 6 mm to 22 mm hex fasteners. Search terms: ring spanner, spanners, double ended spanner set.',
    specifications: {
      'Standard Size': '6 mm – 22 mm (Set of 8)',
      'Selling Unit': '1 Set',
    },
  }),

  singleProduct({
    id: 'hw-wire-stripper-plier',
    name: 'Manual & Automatic Wire Stripper (6" / 0.2 – 6 sq mm)',
    category: 'tools',
    subcategory: 'Wire Strippers',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/wire-stripper-plier.webp',
    description:
      '6-inch electrical wire stripper & cutter for 0.2 to 6 sq mm copper cables. Search terms: wire stripper, wire cutter.',
    specifications: {
      'Standard Size': '6 Inch (0.2 – 6 sq mm)',
      'Selling Unit': '1 Pc',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-conduit-bending-spring',
    baseName: 'PVC Conduit Bending Spring',
    category: 'tools',
    subcategory: 'Conduit Tools',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/pvc-conduit-bending-spring.webp',
    description:
      'Heavy-duty steel internal bending spring for smooth kinks-free bends in rigid PVC electrical conduit pipes. Search terms: bending spring, conduit spring, pipe spring.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Application': '20 mm / 25 mm rigid PVC conduit bending',
    },
    sizes: [
      { size: '20 mm (3/4")', price: 10 },
      { size: '25 mm (1")', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-hacksaw-frame',
    baseName: 'Hacksaw Frame (Full & Mini)',
    category: 'tools',
    subcategory: 'Saw Frames',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/hacksaw-frame.webp',
    description:
      'Sturdy metal hacksaw frame in mini 6-inch and full 12-inch sizes for PVC, metal pipe, and conduit cutting. Search terms: hacksaw frame, axed blade frame, saw frame.',
    specifications: {
      'Selling Unit': '1 Pc',
    },
    sizes: [
      { size: '6" (150 mm) Mini', price: 10 },
      { size: '12" (300 mm) Full', price: 10 },
    ],
  }),

  // ==========================================================================
  // 2. FASTENERS & ANCHORS
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-pop-drywall-screws-black',
    baseName: 'POP / Drywall Screws (Black)',
    category: 'tools',
    subcategory: 'Screws',
    brand: 'Minute Hardware',
    unit: 'box',
    popular: true,
    image: '/products/hardware-tools/pop-drywall-screws-black.webp',
    description:
      'Black phosphate gypsum/POP drywall bugle-head self-tapping screws (Box of 100 Pcs). Search terms: pop screws, black drywall screws, gypsum screws.',
    specifications: {
      'Selling Unit': 'Box of 100 Pcs',
      'Finish': 'Black Phosphate',
    },
    sizes: [
      { size: '3/4"', price: 10 },
      { size: '1"', price: 10 },
      { size: '1.5"', price: 10 },
      { size: '2"', price: 10 },
      { size: '3"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-stainless-steel-ss304-screws',
    baseName: 'Stainless Steel (SS 304) Screws',
    category: 'tools',
    subcategory: 'Screws',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/stainless-steel-ss304-screws.webp',
    description:
      'Rust-proof SS 304 stainless steel screws for bathroom fixtures, clamps, and outdoor fittings (Pack of 50 Pcs). Search terms: ss screws, steel screws, blokke ss screws.',
    specifications: {
      'Selling Unit': 'Pack of 50 Pcs',
      'Material': 'SS 304 Stainless Steel',
    },
    sizes: [
      { size: '1/2"', price: 10 },
      { size: '1"', price: 10 },
      { size: '1.5"', price: 10 },
      { size: '2"', price: 10 },
      { size: '3"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-standard-wood-wall-csk-screws',
    baseName: 'Standard Wood / Wall CSK Screws',
    category: 'tools',
    subcategory: 'Screws',
    brand: 'Minute Hardware',
    unit: 'box',
    image: '/products/hardware-tools/standard-wood-wall-csk-screws.webp',
    description:
      'Countersunk (CSK) wood & wall mounting screws (Box of 100 Pcs). Search terms: csk screws, wood screws, wall screws, serews.',
    specifications: {
      'Selling Unit': 'Box of 100 Pcs',
      'Head Type': 'Countersunk (CSK) Slotted/Phillips',
    },
    sizes: [
      { size: '1" x 6G', price: 10 },
      { size: '1.5" x 8G', price: 10 },
      { size: '2" x 8G', price: 10 },
      { size: '3" x 10G', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-nylon-wall-plugs',
    baseName: 'PVC / Nylon Wall Plugs (Gitti)',
    category: 'tools',
    subcategory: 'Wall Plugs',
    brand: 'Minute Hardware',
    unit: 'pack',
    popular: true,
    image: '/products/hardware-tools/pvc-nylon-wall-plugs.webp',
    description:
      'High-grip PVC / nylon wall anchor plugs (Gitti / Rawl plugs) for brick and concrete walls (Pack of 100 / 50 Pcs). Search terms: wall plugs, gitti, gatti, fisher plug, rawl plug.',
    specifications: {
      'Selling Unit': 'Pack of 100 / 50 Pcs',
    },
    sizes: [
      { size: '6 mm', price: 10 },
      { size: '8 mm', price: 10 },
      { size: '10 mm', price: 10 },
      { size: '12 mm', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-hardened-concrete-steel-nails',
    baseName: 'Hardened Concrete Steel Nails (Bombay Nails)',
    category: 'tools',
    subcategory: 'Nails',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/hardened-concrete-steel-nails.webp',
    description:
      'Hardened high-carbon concrete masonry nails (Bombay nails) for wall & beam fixing (Pack of 100 g). Search terms: bombay nails, concrete nails, steel nails.',
    specifications: {
      'Selling Unit': 'Pack of 100 g',
    },
    sizes: [
      { size: '1"', price: 10 },
      { size: '1.5"', price: 10 },
      { size: '2"', price: 10 },
      { size: '2.5"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-concealed-ceiling-fan-hook',
    baseName: 'Concealed Box & Rod Ceiling Fan Hook',
    category: 'tools',
    subcategory: 'Hooks',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/concealed-ceiling-fan-hook.webp',
    description:
      'Heavy-duty galvanized concealed slab box with steel ceiling fan hanging hook rod. Search terms: fan hook, ceiling fan box, fan rod hook.',
    specifications: {
      'Selling Unit': '1 Pc',
    },
    sizes: [
      { size: '4"x4" Box (10 mm Rod)', price: 10 },
      { size: '4"x4" Box (12 mm Rod)', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-nail-in-round-wire-clips',
    baseName: 'Nail-In Round Wire Clips',
    category: 'tools',
    subcategory: 'Clamps & Clips',
    brand: 'Minute Hardware',
    unit: 'box',
    image: '/products/hardware-tools/nail-in-round-wire-clips.webp',
    description:
      'White nail-in round wire/cable clips with hardened steel pin nails (Box of 100 Pcs). Search terms: wire clips, cable clips, nail clips, clamps.',
    specifications: {
      'Selling Unit': 'Box of 100 Pcs',
    },
    sizes: [
      { size: '4 mm', price: 10 },
      { size: '6 mm', price: 10 },
      { size: '8 mm', price: 10 },
      { size: '10 mm', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-gi-pipe-saddle-clamps',
    baseName: 'PVC & GI Pipe Saddle Clamps',
    category: 'tools',
    subcategory: 'Clamps & Clips',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/pvc-gi-pipe-saddle-clamps.webp',
    description:
      'Heavy-duty PVC and galvanized iron (GI) U-saddle pipe mounting clamps (Pack of 50 / 25 Pcs). Search terms: pipe clamps, saddle clamps, wall clips.',
    specifications: {
      'Selling Unit': 'Pack of 50 / 25 Pcs',
    },
    sizes: [
      { size: '1/2"', price: 10 },
      { size: '3/4"', price: 10 },
      { size: '1"', price: 10 },
      { size: '1.25"', price: 10 },
      { size: '1.5"', price: 10 },
      { size: '2"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-nylon-cable-ties',
    baseName: 'Nylon Cable Ties (Zip Ties)',
    category: 'tools',
    subcategory: 'Cable Ties',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/nylon-cable-ties.webp',
    description:
      'Self-locking UV-resistant nylon cable zip ties for electrical wire bundling (Pack of 100 Pcs). Search terms: cable ties, zip ties, wire tag.',
    specifications: {
      'Selling Unit': 'Pack of 100 Pcs',
    },
    sizes: [
      { size: '4" (100 mm)', price: 10 },
      { size: '6" (150 mm)', price: 10 },
      { size: '8" (200 mm)', price: 10 },
      { size: '12" (300 mm)', price: 10 },
    ],
  }),

  // ==========================================================================
  // 3. BLADES & DRILL BITS
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-bi-metal-hacksaw-blade',
    baseName: 'Bi-Metal / HSS Hacksaw Blade',
    category: 'tools',
    subcategory: 'Hand Blades',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/bi-metal-hacksaw-blade.webp',
    description:
      'Flexible shatter-resistant bi-metal / HSS hacksaw blades (12 inch / 300 mm) in 18 & 24 TPI. Search terms: hacksaw blade, axed blade, metal saw blade.',
    specifications: {
      'Selling Unit': '1 Pc / Pack of 10',
      'Length': '12 Inch (300 mm)',
    },
    sizes: [
      { size: '12" (300 mm) – 18 TPI', price: 10 },
      { size: '12" (300 mm) – 24 TPI', price: 10 },
      { size: 'Pack of 10 Pcs (12")', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-diamond-wall-chasing-tile-wheel',
    name: 'Diamond Wall-Chasing & Tile Cutting Wheel (4" / 110 mm)',
    category: 'tools',
    subcategory: 'Machine Blades',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/diamond-wall-chasing-tile-wheel.webp',
    description:
      '4-inch (110 mm) segmented diamond cutting wheel blade for angle grinders and marble/wall-chasing cutters. Search terms: diamond blade, wall cutting blade, tile cutter blade, machine blade.',
    specifications: {
      'Standard Size': '4 Inch (110 mm)',
      'Selling Unit': '1 Pc',
    },
  }),

  singleProduct({
    id: 'hw-metal-pipe-cut-off-wheel',
    name: 'Metal / Pipe Cut-Off Wheel (4" / 105 mm)',
    category: 'tools',
    subcategory: 'Machine Blades',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'piece',
    image: '/products/hardware-tools/metal-pipe-cut-off-wheel.webp',
    description:
      '4-inch (105 mm) high-speed abrasive cut-off disc wheel for GI pipe, steel rod, and metal channels. Search terms: cut off wheel, metal blade, grinder blade, machine blade.',
    specifications: {
      'Standard Size': '4 Inch (105 mm)',
      'Selling Unit': '1 Pc',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-sds-plus-masonry-drill-bits',
    baseName: 'SDS-Plus Masonry Hammer Drill Bits',
    category: 'tools',
    subcategory: 'Drill Bits',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/sds-plus-masonry-drill-bits.webp',
    description:
      'Tungsten-carbide tipped SDS-Plus rotary hammer drill bits (160–210 mm length) for concrete and brick masonry. Search terms: sds drill bit, hammer bit, concrete bit, machine bits.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Length': '160–210 mm',
    },
    sizes: [
      { size: '6 mm (160 mm)', price: 10 },
      { size: '8 mm (160 mm)', price: 10 },
      { size: '10 mm (210 mm)', price: 10 },
      { size: '12 mm (210 mm)', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-hss-twist-drill-bits',
    baseName: 'HSS Twist Drill Bits (Metal / PVC)',
    category: 'tools',
    subcategory: 'Drill Bits',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/hss-twist-drill-bits.webp',
    description:
      'High-speed steel (HSS) twist drill bits for sheet metal, aluminium, wood, and PVC. Search terms: hss drill bit, metal drill bit, twist bit, machine bits.',
    specifications: {
      'Selling Unit': '1 Pc',
    },
    sizes: [
      { size: '3 mm', price: 10 },
      { size: '4 mm', price: 10 },
      { size: '5 mm', price: 10 },
      { size: '6 mm', price: 10 },
      { size: '8 mm', price: 10 },
    ],
  }),

  // ==========================================================================
  // 4. ELECTRICAL HARDWARE
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-pvc-casing-capping-patti',
    baseName: 'PVC Casing & Capping Patti + Fittings',
    category: 'tools',
    subcategory: 'Casing',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/pvc-casing-capping-patti.webp',
    description:
      '2-meter rigid white PVC electrical casing & capping patti surface wiring channel with elbow/tee fittings. Search terms: casing patti, capping patti, pvc casing.',
    specifications: {
      'Selling Unit': '1 Length / Pc (2 Meter)',
    },
    sizes: [
      { size: '3/4" (2 m)', price: 10 },
      { size: '1" (2 m)', price: 10 },
      { size: '1.5" (2 m)', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-flexible-corrugated-pipe',
    baseName: 'PVC Flexible Corrugated Pipe',
    category: 'tools',
    subcategory: 'Conduits',
    brand: 'Minute Hardware',
    unit: 'coil',
    image: '/products/hardware-tools/pvc-flexible-corrugated-pipe.webp',
    description:
      'Flexible corrugated PVC conduit pipe coil (10 m / 25 m) for concealed wall and false-ceiling wiring. Search terms: flexible pipe, flenible, corrugated pipe, conduit coil.',
    specifications: {
      'Selling Unit': '10 m / 25 m Coil',
    },
    sizes: [
      { size: '16 mm (5/8")', price: 10 },
      { size: '20 mm (3/4")', price: 10 },
      { size: '25 mm (1")', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-electrical-insulation-tape',
    baseName: 'PVC Electrical Insulation Tape',
    category: 'tools',
    subcategory: 'Tapes',
    brand: 'Minute Hardware',
    unit: 'roll',
    popular: true,
    image: '/products/hardware-tools/pvc-electrical-insulation-tape.webp',
    description:
      'Flame-retardant self-adhesive PVC electrical insulation tape (Black & RYBG colors). Search terms: insulation tape, pvc tape, electrical tape, black tape.',
    specifications: {
      'Selling Unit': '1 Roll / 5-Roll Pack',
    },
    sizes: [
      { size: '18 mm x 6.5 m (1 Roll)', price: 10 },
      { size: '18 mm x 8 m (5-Roll Pack)', price: 10 },
    ],
  }),

  // ==========================================================================
  // 5. PLUMBING HARDWARE
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-cp-brass-tap-extension-nipples',
    baseName: 'CP Brass Tap Extension Nipples',
    category: 'tools',
    subcategory: 'Extensions',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/cp-brass-tap-extension-nipples.webp',
    description:
      'Chrome-plated heavy brass 1/2" extension nipples for wall-concealed bib cocks, angle valves, and mixers. Search terms: extension nipple, cp nipple, brass nipple, tap extension.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Thread Size': '1/2" BSP',
    },
    sizes: [
      { size: '1/2" x 1"', price: 10 },
      { size: '1/2" x 1.5"', price: 10 },
      { size: '1/2" x 2"', price: 10 },
      { size: '1/2" x 2.5"', price: 10 },
      { size: '1/2" x 3"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-ss-braided-flexible-connection-pipe',
    baseName: 'SS Braided Flexible Connection Pipe',
    category: 'tools',
    subcategory: 'Connection Pipes',
    brand: 'Minute Hardware',
    unit: 'piece',
    popular: true,
    image: '/products/hardware-tools/ss-braided-flexible-connection-pipe.webp',
    description:
      'Stainless steel braided flexible plumbing connector pipe with brass hex nuts for geysers, basins, and flush tanks. Search terms: connection pipe, braided pipe, geyser pipe.',
    specifications: {
      'Selling Unit': '1 Pc',
      'End Threads': '1/2" BSP Brass',
    },
    sizes: [
      { size: '1/2" x 12"', price: 10 },
      { size: '1/2" x 18"', price: 10 },
      { size: '1/2" x 24"', price: 10 },
      { size: '1/2" x 36"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-washing-machine-inlet-drain-pipe',
    baseName: 'Washing Machine Inlet & Drain Pipe',
    category: 'tools',
    subcategory: 'Machine Pipes',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/washing-machine-inlet-drain-pipe.webp',
    description:
      'Universal automatic/semi-automatic washing machine water inlet hose and flexible outlet drain pipe. Search terms: washing machine pipe, inlet pipe, drain pipe, washing machine connection pipe.',
    specifications: {
      'Selling Unit': '1 Pc',
    },
    sizes: [
      { size: 'Inlet 1.5 m', price: 10 },
      { size: 'Inlet 2 m', price: 10 },
      { size: 'Inlet 3 m', price: 10 },
      { size: 'Drain 1.5 m', price: 10 },
      { size: 'Drain 2 m', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-washbasin-waste-coupling-bottle-trap',
    baseName: 'Washbasin Waste Coupling & Bottle Trap',
    category: 'tools',
    subcategory: 'Basin Fittings',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/washbasin-waste-coupling-bottle-trap.webp',
    description:
      '1.25 inch (32 mm) chrome-finish washbasin waste coupling and anti-odor bottle trap assembly. Search terms: wash basin fittings, waste coupling, bottle trap.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Size': '1.25 Inch (32 mm)',
    },
    sizes: [
      { size: '1.25" (32 mm) Full Thread', price: 10 },
      { size: '1.25" (32 mm) Half Thread', price: 10 },
    ],
  }),

  singleProduct({
    id: 'hw-washbasin-rag-bolt-fixing-set',
    name: 'Washbasin Rag Bolt Fixing Set (10 mm x 100 mm, Pair)',
    category: 'tools',
    subcategory: 'Basin Fittings',
    brand: 'Minute Hardware',
    price: 10,
    unit: 'pair',
    image: '/products/hardware-tools/washbasin-rag-bolt-fixing-set.webp',
    description:
      'Heavy-duty 10 mm x 100 mm washbasin & wall-hung WC rag bolt mounting set with nylon sleeves and nuts (Pair of 2 sets). Search terms: rag bolt, wash basin bolt, basin fixing set.',
    specifications: {
      'Standard Size': '10 mm x 100 mm',
      'Selling Unit': 'Pair (2 Sets)',
    },
  }),

  ...multiSizeProduct({
    id: 'hw-ss-floor-drain-jali-cockroach-trap',
    baseName: 'SS Floor Drain Jali / Cockroach Trap',
    category: 'tools',
    subcategory: 'Drainage',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/ss-floor-drain-jali-cockroach-trap.webp',
    description:
      'Heavy-gauge stainless steel square bathroom floor drain jali grating with removable anti-cockroach trap cup. Search terms: drain jali, floor trap, cockroach trap, ss jali.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Material': 'Stainless Steel',
    },
    sizes: [
      { size: '4" x 4"', price: 10 },
      { size: '5" x 5"', price: 10 },
      { size: '6" x 6"', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-pvc-flexible-rigid-waste-pipe',
    baseName: 'PVC Flexible & Rigid Waste Pipe',
    category: 'tools',
    subcategory: 'Waste Pipes',
    brand: 'Minute Hardware',
    unit: 'piece',
    image: '/products/hardware-tools/pvc-flexible-rigid-waste-pipe.webp',
    description:
      '32 mm (1.25 inch) flexible & rigid PVC washbasin/sink outlet waste drain pipe. Search terms: waste pipe, sink pipe, basin waste pipe.',
    specifications: {
      'Selling Unit': '1 Pc',
      'Diameter': '32 mm (1.25")',
    },
    sizes: [
      { size: '32 mm (1.25") – 1 m', price: 10 },
      { size: '32 mm (1.25") – 1.5 m', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-flat-rubber-tap-washers-orings',
    baseName: 'Flat Rubber Tap Washers & O-Rings',
    category: 'tools',
    subcategory: 'Washers',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/flat-rubber-tap-washers-orings.webp',
    description:
      'Leak-proof flat rubber tap & hose washers and spindle O-rings (Pack of 20 Pcs). Search terms: rubber washers, tap washer, o-ring.',
    specifications: {
      'Selling Unit': 'Pack of 20 Pcs',
    },
    sizes: [
      { size: '1/2" (15 mm)', price: 10 },
      { size: '3/4" (20 mm)', price: 10 },
      { size: '1" (25 mm)', price: 10 },
    ],
  }),

  // ==========================================================================
  // 6. SEALANTS & CIVIL
  // ==========================================================================
  ...multiSizeProduct({
    id: 'hw-ptfe-teflon-thread-seal-tape',
    baseName: 'PTFE Teflon Thread Seal Tape',
    category: 'tools',
    subcategory: 'Tapes',
    brand: 'Minute Hardware',
    unit: 'roll',
    popular: true,
    image: '/products/hardware-tools/ptfe-teflon-thread-seal-tape.webp',
    description:
      'High-density white PTFE Teflon thread seal tape for leak-free brass, GI, and CPVC threaded joints. Search terms: teflon tape, ptfe tape, thread tape.',
    specifications: {
      'Selling Unit': '1 Roll / 10-Roll Pack',
    },
    sizes: [
      { size: '12 mm x 8 m (1 Roll)', price: 10 },
      { size: '12 mm x 10 m (10-Roll Pack)', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-masking-casing-tape',
    baseName: 'Masking / Casing Tape',
    category: 'tools',
    subcategory: 'Tapes',
    brand: 'Minute Hardware',
    unit: 'roll',
    image: '/products/hardware-tools/masking-casing-tape.webp',
    description:
      'Clean-peel crepe paper masking & casing tape for painting edges, wall patching, and electrical holding. Search terms: masking tape, paper tape, casing tape, qeasing tape.',
    specifications: {
      'Selling Unit': '1 Roll',
    },
    sizes: [
      { size: '1" (24 mm)', price: 10 },
      { size: '2" (48 mm)', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-m-seal-epoxy-compound',
    baseName: 'M-Seal Epoxy Compound',
    category: 'tools',
    subcategory: 'Putty',
    brand: 'Minute Hardware',
    unit: 'pack',
    popular: true,
    image: '/products/hardware-tools/m-seal-epoxy-compound.webp',
    description:
      'Two-part waterproof M-Seal epoxy putty compound for pipe leak sealing, joint filling, and repairs. Search terms: m-seal, mseal, epoxy putty.',
    specifications: {
      'Selling Unit': '1 Pack',
    },
    sizes: [
      { size: '100 g', price: 10 },
      { size: '250 g', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-cpvc-upvc-solvent-cement',
    baseName: 'CPVC / UPVC Solvent Cement',
    category: 'tools',
    subcategory: 'Adhesives',
    brand: 'Minute Hardware',
    unit: 'piece',
    popular: true,
    image: '/products/hardware-tools/cpvc-upvc-solvent-cement.webp',
    description:
      'Fast-setting leak-proof CPVC & UPVC pipe solvent cement adhesive tin with applicator brush. Search terms: solvent cement, pipe glue, pvc glue, plug cement.',
    specifications: {
      'Selling Unit': '1 Tin',
    },
    sizes: [
      { size: '50 ml', price: 10 },
      { size: '100 ml', price: 10 },
      { size: '250 ml', price: 10 },
    ],
  }),

  ...multiSizeProduct({
    id: 'hw-white-cement',
    baseName: 'White Cement',
    category: 'tools',
    subcategory: 'Civil Patching',
    brand: 'Minute Hardware',
    unit: 'pack',
    image: '/products/hardware-tools/white-cement.webp',
    description:
      'Fine waterproof white Portland cement bag for sanitaryware grouting, tile joints, and wall patching. Search terms: white cement, cwhite cement, tile grout.',
    specifications: {
      'Selling Unit': '1 Bag',
    },
    sizes: [
      { size: '500 g', price: 10 },
      { size: '1 kg', price: 10 },
    ],
  }),
];

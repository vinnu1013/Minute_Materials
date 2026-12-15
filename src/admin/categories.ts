import { CategoryConfig } from '../types';

/**
 * ============================================================================
 * 2. MAIN CATEGORIES & SUBCATEGORIES
 * ============================================================================
 * Add, rename, reorder, or remove any Main Category or Subcategory below.
 * Note: "All Materials" is shown automatically as the first tab in the store.
 *
 * Tip: Products in 'fans', 'lights', and 'tools' (or any category whose id/name
 * contains fan, light, bulb, lamp, or tool) automatically open the full
 * Product Details Page with Similar Products when clicked!
 */
export const ADMIN_CATEGORIES: CategoryConfig[] = [
  {
    id: 'plumbing',
    name: 'Plumbing',
    subcategories: [
      'CPVC Pipes & Fittings',
      'Brass & GI Fittings',
      'Valves, Taps & Mixers',
      'Solvent, Thread & Sealants',
      'Clamps & Hardware',
      'UPVC Pipes & Fittings',
      'PVC / SWR Drainage',
      'Sanitaryware',
      'Showers & Bath Accessories',
      'Water Heaters',
      'Tanks',
    ],
    description: 'Ashirvad & Sudhakar CPVC/UPVC/SWR pipes, Brass fittings, valves, Cera sanitaryware, faucets, showers, and water heaters.',
  },
  {
    id: 'electrical',
    name: 'Electrical',
    subcategories: [
      'House Wires & Cables',
      'MCB, RCCB & Distribution Boards',
      'Modular Switches & Sockets',
      'PVC Conduits & Casing',
      'Junction & Concealed Boxes',
      'Tapes, Clips & Accessories',
    ],
    description: 'FR/FRLS copper coils, MCB breakers, modular switches, conduits, and site accessories.',
  },
  {
    id: 'tools',
    name: 'Hardware & Tools',
    subcategories: [
      'Testers',
      'Screwdrivers',
      'Pliers & Cutters',
      'Pipe Wrenches',
      'Spanners',
      'Wire Strippers',
      'Conduit Tools',
      'Saw Frames',
      'Screws',
      'Wall Plugs',
      'Nails',
      'Hooks',
      'Clamps & Clips',
      'Cable Ties',
      'Hand Blades',
      'Machine Blades',
      'Drill Bits',
      'Casing',
      'Conduits',
      'Tapes',
      'Extensions',
      'Connection Pipes',
      'Machine Pipes',
      'Basin Fittings',
      'Drainage',
      'Waste Pipes',
      'Washers',
      'Putty',
      'Adhesives',
      'Civil Patching',
    ],
    description: 'Technician hand tools, fasteners & anchors, blades & drill bits, electrical/plumbing hardware, sealants & civil supplies.',
  },
  {
    id: 'fans',
    name: 'Fans',
    subcategories: [
      'Ceiling Fans',
      'Exhaust Fans',
      'Table Fans',
      'Pedestal Fans',
      'Portable Fans',
    ],
    description: 'High-speed ceiling fans, kitchen/bathroom exhaust fans, table fans, pedestal fans, and rechargeable portable fans.',
  },
  {
    id: 'lights',
    name: 'Lights',
    subcategories: [
      'Decorative Lights',
      'Tube Lights',
      'Bed Lights',
      'Bulbs',
    ],
    description: 'LED bulbs, batten tube lights, warm bed/night lamps, and architectural decorative lighting.',
  },
];

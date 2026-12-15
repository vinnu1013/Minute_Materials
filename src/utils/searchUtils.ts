import { CategoryConfig, Product } from '../types';

/**
 * Common plumbing & electrical typo corrections for instant auto-correct.
 */
const COMMON_TYPO_MAP: Record<string, string> = {
  swich: 'switch',
  swiches: 'switches',
  switche: 'switch',
  swicth: 'switch',
  soket: 'socket',
  sokets: 'sockets',
  sockt: 'socket',
  elbo: 'elbow',
  elboe: 'elbow',
  elbw: 'elbow',
  wyer: 'wire',
  wyr: 'wire',
  cabl: 'cable',
  cabel: 'cable',
  ashirwad: 'ashirvad',
  asirvad: 'ashirvad',
  ashirvd: 'ashirvad',
  ankor: 'anchor',
  anchr: 'anchor',
  sera: 'cera',
  ceera: 'cera',
  basen: 'basin',
  bassin: 'basin',
  fauset: 'faucet',
  faucit: 'faucet',
  fosit: 'faucet',
  regultor: 'regulator',
  regulater: 'regulator',
  dimer: 'dimmer',
  plait: 'plate',
  plet: 'plate',
  pype: 'pipe',
  pip: 'pipe',
  pips: 'pipes',
  valv: 'valve',
  valb: 'valve',
  couplr: 'coupler',
  cupler: 'coupler',
  adopter: 'adaptor',
  adpter: 'adaptor',
  reduser: 'reducer',
  redcer: 'reducer',
  flange: 'flange',
  flang: 'flange',
  unoin: 'union',
  bushing: 'bush',
  solvant: 'solvent',
  ciment: 'cement',
  sement: 'cement',
  teflon: 'ptfe',
  commode: 'closet',
  comode: 'closet',
  toliet: 'closet',
  toilet: 'closet',
  shwer: 'shower',
  showr: 'shower',
  diverter: 'diverter',
  divertor: 'diverter',
  conceld: 'concealed',
  consild: 'concealed',
  conceled: 'concealed',
  celing: 'ceiling',
  ciling: 'ceiling',
  exaust: 'exhaust',
  exhuast: 'exhaust',
  tublight: 'tubelight',
  bulp: 'bulb',
  conduet: 'conduit',
  condut: 'conduit',
  bross: 'brass',
  nippel: 'nipple',
  nipl: 'nipple',
  holdar: 'holder',
  capasitor: 'capacitor',
  capaciter: 'capacitor',
  fiting: 'fitting',
  fitings: 'fittings',
  braket: 'bracket',
  mcb: 'mcb',
  rccb: 'rccb',
};

export function normalizeFractions(input: string): string {
  return (input || '')
    .replace(/½/g, ' 1/2 ')
    .replace(/¾/g, ' 3/4 ')
    .replace(/¼/g, ' 1/4 ')
    .replace(/⅓/g, ' 1/3 ')
    .replace(/⅔/g, ' 2/3 ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Bounded Levenshtein distance (returns maxDist + 1 early if exceeded).
 */
export function levenshteinBounded(a: string, b: string, maxDist: number): number {
  if (a === b) return 0;
  const alen = a.length;
  const blen = b.length;
  if (Math.abs(alen - blen) > maxDist) return maxDist + 1;

  let prev = new Array<number>(blen + 1);
  let curr = new Array<number>(blen + 1);
  for (let j = 0; j <= blen; j++) prev[j] = j;

  for (let i = 1; i <= alen; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= blen; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[blen];
}

export function normalizeQueryToken(token: string): string {
  const clean = token.toLowerCase().replace(/[^a-z0-9./-]/g, '');
  return COMMON_TYPO_MAP[clean] || clean;
}

export interface SearchableProductIndex {
  product: Product;
  fullText: string;
  nameLower: string;
  brandLower: string;
  skuLower: string;
  partCodeLower: string;
  tokens: string[];
}

export function buildSearchIndex(products: Product[]): SearchableProductIndex[] {
  return products.map((product) => {
    const nameLower = normalizeFractions((product.name || '').toLowerCase());
    const baseLower = normalizeFractions((product.baseName || '').toLowerCase());
    const brandLower = (product.brand || '').toLowerCase();
    const sizeLower = normalizeFractions((product.sizeLabel || '').toLowerCase());
    const skuLower = (product.sku || '').trim().toLowerCase();
    const partCodeLower = (product.partCode || '').trim().toLowerCase();
    const subLower = (product.subcategory || '').toLowerCase();
    const descLower = normalizeFractions((product.description || '').toLowerCase());

    // Deliberately omit skuLower and partCodeLower from fullText/tokens
    // so products only match item codes when the complete item code is entered.
    const fullText = `${nameLower} ${baseLower} ${brandLower} ${sizeLower} ${subLower} ${descLower}`;
    const rawTokens = fullText.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    const tokens = Array.from(new Set(rawTokens));

    return {
      product,
      fullText,
      nameLower,
      brandLower,
      skuLower,
      partCodeLower,
      tokens,
    };
  });
}

/**
 * Scores how well an indexed product matches a search query.
 * - Returns > 0 if matched, 0 if not matched.
 * - Matches item code (SKU / partCode) ONLY when entered completely.
 * - Supports 3-letter prefix matching (e.g. "elb", "swi", "cpv", "wir", "anc").
 * - Supports typo auto-correct & fuzzy Levenshtein matching.
 */
export function scoreProductMatch(entry: SearchableProductIndex, rawQuery: string): number {
  const trimmedRaw = rawQuery.trim().toLowerCase();
  if (!trimmedRaw) return 1;

  // Complete item code exact match only (SKU or partCode)
  if (
    (entry.skuLower && trimmedRaw === entry.skuLower) ||
    (entry.partCodeLower && trimmedRaw === entry.partCodeLower)
  ) {
    return 1000;
  }

  const trimmed = normalizeFractions(trimmedRaw);
  if (!trimmed) return 1;

  // Fast exact substring checks on product fields (excluding item codes)
  if (entry.nameLower.startsWith(trimmed)) return 500;
  if (entry.brandLower.startsWith(trimmed)) return 420;
  if (entry.fullText.includes(trimmed)) return 300;

  // Tokenize & apply common typo corrections
  const queryTokens = trimmed
    .split(/\s+/)
    .map((t) => normalizeQueryToken(t))
    .filter(Boolean);

  if (queryTokens.length === 0) return 1;

  let totalScore = 0;

  for (const qt of queryTokens) {
    let tokenBest = 0;

    // 1. Direct substring match on fullText
    if (entry.fullText.includes(qt)) {
      tokenBest = Math.max(tokenBest, 180);
    }

    // 2. Prefix match (especially responsive from the first 3 letters typed)
    if (tokenBest < 220) {
      const prefixLen = qt.length >= 3 ? qt.length : qt.length;
      for (const pt of entry.tokens) {
        if (pt.startsWith(qt)) {
          tokenBest = Math.max(tokenBest, 220);
          break;
        }
        // First 3 letters prefix match when user typed >= 3 chars
        if (prefixLen >= 3 && pt.length >= 3 && pt.slice(0, 3) === qt.slice(0, 3)) {
          // Check fuzzy similarity on the rest if query is longer than 3 chars
          if (qt.length === 3) {
            tokenBest = Math.max(tokenBest, 200);
            break;
          } else {
            const maxD = qt.length <= 5 ? 1 : 2;
            const d = levenshteinBounded(qt, pt, maxD);
            if (d <= maxD) {
              tokenBest = Math.max(tokenBest, 150 - d * 25);
            }
          }
        }
      }
    }

    // 3. Full fuzzy Levenshtein match for spelling mistakes (4+ char tokens)
    if (tokenBest === 0 && qt.length >= 4) {
      const maxDist = qt.length <= 5 ? 1 : 2;
      for (const pt of entry.tokens) {
        if (Math.abs(pt.length - qt.length) > maxDist) continue;
        const d = levenshteinBounded(qt, pt, maxDist);
        if (d <= maxDist) {
          tokenBest = Math.max(tokenBest, 120 - d * 30);
          if (d === 1) break;
        }
      }
    }

    if (tokenBest === 0) return 0; // All query tokens must match (exact, prefix, or fuzzy)
    totalScore += tokenBest;
  }

  return totalScore;
}

/**
 * Returns a human-friendly auto-corrected query string if any token was corrected.
 */
export function getCorrectedQuery(rawQuery: string): string | null {
  const words = rawQuery.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  let changed = false;
  const corrected = words.map((w) => {
    const low = w.toLowerCase();
    const mapped = COMMON_TYPO_MAP[low];
    if (mapped && mapped !== low) {
      changed = true;
      return mapped;
    }
    return w;
  });
  return changed ? corrected.join(' ') : null;
}

/**
 * Finds the best matching catalog product for an item scanned from an uploaded material list image or text list.
 */
export function findBestCatalogMatch(
  itemName: string,
  sizeText: string | undefined,
  products: Product[]
): Product | null {
  if (!products.length || !itemName.trim()) return null;

  const cleanSize = normalizeFractions((sizeText || '').toLowerCase());
  const queryWithSize = `${itemName} ${cleanSize}`.trim();
  const index = buildSearchIndex(products);

  let bestProduct: Product | null = null;
  let bestScore = 0;

  // Try full item + size first, then item name alone
  for (const entry of index) {
    let score = scoreProductMatch(entry, queryWithSize);
    if (score === 0) {
      score = scoreProductMatch(entry, itemName) * 0.75;
    }
    // Bonus if normalized size matches
    if (score > 0 && cleanSize) {
      const compactSize = cleanSize.replace(/\s+/g, '');
      const compactText = entry.fullText.replace(/\s+/g, '');
      if (entry.fullText.includes(cleanSize) || compactText.includes(compactSize)) {
        score += 90;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestProduct = entry.product;
    }
  }

  return bestScore >= 90 ? bestProduct : null;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits text into matched and unmatched segments for safe React JSX highlighting.
 * Matches raw query tokens as well as typo-normalized tokens (case-insensitive).
 */
export function splitHighlightSegments(text: string, rawQuery: string): HighlightSegment[] {
  if (!text) return [];
  const trimmed = rawQuery.trim();
  if (!trimmed) return [{ text, match: false }];

  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  const tokenSet = new Set<string>();

  if (trimmed.length >= 2) {
    tokenSet.add(trimmed.toLowerCase());
  }

  for (const w of rawWords) {
    const cleanRaw = w.toLowerCase().replace(/[^a-z0-9./-]/g, '');
    if (cleanRaw.length >= 2 || rawWords.length === 1) {
      if (cleanRaw) tokenSet.add(cleanRaw);
      const normalized = normalizeQueryToken(w);
      if (normalized && (normalized.length >= 2 || rawWords.length === 1)) {
        tokenSet.add(normalized);
      }
    }
  }

  const patterns = Array.from(tokenSet)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);

  if (patterns.length === 0) {
    return [{ text, match: false }];
  }

  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  const parts = text.split(regex);
  const matcher = new RegExp(`^(?:${patterns.join('|')})$`, 'i');

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: matcher.test(part),
    }));
}

export interface CategorySuggestion {
  categoryId: string;
  categoryName: string;
  subcategory?: string;
  label: string;
  score: number;
}

function scoreCategoryLabel(label: string, extraText: string, rawQuery: string): number {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return 0;

  const labelLower = label.toLowerCase();
  const extraLower = extraText.toLowerCase();

  if (labelLower === trimmed) return 600;
  if (labelLower.startsWith(trimmed)) return 460;
  if (labelLower.includes(trimmed)) return 340;

  const queryTokens = trimmed
    .split(/\s+/)
    .map((t) => normalizeQueryToken(t))
    .filter(Boolean);

  if (queryTokens.length === 0) return 0;

  const labelTokens = labelLower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const combinedTokens = `${labelLower} ${extraLower}`.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

  let total = 0;
  for (const qt of queryTokens) {
    let best = 0;
    if (labelLower.includes(qt)) {
      best = Math.max(best, 240);
    } else if (extraLower.includes(qt)) {
      best = Math.max(best, 140);
    }

    if (best < 240) {
      for (const lt of labelTokens) {
        if (lt.startsWith(qt)) {
          best = Math.max(best, 220);
          break;
        }
        if (qt.length >= 4) {
          const maxD = qt.length <= 5 ? 1 : 2;
          const d = levenshteinBounded(qt, lt, maxD);
          if (d <= maxD) {
            best = Math.max(best, 130 - d * 25);
          }
        }
      }
    }

    if (best === 0 && qt.length >= 3) {
      for (const ct of combinedTokens) {
        if (ct.startsWith(qt)) {
          best = Math.max(best, 120);
          break;
        }
      }
    }

    if (best === 0) return 0;
    total += best;
  }

  return total;
}

/**
 * Returns ranked matching categories and subcategories for header search suggestions.
 */
export function findMatchingCategories(
  categories: CategoryConfig[],
  rawQuery: string,
  limit = 4
): CategorySuggestion[] {
  const trimmed = rawQuery.trim();
  if (!trimmed || !categories.length) return [];

  const candidates: CategorySuggestion[] = [];

  for (const cat of categories) {
    if (!cat?.id || !cat?.name) continue;
    const catScore = scoreCategoryLabel(cat.name, `${cat.id} ${cat.description || ''}`, trimmed);
    if (catScore > 0) {
      candidates.push({
        categoryId: cat.id,
        categoryName: cat.name,
        label: cat.name,
        score: catScore + 30, // Slight boost for top-level categories
      });
    }

    if (Array.isArray(cat.subcategories)) {
      for (const sub of cat.subcategories) {
        if (!sub) continue;
        const subScore = scoreCategoryLabel(sub, cat.name, trimmed);
        if (subScore > 0) {
          candidates.push({
            categoryId: cat.id,
            categoryName: cat.name,
            subcategory: sub,
            label: sub,
            score: subScore,
          });
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const unique: CategorySuggestion[] = [];
  for (const item of candidates) {
    const key = `${item.categoryId}::${item.subcategory || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
    if (unique.length >= limit) break;
  }

  return unique;
}


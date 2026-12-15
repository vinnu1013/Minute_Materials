import { Product } from '../types';
import {
  findBestCatalogMatch,
  levenshteinBounded,
  normalizeFractions,
  normalizeQueryToken,
} from './searchUtils';

export interface ParsedTextMaterialItem {
  slNo: number;
  originalText: string;
  originalSize?: string;
  originalName?: string;
  item: string;
  size: string;
  quantity: number;
  matchedProduct: Product | null;
  isNotFound: boolean;
  wasAutoCorrected: boolean;
}

const UPPERCASE_ACRONYMS = new Set([
  'cpvc',
  'upvc',
  'pvc',
  'swr',
  'gi',
  'ms',
  'ss',
  'led',
  'mcb',
  'rccb',
  'elcb',
  'db',
  'ac',
  'dc',
  'ptfe',
  'hdpe',
  'mdpe',
  'frls',
  'fr',
  'usb',
]);

// Leading size matcher: supports compound fractions (1 1/2"), simple fractions (1/2"),
// word fractions (half inch), and numbers with units (20mm, 1.5 sqmm, 16 amp, 20 watt, 48")
const LEADING_SIZE_REGEX =
  /^((?:half|quarter|one\s+and\s+half)\s*(?:inch|inches|in|inc|")?|\d+\s*[- ]\s*\d+\/\d+\s*(?:inches|inch|inc|ich|inh|in|"|”)?|\d+\/\d+\s*(?:inches|inch|inc|ich|inh|in|"|”)?|[½¾¼⅓⅔]\s*(?:inches|inch|inc|ich|inh|in|"|”)?|\d+(?:\.\d+)?\s*(?:sq\.?\s*mm\.?|mm2|mms|mm|mn|cm|mtrs?|meters?|metres?|m|inches|inch|inc|ich|inh|in|ft|amps?|amperes?|a|watts?|wts?|wt|w|kv|v|modules?|mods?|mod|ways?|way|ltrs?|litres?|liters?|ltr|ml|kg|gms?|g|["”]))(?:\s+|$)/i;

const ANYWHERE_SIZE_REGEX =
  /\b(\d+\s*[- ]\s*\d+\/\d+\s*(?:inches|inch|inc|in|"|”)?|\d+\/\d+\s*(?:inches|inch|inc|in|"|”)?|[½¾¼]\s*(?:inches|inch|inc|in|"|”)?|\d+(?:\.\d+)?\s*(?:sq\.?\s*mm\.?|mm2|mms|mm|mn|cm|mtrs?|meters?|m|inches|inch|inc|in|ft|amps?|a|watts?|wt|w|modules?|mod|ways?|way|ltrs?|litres?|liters?|ltr|ml|kg|g)|(?:\d+\s*["”]))\b/i;

function autoCorrectSizeToken(rawSize: string): string {
  let s = normalizeFractions(rawSize.trim())
    .replace(/[”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

  if (/^half\b/i.test(s)) return '1/2"';
  if (/^quarter\b/i.test(s)) return '1/4"';
  if (/^one\s+and\s+half\b/i.test(s)) return '1 1/2"';

  // Normalize inch typos -> "
  s = s.replace(/\s*(?:inches|inch|inche|inc|ich|inh|nch|in)\.?$/i, '"');

  // Normalize sqmm typos
  s = s.replace(/\s*(?:sq\.?\s*mm\.?|sq\.?\s*m|mm2)$/i, ' sqmm');

  // Normalize mm typos
  s = s.replace(/\s*(?:mms|mn|mm\.)$/i, 'mm');

  // Normalize amps -> A
  s = s.replace(/\s*(?:amperes?|amps?|a)$/i, 'A');

  // Normalize watts -> W
  s = s.replace(/\s*(?:watts?|wts?|wt|w)$/i, 'W');

  // Normalize liters -> Ltr
  s = s.replace(/\s*(?:litres?|liters?|ltrs?|ltr)$/i, ' Ltr');

  // Normalize meters -> m
  s = s.replace(/\s*(?:mtrs?|metres?|meters?|m)$/i, 'm');

  // Normalize modules -> M
  s = s.replace(/\s*(?:modules?|mods?|mod)$/i, 'M');

  // Normalize ml, kg, cm, ft
  s = s.replace(/\s*mls?$/i, 'ml');
  s = s.replace(/\s*kgs?$/i, 'kg');
  s = s.replace(/\s*cms?$/i, 'cm');

  // Clean space before quote e.g. `1/2 "` -> `1/2"`
  s = s.replace(/\s+"$/, '"').replace(/\s+mm$/i, 'mm').replace(/\s+cm$/i, 'cm');

  // If bare fraction like `1/2` or `3/4` at start of line was detected as size, append "
  if (/^\d+\/\d+$/.test(s) || /^\d+\s+\d+\/\d+$/.test(s)) {
    s = `${s}"`;
  }

  return s.trim();
}

function buildCatalogVocabulary(products: Product[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const p of products) {
    const text = `${p.name || ''} ${p.baseName || ''} ${p.brand || ''} ${p.subcategory || ''}`.toLowerCase();
    const tokens = text.split(/[^a-z]+/).filter((t) => t.length >= 3);
    for (const t of tokens) {
      freq.set(t, (freq.get(t) || 0) + 1);
    }
  }
  return freq;
}

function autoCorrectWord(word: string, vocab: Map<string, number>): string {
  const cleanAlpha = word.toLowerCase().replace(/[^a-z0-9./-]/g, '');
  if (!cleanAlpha) return word;

  // 1. Dictionary typo correction
  const mapped = normalizeQueryToken(word);
  if (mapped && mapped !== cleanAlpha) {
    return UPPERCASE_ACRONYMS.has(mapped)
      ? mapped.toUpperCase()
      : mapped.charAt(0).toUpperCase() + mapped.slice(1);
  }

  // 2. Fuzzy match against catalog vocabulary for purely alphabetic words >= 4 chars
  if (/^[a-z]{4,}$/.test(cleanAlpha) && vocab.size > 0 && !vocab.has(cleanAlpha)) {
    const maxDist = cleanAlpha.length <= 5 ? 1 : 2;
    let bestCandidate = '';
    let bestDist = maxDist + 1;
    let bestFreq = -1;

    for (const [vocabWord, count] of vocab.entries()) {
      if (Math.abs(vocabWord.length - cleanAlpha.length) > maxDist) continue;
      // Prefer same starting letter for short words to avoid false corrections
      if (cleanAlpha.length <= 5 && vocabWord[0] !== cleanAlpha[0]) continue;
      const dist = levenshteinBounded(cleanAlpha, vocabWord, maxDist);
      if (dist <= maxDist) {
        if (dist < bestDist || (dist === bestDist && count > bestFreq)) {
          bestDist = dist;
          bestCandidate = vocabWord;
          bestFreq = count;
        }
      }
    }

    if (bestCandidate) {
      return UPPERCASE_ACRONYMS.has(bestCandidate)
        ? bestCandidate.toUpperCase()
        : bestCandidate.charAt(0).toUpperCase() + bestCandidate.slice(1);
    }
  }

  if (UPPERCASE_ACRONYMS.has(cleanAlpha)) {
    return cleanAlpha.toUpperCase();
  }

  if (/^[a-z]+$/.test(word)) {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }

  return word;
}

/**
 * Parses lines formatted as: [Size] [Product Name] [Quantity]
 * Auto-corrects both sizes and product names against trade typos and catalog vocabulary.
 */
export function parseMaterialTextLines(rawText: string, products: Product[]): ParsedTextMaterialItem[] {
  const lines = String(rawText || '')
    .split(/\r?\n|,|;/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const vocab = buildCatalogVocabulary(products);

  return lines.map((rawLine, idx) => {
    let working = rawLine
      .replace(/^[\s•*\-–—]+/, '')
      .replace(/^\d+\s*[.)]\s+/, '')
      .trim();

    let quantity = 1;

    // 1. LAST TEXT = QUANTITY
    // Match explicit trailing qty patterns: "... 10 pcs", "... x10", "... 10x", "... - 10", "... (10)"
    const explicitTrailingQty = working.match(
      /^(.+?)\s*(?:[-–—:,]\s*|\(\s*|\s+)(?:qty[:\s-]*)?(?:x\s*(\d{1,4})|(\d{1,4})\s*(?:x|nos?\.?|pcs?\.?|pieces?|units?|sets?|rolls?|boxes?|packets?|pkts?|coils?|bags?))\s*\)?$/i
    );
    if (explicitTrailingQty) {
      const candidateQty = parseInt(explicitTrailingQty[2] || explicitTrailingQty[3], 10);
      if (Number.isFinite(candidateQty) && candidateQty > 0 && candidateQty <= 9999) {
        quantity = candidateQty;
        working = explicitTrailingQty[1].trim();
      }
    } else {
      // Match bare trailing integer quantity: e.g. "1/2\" cpvc elbow 10" -> qty 10
      const bareTrailingQty = working.match(/^(.+?)\s+(\d{1,4})$/);
      if (bareTrailingQty && bareTrailingQty[1].trim().length > 0) {
        const candidateQty = parseInt(bareTrailingQty[2], 10);
        if (Number.isFinite(candidateQty) && candidateQty > 0 && candidateQty <= 9999) {
          quantity = candidateQty;
          working = bareTrailingQty[1].trim();
        }
      } else {
        // Fallback if user wrote quantity first like "10x 1/2\" cpvc elbow"
        const leadingQtyFallback = working.match(
          /^(?:qty[:\s-]*)?(\d{1,4})\s*(?:x|nos?\.?|pcs?\.?|pieces?|units?|sets?|rolls?|boxes?)\s+(.+)$/i
        );
        if (leadingQtyFallback) {
          const candidateQty = parseInt(leadingQtyFallback[1], 10);
          if (Number.isFinite(candidateQty) && candidateQty > 0 && candidateQty <= 9999) {
            quantity = candidateQty;
            working = leadingQtyFallback[2].trim();
          }
        }
      }
    }

    // 2. FIRST TEXT = SIZE (with size auto-correction)
    let size = 'Standard';
    let originalSize: string | undefined;
    let sizeCorrected = false;

    const leadingSizeMatch = working.match(LEADING_SIZE_REGEX);
    if (leadingSizeMatch) {
      const rawSizeStr = leadingSizeMatch[1].trim();
      const correctedSizeStr = autoCorrectSizeToken(rawSizeStr);
      size = correctedSizeStr;
      originalSize = rawSizeStr;
      sizeCorrected = rawSizeStr.toLowerCase() !== correctedSizeStr.toLowerCase();
      working = working.slice(leadingSizeMatch[0].length).trim();
    } else {
      // Fallback: check anywhere if size wasn't placed at the very start
      const anywhereSizeMatch = working.match(ANYWHERE_SIZE_REGEX);
      if (anywhereSizeMatch) {
        const rawSizeStr = anywhereSizeMatch[1].trim();
        const correctedSizeStr = autoCorrectSizeToken(rawSizeStr);
        size = correctedSizeStr;
        originalSize = rawSizeStr;
        sizeCorrected = rawSizeStr.toLowerCase() !== correctedSizeStr.toLowerCase();
        working = working.replace(anywhereSizeMatch[0], ' ').replace(/\s+/g, ' ').trim();
      }
    }

    // 3. MIDDLE TEXT = PRODUCT NAME (with spelling/trade auto-correction)
    const rawName = working.trim() || rawLine;
    const rawWords = rawName.split(/\s+/).filter(Boolean);
    const correctedWords = rawWords.map((w) => autoCorrectWord(w, vocab));
    const cleanName = correctedWords.join(' ').trim() || rawName;
    const nameCorrected = rawName.toLowerCase() !== cleanName.toLowerCase();

    const matchedProduct = findBestCatalogMatch(
      cleanName,
      size === 'Standard' ? undefined : size,
      products
    );

    return {
      slNo: idx + 1,
      originalText: rawLine,
      originalSize,
      originalName: rawName,
      item: cleanName,
      size,
      quantity,
      matchedProduct,
      isNotFound: !matchedProduct,
      wasAutoCorrected: sizeCorrected || nameCorrected,
    };
  });
}

export function buildNotFoundCartProduct(
  itemName: string,
  sizeStr?: string,
  idx: number = 1,
  customImage?: string
): Product {
  const cleanItem = (itemName || `Custom Material ${idx}`).trim();
  const cleanSize = (sizeStr || '').trim();
  const hasSize = Boolean(cleanSize && cleanSize.toLowerCase() !== 'standard');
  const displayName = hasSize && !cleanItem.toLowerCase().includes(cleanSize.toLowerCase())
    ? `${cleanItem} (${cleanSize})`
    : cleanItem;

  const slug = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  return {
    id: `not-found-${slug || 'item'}-${idx}`,
    name: displayName,
    baseName: cleanItem,
    sizeLabel: hasSize ? cleanSize : 'Standard',
    sku: 'NOT-FOUND',
    brand: 'Not Found in Catalog',
    category: 'Custom Request',
    subcategory: 'Not Found',
    price: 0,
    priceOnRequest: true,
    unit: 'piece',
    fastDelivery: true,
    stockStatus: 'in_stock',
    stockCount: 99,
    image: customImage || '/logo-square.png',
    description: 'Product not found in website catalog — marked for store quote / sourcing.'
  };
}

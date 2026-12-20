export const RECENT_SEARCH_KEY = 'monve_recent_searches_v1';

export const POPULAR_SEARCH_TERMS = [
  'Sneakers',
  'Chelsea boot',
  'Wool coat',
  'Headphones',
  'PS5',
  'Xbox',
];

export const SEARCH_CATEGORIES = [
  { id: 'all', label: 'All pieces', path: '/shop' },
  { id: 'shoes', label: 'Footwear', path: '/shop/shoes' },
  { id: 'clothes', label: 'Apparel', path: '/shop/clothes' },
  { id: 'audio', label: 'Audio', path: '/shop/audio' },
  { id: 'gaming', label: 'Gaming', path: '/shop/gaming' },
];

export function loadRecentSearches(limit = 5) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((t) => typeof t === 'string' && t.trim()).slice(0, limit)
      : [];
  } catch {
    return [];
  }
}

export function saveRecentSearches(terms) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(terms));
  } catch {
    // Ignore restricted storage
  }
}

export function pushRecentSearch(prev, term, limit = 5) {
  const clean = String(term || '').trim();
  if (!clean) return Array.isArray(prev) ? prev : [];
  const list = Array.isArray(prev) ? prev : [];
  return [
    clean,
    ...list.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, limit);
}

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b, maxDistance = 2) {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDistance) return maxDistance + 1;

  let prev = new Array(lb + 1);
  let curr = new Array(lb + 1);
  for (let j = 0; j <= lb; j += 1) prev[j] = j;

  for (let i = 1; i <= la; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= lb; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDistance) return maxDistance + 1;
    const swap = prev;
    prev = curr;
    curr = swap;
  }
  return prev[lb];
}

function getCategoryAliases(category) {
  if (category === 'shoes') return 'shoes footwear';
  if (category === 'clothes') return 'clothes apparel clothing';
  if (category === 'audio') return 'audio acoustics';
  if (category === 'gaming') return 'gaming hardware';
  return '';
}

function scoreProduct(product, queryNorm, queryTokens) {
  const name = normalize(product.name);
  const subtitle = normalize(product.subtitle);
  const category = normalize(product.category);
  const aliases = getCategoryAliases(category);
  const tag = normalize(product.tag);
  const colorLabel = normalize(product.colorLabel);
  const description = normalize(product.description);
  const combined = `${name} ${subtitle} ${category} ${aliases} ${tag} ${colorLabel} ${description}`;

  // Strong direct phrase hits first
  if (name === queryNorm) return { score: 120, fuzzy: false };
  if (name.startsWith(queryNorm)) return { score: 100, fuzzy: false };
  if (name.includes(queryNorm)) return { score: 85, fuzzy: false };
  if (`${subtitle} ${category} ${aliases} ${tag} ${colorLabel}`.includes(queryNorm)) {
    return { score: 65, fuzzy: false };
  }
  if (description.includes(queryNorm)) return { score: 45, fuzzy: false };

  // Token-based AND matching with mild typo tolerance
  const words = Array.from(new Set(combined.split(' ').filter((w) => w.length >= 2)));
  let totalScore = 0;
  let usedFuzzy = false;

  for (const token of queryTokens) {
    if (name.includes(token)) {
      totalScore += 28;
      continue;
    }
    if (combined.includes(token)) {
      totalScore += 18;
      continue;
    }
    // Only apply fuzzy edit distance for words >= 4 chars
    if (token.length < 4) {
      return { score: 0, fuzzy: false };
    }
    const maxDist = token.length >= 6 ? 2 : 1;
    let bestDist = maxDist + 1;
    for (const word of words) {
      if (Math.abs(word.length - token.length) > maxDist) continue;
      const dist = levenshtein(token, word, maxDist);
      if (dist < bestDist) {
        bestDist = dist;
        if (bestDist === 1) break;
      }
    }
    if (bestDist <= maxDist) {
      usedFuzzy = true;
      totalScore += bestDist === 1 ? 12 : 8;
    } else {
      return { score: 0, fuzzy: false };
    }
  }

  return { score: totalScore, fuzzy: usedFuzzy };
}

function expandQuerySynonyms(norm) {
  return norm.replace(/\bps5\b/g, 'playstation 5').trim();
}

export function matchesProductSearch(product, rawQuery) {
  const queryNorm = expandQuerySynonyms(normalize(rawQuery));
  if (!queryNorm) return true;
  const queryTokens = queryNorm.split(' ').filter(Boolean);
  return scoreProduct(product, queryNorm, queryTokens).score > 0;
}

export function searchProducts(products, rawQuery, limit = 6) {
  const queryNorm = expandQuerySynonyms(normalize(rawQuery));
  if (!queryNorm || !Array.isArray(products)) {
    return { matches: [], total: 0, usedFuzzy: false };
  }
  const queryTokens = queryNorm.split(' ').filter(Boolean);

  const ranked = [];
  for (const product of products) {
    const result = scoreProduct(product, queryNorm, queryTokens);
    if (result.score > 0) {
      ranked.push({ product, ...result });
    }
  }

  ranked.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (a.product.name || '').localeCompare(b.product.name || '');
  });

  const hasExact = ranked.some((entry) => !entry.fuzzy);
  const effective = hasExact ? ranked.filter((entry) => !entry.fuzzy) : ranked;

  return {
    matches: effective.slice(0, limit).map((entry) => entry.product),
    total: effective.length,
    usedFuzzy: !hasExact && effective.length > 0,
  };
}

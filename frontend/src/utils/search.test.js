import test from 'node:test';
import assert from 'node:assert/strict';
import {
  matchesProductSearch,
  pushRecentSearch,
  searchProducts,
} from './search.js';

const SAMPLE_PRODUCTS = [
  {
    id: 'monve-stride-01',
    name: 'Monve Stride 01',
    subtitle: 'Low runner, charcoal calfskin and bone suede',
    category: 'shoes',
    tag: 'Footwear',
    description: 'Low-profile Italian calfskin sneaker.',
  },
  {
    id: 'monve-overcoat',
    name: 'Monve Wool Overcoat',
    subtitle: 'Double-faced camel wool coat',
    category: 'clothes',
    tag: 'Apparel',
    description: 'Tailored winter coat.',
  },
  {
    id: 'monve-studio-one',
    name: 'Monve Studio One',
    subtitle: 'Titanium planar headphones',
    category: 'audio',
    tag: 'Audio',
    description: 'Reference closed-back acoustics.',
  },
  {
    id: 'monve-ps5-pro',
    name: 'PlayStation 5 Pro',
    subtitle: 'Enhanced 4K gaming console',
    category: 'gaming',
    tag: 'Console',
    description: 'High-refresh gaming console.',
  },
];

test('searchProducts ranks exact name hits first and supports multi-word queries', () => {
  const exact = searchProducts(SAMPLE_PRODUCTS, 'Stride');
  assert.equal(exact.total, 1);
  assert.equal(exact.matches[0].id, 'monve-stride-01');
  assert.equal(exact.usedFuzzy, false);

  const multi = searchProducts(SAMPLE_PRODUCTS, 'wool coat');
  assert.equal(multi.total, 1);
  assert.equal(multi.matches[0].id, 'monve-overcoat');
});

test('searchProducts tolerates minor typos and category aliases', () => {
  const typo = searchProducts(SAMPLE_PRODUCTS, 'snaker');
  assert.equal(typo.usedFuzzy, true);
  assert.equal(typo.matches[0].id, 'monve-stride-01');

  const audioTypo = searchProducts(SAMPLE_PRODUCTS, 'hedphone');
  assert.equal(audioTypo.usedFuzzy, true);
  assert.equal(audioTypo.matches[0].id, 'monve-studio-one');

  const alias = searchProducts(SAMPLE_PRODUCTS, 'ps5');
  assert.equal(alias.matches[0].id, 'monve-ps5-pro');
  assert.equal(matchesProductSearch(SAMPLE_PRODUCTS[3], 'ps5'), true);
});

test('searchProducts returns empty result for unmatched short or unrelated terms', () => {
  const empty = searchProducts(SAMPLE_PRODUCTS, 'zzzz');
  assert.equal(empty.total, 0);
  assert.deepEqual(empty.matches, []);
});

test('pushRecentSearch deduplicates case-insensitively and caps length', () => {
  let list = pushRecentSearch([], 'PS5', 3);
  list = pushRecentSearch(list, 'Coat', 3);
  list = pushRecentSearch(list, 'ps5', 3);
  list = pushRecentSearch(list, 'Audio', 3);
  list = pushRecentSearch(list, 'Boots', 3);
  assert.deepEqual(list, ['Boots', 'Audio', 'ps5']);
});

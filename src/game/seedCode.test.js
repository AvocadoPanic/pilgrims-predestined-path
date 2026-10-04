import { describe, it, expect } from 'vitest';
import { ALPHABET, SEED_LEN, SEED_COUNT, encodeSeed, decodeSeed, freshSeed, readSeedParam, withoutSeedParam } from './seedCode.js';

const lcgInts = (seed, count) => {
  let s = seed >>> 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    out.push(s % SEED_COUNT);
  }
  return out;
};

// Fake Web Crypto source that fills the buffer with one value per call, in order.
const source = (values) => {
  let k = 0;
  return (buf) => {
    buf[0] = values[k++];
    return buf;
  };
};

describe('alphabet', () => {
  it('has 30 distinct characters and none of 0 O 1 I L U', () => {
    expect(ALPHABET).toHaveLength(30);
    expect(new Set(ALPHABET).size).toBe(30);
    for (const bad of '0O1ILU') expect(ALPHABET).not.toContain(bad);
  });

  it('gives 729000000 codes of 6 characters', () => {
    expect(SEED_LEN).toBe(6);
    expect(SEED_COUNT).toBe(729000000);
  });
});

describe('encodeSeed', () => {
  it.each([
    [0, '222222'],
    [728999999, 'ZZZZZZ'],
    [123456, '226K78'],
  ])('encodes %i as %s', (n, code) => {
    expect(encodeSeed(n)).toBe(code);
  });
});

describe('decodeSeed', () => {
  it.each(['4F2A9K', '4f2a9k', ' 4F2A9K '])('decodes %j to 59137427', (code) => {
    expect(decodeSeed(code)).toBe(59137427);
  });

  it.each(['4F2A', '0F2A9K', '4F2A9KK', '', '4F2A9O', 'IIIIII', null, undefined, 123, {}])('returns null for %j', (code) => {
    expect(decodeSeed(code)).toBeNull();
  });
});

describe('round trip', () => {
  it.each([0, 1, 29, 30, 123456, 728999999])('decodes encodeSeed(%i) back to itself', (n) => {
    expect(decodeSeed(encodeSeed(n))).toBe(n);
  });

  it('round-trips 1000 values from a fixed LCG', () => {
    for (const n of lcgInts(2024, 1000)) {
      const code = encodeSeed(n);
      expect(code).toHaveLength(SEED_LEN);
      expect(decodeSeed(code)).toBe(n);
    }
  });
});

describe('freshSeed', () => {
  it('rejects values in the biased tail and keeps sampling', () => {
    expect(freshSeed(source([4294967295, 3644999999]))).toBe(728999999);
  });

  it('rejects exactly 3645000000', () => {
    expect(freshSeed(source([3645000000, 7]))).toBe(7);
  });

  it('returns integers in [0, SEED_COUNT) from real Web Crypto', () => {
    for (let i = 0; i < 1000; i++) {
      const n = freshSeed();
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(SEED_COUNT);
    }
  });
});

describe('readSeedParam', () => {
  it.each([
    ['?seed=4f2a9k', '4F2A9K'],
    ['?seed=226K78', '226K78'],
    ['?x=1&seed=222222', '222222'],
    ['?seed=226K78&seed=4F2A9K', '226K78'],
  ])('reads %j as %j', (search, code) => {
    expect(readSeedParam(search)).toBe(code);
  });

  it.each(['?seed=4F2A', '?seed=', '?seed=%3Cscript%3E', '?x=1', '', undefined, null, 42, '?seed=4F2A9O'])(
    'returns null for %j',
    (search) => {
      expect(readSeedParam(search)).toBeNull();
    },
  );

  it('returns null for a query over 200 characters even when it holds a valid seed', () => {
    const search = '?seed=226K78&pad=' + 'x'.repeat(184);
    expect(search).toHaveLength(201);
    expect(readSeedParam(search)).toBeNull();
    expect(readSeedParam('?seed=226K78&pad=' + 'x'.repeat(183))).toBe('226K78');
  });

  it('ignores a later valid seed when the first one is invalid', () => {
    expect(readSeedParam('?seed=BAD&seed=226K78')).toBeNull();
  });
});

describe('withoutSeedParam', () => {
  const base = 'https://avocadopanic.github.io/pilgrims-predestined-path/';

  it('keeps other parameters and the hash', () => {
    expect(withoutSeedParam(base + '?a=1&seed=4F2A9K#top')).toBe('/pilgrims-predestined-path/?a=1#top');
  });

  it('leaves a bare path when the seed was the only parameter', () => {
    expect(withoutSeedParam(base + '?seed=226K78')).toBe('/pilgrims-predestined-path/');
  });

  it('removes every seed parameter', () => {
    expect(withoutSeedParam(base + '?seed=226K78&b=2&seed=4F2A9K')).toBe('/pilgrims-predestined-path/?b=2');
  });

  it('leaves a link without a seed unchanged', () => {
    expect(withoutSeedParam(base + '?a=1#top')).toBe('/pilgrims-predestined-path/?a=1#top');
  });
});

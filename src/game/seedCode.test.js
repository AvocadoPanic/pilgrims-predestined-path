import { describe, it, expect } from 'vitest';
import { ALPHABET, SEED_LEN, SEED_COUNT, encodeSeed, decodeSeed, freshSeed } from './seedCode.js';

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

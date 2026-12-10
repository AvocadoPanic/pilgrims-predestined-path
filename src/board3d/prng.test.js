import { describe, it, expect } from 'vitest';
import { makeRng, SEEDS } from './prng.js';

// bryc's closure form of mulberry32, written out here as an independent reference.
const reference = (seed) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// The first five values of the scenery stream, recorded once. A change here changes every tree on the road.
const SCENERY_FIRST_FIVE = [0.7757597414311022, 0.9724192612338811, 0.14209209056571126, 0.35075065423734486, 0.6238225030247122];

describe('presentation prng: seeded, repeatable scenery', () => {
  it('gives the recorded first five values for SEEDS.scenery on every call', () => {
    for (let run = 0; run < 2; run++) {
      const rng = makeRng(SEEDS.scenery);
      expect(Array.from({ length: 5 }, rng)).toEqual(SCENERY_FIRST_FIVE);
    }
  });

  it('matches the mulberry32 reference for every seed', () => {
    for (const seed of Object.values(SEEDS)) {
      const a = makeRng(seed);
      const b = reference(seed);
      for (let i = 0; i < 100; i++) expect(a()).toBe(b());
    }
  });

  it('keeps two generators independent of each other', () => {
    const a = makeRng(SEEDS.scenery);
    const b = makeRng(SEEDS.scenery);
    a();
    a();
    expect(b()).toBe(SCENERY_FIRST_FIVE[0]);
  });

  it('keeps every value in [0, 1) over 10,000 draws for each seed', () => {
    for (const seed of Object.values(SEEDS)) {
      const rng = makeRng(seed);
      for (let i = 0; i < 10000; i++) {
        const v = rng();
        expect(v >= 0 && v < 1).toBe(true);
      }
    }
  });

  it('has four distinct seeds, each starting a different stream', () => {
    const seeds = Object.values(SEEDS);
    expect(Object.keys(SEEDS).sort()).toEqual(['noise', 'scenery', 'sparks', 'weather']);
    expect(new Set(seeds).size).toBe(4);
    expect(new Set(seeds.map((s) => makeRng(s)())).size).toBe(4);
  });
});

import { describe, it, expect } from 'vitest';
import { nextFloat, fisherYates, shuffle, saltedState, saltedShuffle } from './rng.js';
import { SALT_POOL } from './engine.js';

// bryc's closure form of mulberry32, written out here as the reference.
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

// The legacy loop from the original src/App.jsx, transcribed with the random source passed in.
const legacyLoop = (arr, rand) => {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

const scripted = (values) => {
  let k = 0;
  return () => values[k++ % values.length];
};

describe('nextFloat', () => {
  it('has a known answer for seed 59137427', () => {
    expect(nextFloat(59137427)).toEqual([0.7843095315620303, 1890703240]);
  });

  it.each([0, 1, 123456, 59137427, 728999999])('matches the reference closure for seed %i over 1000 outputs', (seed) => {
    const ref = reference(seed);
    let state = seed;
    for (let i = 0; i < 1000; i++) {
      const [f, next] = nextFloat(state);
      expect(f).toBe(ref());
      state = next;
    }
  });

  it('returns floats in [0, 1) and a uint32 state', () => {
    let state = 42;
    for (let i = 0; i < 200; i++) {
      const [f, next] = nextFloat(state);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      expect(Number.isInteger(next) && next >= 0 && next <= 4294967295).toBe(true);
      state = next;
    }
  });
});

describe('fisherYates', () => {
  const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const seq = [0.91, 0.12, 0.5, 0.33, 0.77, 0.05, 0.99, 0.41, 0.66];

  it('matches the legacy loop fed the same sequence', () => {
    expect(fisherYates(input, scripted(seq))).toEqual(legacyLoop(input, scripted(seq)));
  });

  it('does not mutate its input', () => {
    const copy = [...input];
    fisherYates(input, scripted(seq));
    expect(input).toEqual(copy);
  });

  it('keeps every element exactly once', () => {
    expect([...fisherYates(input, scripted(seq))].sort((a, b) => a - b)).toEqual(input);
  });
});

describe('shuffle', () => {
  const deck = Array.from({ length: 78 }, (_, i) => i);

  it('draws exactly length - 1 floats and returns the state reached', () => {
    let s = 59137427;
    for (let i = 0; i < 77; i++) s = nextFloat(s)[1];
    expect(shuffle(deck, 59137427)[1]).toBe(s);
  });

  it('is deterministic for the same array and state', () => {
    expect(shuffle(deck, 123456)).toEqual(shuffle(deck, 123456));
  });

  it('differs for different states and keeps all 78 cards', () => {
    const [a] = shuffle(deck, 1);
    const [b] = shuffle(deck, 2);
    expect(a).not.toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual(deck);
  });

  it('continues the stream: a second shuffle from the returned state differs from the first', () => {
    const [first, after] = shuffle(deck, 7);
    const [second] = shuffle(deck, after);
    expect(second).not.toEqual(first);
  });
});

describe('salted streams (D-09)', () => {
  const isUint32 = (n) => Number.isInteger(n) && n >= 0 && n <= 4294967295;

  it('saltedState is a deterministic uint32 that differs from the seed and between salts', () => {
    for (const seed of [0, 1, 123456, 59137427, 4294967295]) {
      const a = saltedState(seed, SALT_POOL);
      expect(isUint32(a)).toBe(true);
      expect(saltedState(seed, SALT_POOL)).toBe(a);
      expect(a).not.toBe(seed);
      expect(saltedState(seed, SALT_POOL + 1)).not.toBe(a);
    }
  });

  it('saltedShuffle returns a permutation, never mutates its input, and repeats exactly', () => {
    const input = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const a = saltedShuffle(input, 59137427, SALT_POOL);
    expect([...a].sort((x, y) => x - y)).toEqual([...input]);
    expect(saltedShuffle(input, 59137427, SALT_POOL)).toEqual(a);
    expect(input).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(saltedShuffle([], 1, SALT_POOL)).toEqual([]);
    expect(saltedShuffle([7], 1, SALT_POOL)).toEqual([7]);
  });

  it('the two pool salts and two seeds give different orders', () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const a = saltedShuffle(input, 5, SALT_POOL);
    expect(saltedShuffle(input, 5, SALT_POOL + 1)).not.toEqual(a);
    expect(saltedShuffle(input, 6, SALT_POOL)).not.toEqual(a);
  });

  it('never reads the deck stream: the first 300 states of the pool streams share no value with the deck stream', () => {
    const seeds = [0, 123456, 59137427];
    for (let s = 1; s <= 60; s++) for (const numP of [2, 3, 4]) seeds.push(s * 7919 + numP);
    expect(seeds).toHaveLength(183);
    const chain = (start) => {
      const out = [];
      let s = start;
      for (let i = 0; i < 300; i++) {
        out.push(s);
        s = nextFloat(s)[1];
      }
      return out;
    };
    for (const seed of seeds) {
      const deck = new Set(chain(seed));
      for (const salt of [SALT_POOL, SALT_POOL + 1]) {
        const shared = chain(saltedState(seed, salt)).filter((v) => deck.has(v));
        expect(shared, `seed ${seed} salt ${salt}`).toEqual([]);
      }
    }
  });
});

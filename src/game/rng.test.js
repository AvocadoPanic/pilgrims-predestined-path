import { describe, it, expect } from 'vitest';
import { nextFloat, fisherYates, shuffle } from './rng.js';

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

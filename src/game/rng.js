// The algorithm is mulberry32 from https://github.com/bryc/code/blob/master/jshash/PRNGs.md,
// restated with an explicit uint32 state so a game can be replayed from a seed.
//
// This file is a frozen contract (D-05). Changing nextFloat, the loop in fisherYates, the draw
// order in shuffle, the seed code alphabet or the canonical deck order changes the deck behind
// every shared code and every seeded test.
//
// The deck stream starts at the seed and every reshuffle continues it. Any later randomness
// (Phase 5 question order, quiz option order) must derive its own state from the seed with a
// different salt and must never draw from the deck stream, or adding a feature would change
// every deck dealt after it.

// Returns [float in [0, 1), next state as uint32].
export function nextFloat(state) {
  const a = (state + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a >>> 0];
}

// The legacy shuffle loop with the random source injected. Returns a copy.
export function fisherYates(arr, rand) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

// Returns [shuffled copy, state after]. Draws exactly arr.length - 1 floats.
export function shuffle(arr, state) {
  let s = state;
  const rand = () => {
    const [f, n] = nextFloat(s);
    s = n;
    return f;
  };
  return [fisherYates(arr, rand), s];
}

// Salted streams (D-09). These are the streams the header (lines 8-11) asks for: they derive their own state from
// the seed and a salt, call this module's own nextFloat and fisherYates and never the exported shuffle, so the
// suites that replace shuffle with a scripted stream leave them alone. Once released they are frozen like the rest
// of this file, because changing them changes the questions behind every shared deck code.

// A uint32 state mixed from the seed and a salt: the murmur3 32-bit finalizer over (seed ^ salt).
export function saltedState(seed, salt) {
  let h = (seed ^ salt) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

// A shuffled copy of arr from the stream started at saltedState(seed, salt). Never reads the deck stream.
export function saltedShuffle(arr, seed, salt) {
  let s = saltedState(seed, salt);
  const rand = () => {
    const [f, n] = nextFloat(s);
    s = n;
    return f;
  };
  return fisherYates(arr, rand);
}

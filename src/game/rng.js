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

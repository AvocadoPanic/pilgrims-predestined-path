/* Seeded randomness for the 3D road (scenery, weather, noise, sparks). The arithmetic is mulberry32, the same step the
   deck generator takes, restated here as a closure with its own state. This file never imports the game generator: the
   deck stream is a frozen contract and presentation must never read it or change it. Every seed below is a constant, so
   two renders of the same game draw the same scenery. The module imports nothing. */

/* A function that returns the next float in [0, 1) each time it is called, from the stream started at seed. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* One constant seed per presentation stream, so tuning one never moves the others. */
export const SEEDS = { scenery: 0x5ce7e2a1, weather: 0x7a1c3b09, noise: 0x2d9f41c7, sparks: 0x61b8e5d3 };

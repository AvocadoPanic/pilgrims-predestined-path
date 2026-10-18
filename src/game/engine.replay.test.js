import { describe, it, expect, vi, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lcg, setRandom } from '../test-utils/hookHarness.js';
import { structureOf, digest } from '../test-utils/trace.js';

// The deal and every reshuffle run the production Fisher-Yates loop on the fixture's LCG stream,
// exactly as the characterization test does, so the engine plays the recorded legacy games card for card.
vi.mock('./rng.js', async (importOriginal) => {
  const R = await importOriginal();
  const H = await import('../test-utils/hookHarness.js');
  return { ...R, shuffle: (arr, state) => [R.fisherYates(arr, () => H.nextRandom()), state] };
});

import { initialState, reducer } from './engine.js';

// Engine-only replay (RESEARCH Pattern 3): no App, no text. It proves the extracted rules make the same
// turns, cards, positions, traps and phases as the legacy App for every recorded game.
const FIXTURE = JSON.parse(readFileSync(fileURLToPath(new URL('../__fixtures__/legacy-trace.json', import.meta.url)), 'utf8'));
const MAX_ACTIONS = 3000;
const SLOW = 120000;

// The recorded step shape, derived from engine state the way the legacy tree showed it.
function structure(s) {
  const played = s.phase === 'play';
  const stuck = {};
  Object.keys(s.stuck)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((k) => {
      stuck[k] = s.stuck[k];
    });
  let card = null;
  if (s.card) card = s.card.type === 'location' ? { type: 'location', target: s.card.target } : { type: s.card.type, color: s.card.color };
  return structureOf({ cur: s.cur, card: played ? card : null, positions: s.players.map((p) => p.position), stuck, phase: s.phase });
}

function playGame(numP, seed) {
  setRandom(lcg(seed));
  let s = reducer(initialState(), { type: 'START', numP, seed: 0 });
  const out = [structure(s)];
  for (let n = 0; s.phase === 'play'; n++) {
    if (n >= MAX_ACTIONS) throw new Error(`game ${seed}/${numP} did not finish in ${MAX_ACTIONS} actions`);
    s = reducer(s, { type: s.ts === 'draw' ? 'DRAW' : 'NEXT' });
    // A special space opens a question card; the legacy games had none, so the card is settled inside the draw step.
    if (s.ts === 'question') s = reducer(s, { type: 'CONTINUE' });
    out.push(structure(s));
  }
  return out;
}

describe('engine-only replay of the legacy fixture', () => {
  let live = [];
  beforeAll(() => {
    live = FIXTURE.games.map(({ seed, numP }) => ({ seed, numP, structures: playGame(numP, seed) }));
  }, SLOW);

  it('replays all 180 recorded games', () => {
    expect(FIXTURE.games).toHaveLength(180);
    expect(live).toHaveLength(180);
  });

  it('reproduces every game structure digest and step count', () => {
    FIXTURE.games.forEach((g, i) => {
      expect({ seed: live[i].seed, numP: live[i].numP, steps: live[i].structures.length, digest: digest(live[i].structures) }, `game ${g.seed}/${g.numP}`).toEqual(g);
    });
  }, SLOW);

  it('reproduces every curated trace step by step', () => {
    expect(FIXTURE.curated.length).toBeGreaterThanOrEqual(7);
    for (const c of FIXTURE.curated) {
      const g = live.find((x) => x.seed === c.seed && x.numP === c.numP);
      expect(g, `game ${c.seed}/${c.numP} is replayed`).toBeTruthy();
      expect(g.structures.length).toBe(c.trace.length);
      c.trace.forEach((step, i) => {
        expect(g.structures[i], `game ${c.seed}/${c.numP} step ${i}`).toEqual(structureOf(step));
      });
    }
  }, SLOW);
});

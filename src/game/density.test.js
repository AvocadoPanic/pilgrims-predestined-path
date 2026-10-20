import { describe, it, expect } from 'vitest';
import { reducer, initialState } from './engine.js';
import { SPACES, QUESTION_IDX, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, FINAL_IDX } from './board.js';
import { POOL_SIZE_GATE } from '../test-utils/poolGate.js';

// Seeded density and exhaustion gates on the real reducer (QST-01, QST-04), no module mocks: the real mulberry32
// deals every game. Seeds are g * 7919 + 13 and the game counts are fixed here, so the numbers never move unless
// the board, the engine or the gate size does. Quiz mode is off; plan 05-08 adds the quiz-on rate beside these.
const SLOW = 120000;
const MAX_ACTIONS = 3000;
const RATE_BAND = [0.3, 0.36];
const RATE_GAMES = 300;
const TAIL_GAMES = 4000;
const REST_LIMIT = 0.01;
const REST_TARGET = 0.005;
const seedOf = (g) => g * 7919 + 13;

// One whole game in the engine.replay shape: DRAW, CONTINUE on an open card, NEXT. Counts every DRAW, the DRAWs that
// opened a card (any kind, repeat visits included), the first-visit reading (fixed first visits plus pool cards),
// and the pool landings that dealt a card (wayside) or found the pool used up (rest).
function playGame(numP, seed, size) {
  let s = reducer(initialState(), { type: 'START', numP, seed, pool: { size, core: Math.min(4, size) } });
  const t = { draws: 0, opened: 0, firstVisit: 0, wayside: 0, rest: 0 };
  for (let n = 0; s.phase === 'play'; n++) {
    if (n >= MAX_ACTIONS) throw new Error(`game ${seed}/${numP} did not finish in ${MAX_ACTIONS} actions`);
    if (s.ts === 'draw') {
      const before = s;
      s = reducer(s, { type: 'DRAW' });
      t.draws++;
      const added = s.events.slice(before.events.length);
      const q = s.ts === 'question' ? s.question : null;
      if (q) {
        t.opened++;
        if (q.kind === 'pool' || !q.again) t.firstVisit++;
      }
      t.wayside += added.filter((e) => e.type === 'wayside').length;
      t.rest += added.filter((e) => e.type === 'rest').length;
    } else if (s.ts === 'question') {
      s = reducer(s, { type: 'CONTINUE' });
    } else {
      s = reducer(s, { type: 'NEXT' });
    }
  }
  return t;
}

const SPECIALS = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX];
const gapToSpecial = (q) => Math.min(...SPECIALS.map((s) => Math.abs(s - q)));

// CONTEXT discretion: "at least 2 from labeled specials where the rate allows". A question space 1 from a special may
// ship only if it is listed here as space number -> the reason, and only when no busiest-per-slice set of 20 to 26
// spaces holds the band without it. Ships empty: the 22-space set meets the preference everywhere (plan 05-03).
// Each entry must sit exactly 1 from a special, so an exception that is no longer needed fails as stale.
const NEAR_SPECIAL_OK = {};

// Hard exclusions (no exception): normal spaces only, off 0, 60, 97 and 126 up, never a special, sorted, no
// duplicates, no two adjacent.
function hardOffenders(idx) {
  const bad = [];
  idx.forEach((q, k) => {
    if (!Number.isInteger(q) || q < 0 || q > FINAL_IDX) bad.push(`${q}: not a board space`);
    else if (SPACES[q].type !== 'normal') bad.push(`${q}: not a normal space`);
    else if (q === 0 || q === 60 || q === 97 || q >= 126) bad.push(`${q}: excluded space`);
    else if (SPECIALS.includes(q)) bad.push(`${q}: a special space`);
    if (k > 0 && q <= idx[k - 1]) bad.push(`${q}: not sorted ascending or duplicated`);
    else if (k > 0 && q - idx[k - 1] === 1) bad.push(`${q}: adjacent to ${idx[k - 1]}`);
  });
  return bad;
}

// Distance preference: every question space not excused is at least 2 from every special.
const nearOffenders = (idx, excused) => idx.filter((q) => gapToSpecial(q) < 2 && !(q in excused));

// Every excuse is itself a question space, carries a reason and sits exactly 1 from a special.
function excuseOffenders(idx, excused) {
  const bad = [];
  for (const [key, reason] of Object.entries(excused)) {
    const q = Number(key);
    if (!idx.includes(q)) bad.push(`${q}: not a question space`);
    else if (typeof reason !== 'string' || reason.trim() === '') bad.push(`${q}: no reason`);
    else if (gapToSpecial(q) !== 1) bad.push(`${q}: stale exception, ${gapToSpecial(q) >= 2 ? 'already at least 2 from every special' : 'not exactly 1 from a special'}`);
  }
  return bad;
}

describe('density and exhaustion (QST-01, QST-04)', () => {
  it('holds cards opened per draw between 0.30 and 0.36 for 2, 3 and 4 pilgrims, quiz off (QST-01)', () => {
    for (const numP of [2, 3, 4]) {
      let draws = 0;
      let opened = 0;
      let first = 0;
      for (let g = 0; g < RATE_GAMES; g++) {
        const t = playGame(numP, seedOf(g), POOL_SIZE_GATE);
        draws += t.draws;
        opened += t.opened;
        first += t.firstVisit;
      }
      const rate = opened / draws;
      console.info(
        `QST-01 ${numP} pilgrims: ${(rate).toFixed(3)} cards opened per draw (gated, every card including repeat visits); first visits plus pool cards ${(first / draws).toFixed(3)}; ${draws} draws in ${RATE_GAMES} games, pool ${POOL_SIZE_GATE}`,
      );
      expect(rate, `${numP} pilgrims`).toBeGreaterThanOrEqual(RATE_BAND[0]);
      expect(rate, `${numP} pilgrims`).toBeLessThanOrEqual(RATE_BAND[1]);
    }
  }, SLOW);

  it('lets fewer than 1% of 4000 four-pilgrim games reach a rest stop at the gate size (QST-04)', () => {
    let restGames = 0;
    let mostPool = 0;
    for (let g = 0; g < TAIL_GAMES; g++) {
      const t = playGame(4, seedOf(g), POOL_SIZE_GATE);
      if (t.rest > 0) restGames++;
      mostPool = Math.max(mostPool, t.wayside + t.rest);
    }
    const fraction = restGames / TAIL_GAMES;
    console.info(
      `QST-04 4 pilgrims, pool ${POOL_SIZE_GATE}: ${restGames} of ${TAIL_GAMES} games reached a rest stop (${(fraction * 100).toFixed(3)}%; target under ${REST_TARGET * 100}%, limit ${REST_LIMIT * 100}%); most pool landings in one game ${mostPool}`,
    );
    expect(fraction).toBeLessThan(REST_LIMIT);
  }, SLOW);

  it('keeps every question space inside the hard exclusions, with no exception (CONTEXT)', () => {
    expect(SPECIALS).toHaveLength(18);
    expect(QUESTION_IDX.length).toBeGreaterThan(0);
    expect(hardOffenders(QUESTION_IDX)).toEqual([]);
    expect(SPACES.filter((s) => s.question === true).map((s) => s.i)).toEqual([...QUESTION_IDX]);
  });

  it('puts every question space at least 2 from the 18 specials unless NEAR_SPECIAL_OK records why not', () => {
    expect(nearOffenders(QUESTION_IDX, NEAR_SPECIAL_OK)).toEqual([]);
    expect(excuseOffenders(QUESTION_IDX, NEAR_SPECIAL_OK)).toEqual([]);
  });

  it('catches a placement that breaks a rule (negative controls for the checks above)', () => {
    expect(hardOffenders([0])).toHaveLength(1);
    expect(hardOffenders([60])).toHaveLength(1);
    expect(hardOffenders([97])).toHaveLength(1);
    expect(hardOffenders([126])).toHaveLength(1);
    expect(hardOffenders([8])).not.toEqual([]); // a named space
    expect(hardOffenders([35])).not.toEqual([]); // a trap space
    expect(hardOffenders([48])).not.toEqual([]); // a shortcut space
    expect(hardOffenders([17])).not.toEqual([]); // a landmark
    expect(hardOffenders([5, 5])).not.toEqual([]);
    expect(hardOffenders([20, 11])).not.toEqual([]);
    expect(hardOffenders([20, 21])).not.toEqual([]);
    expect(nearOffenders([9], {})).toEqual([9]); // 1 from Brother Adam at 8
    expect(nearOffenders([9], { 9: 'reviewed' })).toEqual([]);
    expect(nearOffenders([61], {})).toEqual([]); // beside the destination 60, which is a plain space
    expect(excuseOffenders([9], { 9: '' })).toHaveLength(1);
    expect(excuseOffenders([9], { 9: 'reviewed' })).toEqual([]);
    expect(excuseOffenders([9], { 12: 'not a question space' })).toHaveLength(1);
    expect(excuseOffenders([5], { 5: 'reviewed' })).toHaveLength(1); // 5 is 3 from the nearest special: stale
  });
});

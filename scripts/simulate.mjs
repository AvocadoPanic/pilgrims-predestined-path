// Measures the question-space density and the pool exhaustion tail on the real reducer (Phase 5, QST-01, QST-04).
//
//   node scripts/simulate.mjs heat [--games N]            per-space landing frequency per draw for 2, 3 and 4 pilgrims
//   node scripts/simulate.mjs place --k K [--games N]     busiest-per-slice candidate set of K spaces and its rates
//   node scripts/simulate.mjs tables [--games N] [--tail-games M]
//       rate tables for the shipped QUESTION_IDX and the 4-pilgrim exhaustion tail; the last line is one JSON object
//       { ok, gate, rates, firstVisit, restGames4p, tailGames, tail }; exit code 1 when a rate is outside
//       [0.30, 0.36] or restGames4p / tailGames is 0.01 or more
//
// Method (05-RESEARCH.md "Placement and density"): START seeds are g * 7919 + 13 for g = 0 to N - 1; a game is played
// with DRAW, CONTINUE on any open card and NEXT until the phase ends; a landing is a DRAW that produced no
// stillTrapped event and did not end the game; draws count every DRAW action. Quiz mode is off, so a question flag
// never changes movement: a candidate set's rate is the fixed-card rate plus the sum of its landing frequencies.
//
// Nothing this script prints is used at runtime. Built-ins and the repo's own modules only.
import { reducer, initialState } from '../src/game/engine.js';
import { SPACES, QUESTION_IDX, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, FINAL_IDX } from '../src/game/board.js';
import { POOL_SIZE_GATE } from '../src/test-utils/poolGate.js';

const MAX_ACTIONS = 3000;
const BAND = [0.3, 0.36];
const EXHAUSTION_LIMIT = 0.01;
const TAIL_AT = [24, 26, 28, 30, 32, 35, 40];
const PILGRIMS = [2, 3, 4];

export const seedOf = (g) => g * 7919 + 13;

// Plays one whole game on the real reducer. onDraw(before, after) runs after every DRAW action.
export function play(numP, seed, size, onDraw) {
  let s = reducer(initialState(), { type: 'START', numP, seed, pool: { size, core: Math.min(4, size) } });
  for (let n = 0; s.phase === 'play'; n++) {
    if (n >= MAX_ACTIONS) throw new Error(`game ${seed}/${numP} did not finish in ${MAX_ACTIONS} actions`);
    if (s.ts === 'draw') {
      const before = s;
      s = reducer(s, { type: 'DRAW' });
      if (onDraw) onDraw(before, s);
    } else if (s.ts === 'question') {
      s = reducer(s, { type: 'CONTINUE' });
    } else {
      s = reducer(s, { type: 'NEXT' });
    }
  }
  return s;
}

// What one DRAW did, read from the events it appended and the state it left.
function readDraw(before, after) {
  const added = after.events.slice(before.events.length);
  const has = (t) => added.some((e) => e.type === t);
  const landed = !has('stillTrapped') && after.phase === 'play';
  const q = after.ts === 'question' ? after.question : null;
  return {
    landed,
    at: landed ? after.players[before.cur].position : -1,
    opened: q !== null,
    fixedFirst: q !== null && q.kind === 'fixed' && !q.again,
    fixedAny: q !== null && q.kind === 'fixed',
    pool: has('wayside') || has('rest'),
    rest: has('rest'),
  };
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = Number(process.argv[i + 1]);
  if (!Number.isInteger(v) || v < 1) throw new Error(`--${name} needs a positive whole number`);
  return v;
}

const fmt = (x, d = 3) => x.toFixed(d);
const pct = (x) => `${(x * 100).toFixed(3)}%`;
const SPECIALS = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX];

// Per pilgrim count: draws, landings per space, fixed-card landings (all visits and first visits).
function heatFor(numP, games, size) {
  const land = new Array(FINAL_IDX + 1).fill(0);
  let draws = 0;
  let fixedAll = 0;
  let fixedFirst = 0;
  for (let g = 0; g < games; g++) {
    play(numP, seedOf(g), size, (before, after) => {
      draws++;
      const d = readDraw(before, after);
      if (d.landed) land[d.at]++;
      if (d.fixedAny) fixedAll++;
      if (d.fixedFirst) fixedFirst++;
    });
  }
  return { draws, freq: land.map((n) => n / draws), fixedAll: fixedAll / draws, fixedFirst: fixedFirst / draws };
}

function candidates() {
  return SPACES.filter((s) => {
    if (s.type !== 'normal' || s.i === 0 || s.i === 60 || s.i === 97 || s.i >= 126) return false;
    return Math.min(...SPECIALS.map((p) => Math.abs(p - s.i))) >= 2;
  }).map((s) => s.i);
}

function heat(games) {
  const size = POOL_SIZE_GATE;
  const out = PILGRIMS.map((n) => ({ n, ...heatFor(n, games, size) }));
  console.log(`heat: ${games} games per pilgrim count, seeds g*7919+13, pool ${size}, Quiz mode off`);
  for (const h of out) {
    console.log(`  ${h.n} pilgrims: ${h.draws} draws; fixed cards per draw ${fmt(h.fixedAll, 4)} (first visits ${fmt(h.fixedFirst, 4)})`);
  }
  console.log('space  ' + PILGRIMS.map((n) => `${n}P`.padStart(8)).join(' '));
  for (let i = 1; i <= FINAL_IDX; i++) {
    const tag = SPACES[i].type !== 'normal' ? SPACES[i].type : QUESTION_IDX.includes(i) ? 'question' : '';
    console.log(`${String(i).padStart(5)}  ${out.map((h) => fmt(h.freq[i], 4).padStart(8)).join(' ')}  ${tag}`);
  }
}

function place(k, games) {
  const size = POOL_SIZE_GATE;
  const out = PILGRIMS.map((n) => ({ n, ...heatFor(n, games, size) }));
  const cand = candidates();
  const meanFreq = (i) => out.reduce((a, h) => a + h.freq[i], 0) / out.length;
  const chosen = [];
  for (let s = 0; s < k; s++) {
    const lo = 1 + Math.floor((s * 125) / k);
    const hi = Math.floor(((s + 1) * 125) / k);
    const pick = cand
      .filter((i) => i >= lo && i <= hi && chosen.every((c) => Math.abs(c - i) > 1))
      .sort((a, b) => meanFreq(b) - meanFreq(a) || a - b)[0];
    if (pick !== undefined) chosen.push(pick);
  }
  chosen.sort((a, b) => a - b);
  console.log(`place: ${cand.length} candidates (normal, not 0, 60, 97 or 126 up, at least 2 from each of ${SPECIALS.length} specials)`);
  console.log(`place --k ${k}: ${games} games per pilgrim count`);
  console.log(`[${chosen.join(', ')}]`);
  console.log(`count ${chosen.length}`);
  for (const h of out) {
    const sum = chosen.reduce((a, i) => a + h.freq[i], 0);
    console.log(`  ${h.n} pilgrims: rate per draw ${fmt(h.fixedAll + sum)} (fixed ${fmt(h.fixedAll)} + placed ${fmt(sum)}); first visits and pool only ${fmt(h.fixedFirst + sum)}`);
  }
}

// Rates for the shipped QUESTION_IDX at the gate size, then the 4-pilgrim exhaustion tail.
function tables(games, tailGames) {
  const rates = {};
  const firstVisit = {};
  console.log(`tables: shipped QUESTION_IDX (${QUESTION_IDX.length} spaces), pool ${POOL_SIZE_GATE}, Quiz mode off`);
  console.log(`rate per draw over ${games} games per pilgrim count (seeds g*7919+13)`);
  for (const numP of PILGRIMS) {
    let draws = 0;
    let opened = 0;
    let first = 0;
    for (let g = 0; g < games; g++) {
      play(numP, seedOf(g), POOL_SIZE_GATE, (before, after) => {
        draws++;
        const d = readDraw(before, after);
        if (d.opened) opened++;
        if (d.fixedFirst || (d.opened && d.pool)) first++;
      });
    }
    rates[numP] = Number((opened / draws).toFixed(4));
    firstVisit[numP] = Number((first / draws).toFixed(4));
    console.log(`  ${numP} pilgrims: ${draws} draws; all cards opened ${fmt(opened / draws)}; first visits plus pool cards ${fmt(first / draws)}`);
  }

  const counts = [];
  let restGames = 0;
  for (let g = 0; g < tailGames; g++) {
    let pools = 0;
    let rest = false;
    play(4, seedOf(g), POOL_SIZE_GATE, (before, after) => {
      const d = readDraw(before, after);
      if (d.pool) pools++;
      if (d.rest) rest = true;
    });
    counts.push(pools);
    if (rest) restGames++;
  }
  const tail = {};
  console.log(`4-pilgrim exhaustion tail over ${tailGames} games: P(pool landings > n)`);
  for (const n of TAIL_AT) {
    tail[n] = counts.filter((c) => c > n).length / tailGames;
    console.log(`  n = ${String(n).padStart(2)}: ${pct(tail[n])}`);
  }
  console.log(`  most pool landings in one game: ${Math.max(...counts)}`);
  console.log(`  games with a rest stop at pool ${POOL_SIZE_GATE}: ${restGames} of ${tailGames} (${pct(restGames / tailGames)}; limit ${pct(EXHAUSTION_LIMIT)})`);

  const inBand = PILGRIMS.every((n) => rates[n] >= BAND[0] && rates[n] <= BAND[1]);
  const ok = inBand && restGames / tailGames < EXHAUSTION_LIMIT;
  console.log(JSON.stringify({ ok, gate: POOL_SIZE_GATE, rates, firstVisit, restGames4p: restGames, tailGames, tail }));
  if (!ok) process.exitCode = 1;
}

const mode = process.argv[2];
if (mode === 'heat') heat(arg('games', 2000));
else if (mode === 'place') place(arg('k', 22), arg('games', 2000));
else if (mode === 'tables') tables(arg('games', 300), arg('tail-games', 4000));
else {
  console.error('usage: node scripts/simulate.mjs heat [--games N] | place --k K [--games N] | tables [--games N] [--tail-games M]');
  process.exitCode = 2;
}

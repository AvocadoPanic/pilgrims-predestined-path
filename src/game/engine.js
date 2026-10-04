// The race rules as a pure reducer. No React, no text, no clock, no unseeded randomness: the deck comes
// from the seed in the START action and every reshuffle continues the same seeded stream (ENG-02).
// The reducer never mutates its input, so React StrictMode can call it twice safely.
import { shuffle } from './rng.js';
import { COLORS, NAMED_IDX, SPACES, FINAL_IDX, findNext } from './board.js';

const MAX_SEED = 4294967295;

// Legacy push order: 10 singles of each color, 2 doubles of each color, then the six location cards.
export function canonicalDeck() {
  const c = [];
  for (let r = 0; r < 10; r++) COLORS.forEach((color) => c.push({ type: 'single', color }));
  for (let r = 0; r < 2; r++) COLORS.forEach((color) => c.push({ type: 'double', color }));
  NAMED_IDX.forEach((target) => c.push({ type: 'location', target }));
  return c;
}

export function initialState() {
  return { phase: 'setup', players: [], deck: [], di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, winner: null, rng: 0, seed: null, events: [] };
}

function start(state, { numP, seed }) {
  if (![2, 3, 4].includes(numP)) return state;
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) return state;
  const [deck, rng] = shuffle(canonicalDeck(), seed);
  return {
    phase: 'play',
    players: Array.from({ length: numP }, (_, id) => ({ id, position: 0 })),
    deck,
    di: 0,
    cur: 0,
    card: null,
    ts: 'draw',
    stuck: {},
    winner: null,
    rng,
    seed,
    events: [{ type: 'deal', player: 0 }],
  };
}

function draw(state) {
  if (state.phase !== 'play' || state.ts !== 'draw' || state.di >= state.deck.length) return state;
  const card = state.deck[state.di];
  const who = state.cur;
  const from = state.players[who].position;
  const need = state.stuck[who];
  const events = [];
  let stuck = state.stuck;

  if (need) {
    if (card.type === 'location' || card.color !== need) {
      events.push({ type: 'stillTrapped', player: who, card, need });
      return { ...state, di: state.di + 1, card, ts: 'next', events: [...state.events, ...events] };
    }
    stuck = { ...stuck };
    delete stuck[who];
    events.push({ type: 'freed', player: who, color: card.color });
  }

  let to;
  if (card.type === 'location') {
    to = card.target;
    const dir = to > from ? 'forward' : to < from ? 'BACKWARD' : 'nowhere';
    events.push({ type: 'jump', player: who, card, dir, to });
  } else {
    to = findNext(from, card.color, card.type === 'double' ? 1 : 0);
    if (!need) events.push({ type: 'move', player: who, card, to });
  }
  to = Math.max(0, Math.min(FINAL_IDX, to));

  const placed = (players, pos) => players.map((p, i) => (i === who ? { ...p, position: pos } : p));
  const done = (extra) => ({ ...state, di: state.di + 1, card, stuck, ...extra, events: [...state.events, ...events] });

  if (to >= FINAL_IDX) {
    events.push({ type: 'win', player: who });
    return done({ players: placed(state.players, FINAL_IDX), phase: 'end', winner: who, ts: 'done' });
  }
  const landed = SPACES[to];
  if (landed.type === 'shortcut' && card.type !== 'location') {
    events.push({ type: 'shortcut', player: who, at: to, to: landed.to });
    return done({ players: placed(state.players, landed.to), ts: 'next' });
  }
  if (landed.type === 'dot') {
    events.push({ type: 'trap', player: who, at: to, color: landed.trap });
    return done({ players: placed(state.players, to), stuck: { ...stuck, [who]: landed.trap }, ts: 'next' });
  }
  events.push({ type: 'land', player: who, at: to });
  return done({ players: placed(state.players, to), ts: 'next' });
}

function next(state) {
  if (state.phase !== 'play') return state;
  let { deck, di, rng } = state;
  const events = [...state.events];
  if (di >= deck.length - 2) {
    [deck, rng] = shuffle(canonicalDeck(), rng);
    di = 0;
    events.push({ type: 'reshuffle' });
  }
  const cur = (state.cur + 1) % state.players.length;
  events.push({ type: 'turn', player: cur, need: state.stuck[cur] || null });
  return { ...state, deck, di, rng, cur, card: null, ts: 'draw', events };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return start(state, action);
    case 'DRAW':
      return draw(state);
    case 'NEXT':
      return next(state);
    case 'RESET':
      return { ...state, phase: 'setup' };
    default:
      return state;
  }
}

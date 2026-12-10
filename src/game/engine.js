// The race rules as a pure reducer. No React, no text, no clock, no unseeded randomness: the deck comes
// from the seed in the START action and every reshuffle continues the same seeded stream (ENG-02).
// The reducer never mutates its input, so React StrictMode can call it twice safely.
import { shuffle, saltedShuffle } from './rng.js';
import { COLORS, NAMED_IDX, SPACES, FINAL_IDX, findNext, bonusWalk } from './board.js';

const MAX_SEED = 4294967295;
// ASCII "POOL". The core part of the question pool uses this salt and the rest uses SALT_POOL + 1; neither
// ever touches the deck stream, so the pool cannot change a deck (D-09).
export const SALT_POOL = 0x504f4f4c;
// ASCII "OPTS". The order a quiz card shows its three options in uses SALT_OPTIONS + qn, so each showing has its own
// order; like the pool it never touches the deck stream (D-09).
export const SALT_OPTIONS = 0x4f505453;

// Legacy push order: 10 singles of each color, 2 doubles of each color, then the six location cards.
export function canonicalDeck() {
  const c = [];
  for (let r = 0; r < 10; r++) COLORS.forEach((color) => c.push({ type: 'single', color }));
  for (let r = 0; r < 2; r++) COLORS.forEach((color) => c.push({ type: 'double', color }));
  NAMED_IDX.forEach((target) => c.push({ type: 'location', target }));
  return c;
}

export function initialState() {
  return { phase: 'setup', players: [], deck: [], di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, asked: {}, question: null, winner: null, rng: 0, seed: null, events: [], pool: { order: [], next: 0 }, qn: 0, quiz: false };
}

const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, k) => from + k);

// The order pool cards are dealt in (D-04): index 0 first, then the other core indexes in seeded order, then the
// rest in seeded order. A permutation of 0..size-1 that depends only on the seed and the two sizes.
function poolOrder(size, core, seed) {
  if (size === 0) return [];
  return [0, ...saltedShuffle(range(1, core), seed, SALT_POOL), ...saltedShuffle(range(core, size), seed, SALT_POOL + 1)];
}

function start(state, action) {
  const { numP, seed, pool } = action;
  if (![2, 3, 4].includes(numP)) return state;
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) return state;
  const size = pool && Number.isInteger(pool.size) && pool.size >= 0 && pool.size <= 999 ? pool.size : 0;
  const core = size > 0 ? (Number.isInteger(pool.core) ? Math.max(1, Math.min(size, pool.core)) : 1) : 0;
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
    asked: {},
    question: null,
    winner: null,
    rng,
    seed,
    events: [{ type: 'deal', player: 0 }],
    pool: { order: poolOrder(size, core, seed), next: 0 },
    qn: 0,
    quiz: action.quiz === true,
  };
}

// The bonus a right answer would earn, worked out once when the card opens so the view only reads it and CONTINUE
// applies the same walk (D-13, RESEARCH Pitfall 6). Null when the card has no quiz. On a trap it is a record of why
// there is none (D-10); otherwise it walks from the shortcut destination when the card hops, else from where the pilgrim
// stands (D-14).
function bonusPreview(at, to, trapped) {
  if (trapped) return { trapped: true, hop: null, steps: 0, to: at };
  const hop = typeof to === 'number' ? to : null;
  const w = bonusWalk(hop === null ? at : hop);
  return { trapped: false, hop, steps: w.steps, to: w.to };
}

// The record of the card a landing opens. A quiz card (Quiz mode on, first landing) stores its seeded option order
// here so the view never shuffles (D-09); pick and result start empty and ANSWER fills them once.
function cardRecord(state, { at, kind, pid, again, to, trapped }) {
  const qn = state.qn + 1;
  const quiz = state.quiz === true && !again;
  const order = quiz ? saltedShuffle([0, 1, 2], state.seed, (SALT_OPTIONS + qn) >>> 0) : null;
  const bonus = quiz ? bonusPreview(at, to, trapped) : null;
  return { qn, at, kind, pid, again, to, quiz, order, pick: null, result: null, trapped, bonus };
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
  // Every special space opens a question card (D-05). A space asked earlier this game, by anyone, opens the repeat view (D-04).
  const special = landed.type !== 'normal';
  const again = special && state.asked[to] === true;
  const asked = special ? { ...state.asked, [to]: true } : state.asked;
  if (landed.type === 'shortcut' && card.type !== 'location') {
    // The pilgrim waits on the shortcut space while the card is open; CONTINUE makes the hop (QST-09).
    events.push({ type: 'land', player: who, at: to });
    return done({ players: placed(state.players, to), asked, qn: state.qn + 1, ts: 'question', question: cardRecord(state, { at: to, kind: 'fixed', pid: null, again, to: landed.to, trapped: false }) });
  }
  if (landed.type === 'dot') {
    events.push({ type: 'trap', player: who, at: to, color: landed.trap });
    return done({ players: placed(state.players, to), stuck: { ...stuck, [who]: landed.trap }, asked, qn: state.qn + 1, ts: 'question', question: cardRecord(state, { at: to, kind: 'fixed', pid: null, again, to: null, trapped: true }) });
  }
  events.push({ type: 'land', player: who, at: to });
  // A question space is a normal space with an overlay flag (D-05). With pool cards left it deals the next one in
  // the seeded order; with none left it is a rest stop that opens no card and never reshuffles the pool (D-07).
  if (landed.question === true) {
    if (state.pool.next >= state.pool.order.length) {
      events.push({ type: 'rest', player: who, at: to });
      return done({ players: placed(state.players, to), asked, ts: 'next' });
    }
    events.push({ type: 'wayside', player: who, at: to });
    return done({
      players: placed(state.players, to),
      asked,
      pool: { order: state.pool.order, next: state.pool.next + 1 },
      qn: state.qn + 1,
      ts: 'question',
      question: cardRecord(state, { at: to, kind: 'pool', pid: state.pool.order[state.pool.next], again: false, to: null, trapped: false }),
    });
  }
  return done({ players: placed(state.players, to), asked, ...(special ? { qn: state.qn + 1, ts: 'question', question: cardRecord(state, { at: to, kind: 'fixed', pid: null, again, to: null, trapped: false }) } : { ts: 'next' }) });
}

// Closes the open card, then waits for NEXT. One exit for every card (D-13): the shortcut hop first when the card sat
// on a shortcut space, then the Quiz mode bonus (QUIZ-04) walked from wherever the pilgrim now stands. The bonus needs a
// right answer on a first landing off the traps (D-10, D-16); it moves at most 2 plain spaces and never reaches 133.
function continueQuestion(state) {
  if (state.phase !== 'play' || state.ts !== 'question' || !state.question) return state;
  const q = state.question;
  const who = state.cur;
  let players = state.players;
  const events = [...state.events];
  const move = (pos) => {
    players = players.map((p, i) => (i === who ? { ...p, position: pos } : p));
  };
  if (typeof q.to === 'number') {
    move(q.to);
    events.push({ type: 'shortcut', player: who, at: q.at, to: q.to });
  }
  if (q.quiz === true && q.result === 'correct' && !q.trapped && !q.again) {
    const from = players[who].position;
    const w = bonusWalk(from);
    if (w.steps > 0) {
      move(w.to);
      events.push({ type: 'bonus', player: who, from, to: w.to, steps: w.steps });
    }
  }
  return { ...state, players, ts: 'next', question: null, events };
}

// Records the pilgrim's pick once, only while a quiz card is open. The result is 'pass' for a pass, 'correct' when the
// displayed option is authored index 0 (the right answer), else 'wrong'. No event is appended and nothing else changes,
// so a wrong answer or Pass costs nothing (QUIZ-05). CONTINUE stays unguarded: an unanswered card just has no result.
function answer(state, pick) {
  if (!(state.phase === 'play' && state.ts === 'question' && state.question && state.question.quiz === true && state.question.result === null)) return state;
  if (pick !== 0 && pick !== 1 && pick !== 2 && pick !== 'pass') return state;
  const result = pick === 'pass' ? 'pass' : state.question.order[pick] === 0 ? 'correct' : 'wrong';
  return { ...state, question: { ...state.question, pick, result } };
}

// Quiz mode can change while a game runs (D-14). It emits no event and reads no stream, so the deck, the option order
// salt and a seeded replay never see it; a question already open keeps the flag it was opened with, and the next first
// landing on a question space follows the new value.
function setQuiz(state, on) {
  if (state.phase !== 'play' && state.phase !== 'end') return state;
  return { ...state, quiz: on === true };
}

function next(state) {
  if (state.phase !== 'play' || state.ts === 'question') return state;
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
    case 'CONTINUE':
      return continueQuestion(state);
    case 'ANSWER':
      return answer(state, action.pick);
    case 'SET_QUIZ':
      return setQuiz(state, action.on);
    case 'RESET':
      return { ...state, phase: 'setup' };
    default:
      return state;
  }
}

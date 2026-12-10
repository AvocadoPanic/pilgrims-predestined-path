// Deck codes for named game moments, found by replaying the real reducer, and a mirror driver that predicts
// what the page must show after each action (RESEARCH Pitfall 10).
//
//   node e2e/seeds.mjs     prints one JSON object with every scenario; exit code 1 when one cannot be found
//
// A step is { a: 'draw' } | { a: 'pass' } | { a: 'cont' } | { a: 'answer', i }. They are the same taps a player makes:
// 'pass' is the Pass-to button, 'cont' is the Continue button on a question card (it also passes the turn).
import { pathToFileURL } from 'node:url';
import { reducer, initialState } from '../src/game/engine.js';
import { encodeSeed, decodeSeed } from '../src/game/seedCode.js';
import { QUESTIONS, POOL, POOL_CORE, CITES, citeLabel } from '../src/content/questions.js';

export const SCENARIOS = ['firstQuestion', 'quizBonus', 'shortcut', 'trap', 'shortGame', 'longestCard', 'adamCard', 'lateLeader', 'flight'];

const SEARCH_FROM = 1;
const SEARCH_TO = 5000;
const NUM_P = 2;
const MAX_ACTIONS = 3000;

const startAction = (numP, seed, quiz) => ({
  type: 'START',
  numP,
  seed,
  quiz: quiz === true,
  pool: { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) },
});

// The same START action the app sends, then one method per tap. state is always the reducer's latest state.
export function mirror({ code, numP, quiz = false }) {
  const seed = decodeSeed(code);
  if (seed === null) throw new Error(`not a deck code: ${code}`);
  let state = reducer(initialState(), startAction(numP, seed, quiz));
  return {
    get state() {
      return state;
    },
    draw() {
      state = reducer(state, { type: 'DRAW' });
      return state;
    },
    pass() {
      state = reducer(state, { type: 'NEXT' });
      return state;
    },
    cont() {
      state = reducer(state, { type: 'CONTINUE' });
      state = reducer(state, { type: 'NEXT' });
      return state;
    },
    answer(i) {
      state = reducer(state, { type: 'ANSWER', pick: i });
      return state;
    },
    rightOption() {
      return state.question ? state.question.order.indexOf(0) : -1;
    },
  };
}

// Plays one seed with the player's taps. After every DRAW, onDraw(m, steps, before) may return true to stop at that moment.
// quiz answering: a quiz card gets the right answer before Continue when answerRight is true.
function play(seed, { quiz, answerRight, onDraw }) {
  const code = encodeSeed(seed);
  const m = mirror({ code, numP: NUM_P, quiz });
  const steps = [];
  for (let n = 0; m.state.phase === 'play'; n++) {
    if (n >= MAX_ACTIONS) return null;
    const s = m.state;
    if (s.ts === 'draw') {
      const before = s;
      m.draw();
      steps.push({ a: 'draw' });
      if (onDraw && onDraw(m, before) === true) return { code, steps };
    } else if (s.ts === 'question') {
      if (answerRight && s.question.quiz === true && s.question.result === null) {
        const i = m.rightOption();
        m.answer(i);
        steps.push({ a: 'answer', i });
      }
      m.cont();
      steps.push({ a: 'cont' });
    } else {
      m.pass();
      steps.push({ a: 'pass' });
    }
  }
  return { code, steps, ended: true };
}

// The characters a reader sees in a list of segments: plain text, a quotation with its citation, a citation label.
function segmentChars(list) {
  if (!Array.isArray(list)) return 0;
  return list.reduce((n, seg) => {
    if (typeof seg === 'string') return n + seg.length;
    const id = seg.quote !== undefined ? seg.quote : seg.cite;
    const rec = CITES[id];
    if (!rec) return n;
    const label = citeLabel(id) || '';
    return n + (seg.quote !== undefined && rec.quote ? rec.quote.length + 2 : 0) + (label ? label.length + 2 : 0);
  }, 0);
}
const paragraphChars = (paras) => (Array.isArray(paras) ? paras.reduce((n, p) => n + segmentChars(p), 0) : 0);

// A card's length: its question, quip, answer, deeper body, comparison body, quiz option texts and notes.
export function cardChars(card) {
  const options = card.quiz && Array.isArray(card.quiz.options) ? card.quiz.options : [];
  return (
    card.question.length +
    card.quip.length +
    card.answer.length +
    paragraphChars(card.deeper && card.deeper.body) +
    paragraphChars(card.compare && card.compare.body) +
    options.reduce((n, o) => n + o.text.length + segmentChars(o.note), 0)
  );
}

// Every fixed and pool card ranked by length, longest first. key is how a question record names it.
export function longestCards() {
  const fixed = Object.entries(QUESTIONS).map(([at, c]) => ({ key: `fixed:${at}`, id: c.id, at: Number(at), chars: cardChars(c) }));
  const pool = POOL.map((c, pid) => ({ key: `pool:${pid}`, id: c.id, pid, chars: cardChars(c) }));
  return [...fixed, ...pool].sort((a, b) => b.chars - a.chars);
}
const LONGEST = longestCards().slice(0, 3);
const recordKey = (q) => (q.kind === 'pool' ? `pool:${q.pid}` : `fixed:${q.at}`);

const addedEvents = (m, before) => m.state.events.slice(before.events.length);
const drawCount = (steps) => steps.filter((s) => s.a === 'draw').length;

// One scenario: how to play, what ends the search, and what counts as "fewest".
const RULES = {
  firstQuestion: { quiz: false, answerRight: false, stop: (m) => m.state.ts === 'question', cost: (r) => drawCount(r.steps) },
  quizBonus: {
    quiz: true,
    answerRight: true,
    stop: (m) => m.state.ts === 'question' && m.state.question.quiz === true && m.state.question.bonus !== null && m.state.question.bonus.steps > 0,
    cost: (r) => drawCount(r.steps),
  },
  shortcut: {
    quiz: false,
    answerRight: false,
    stop: (m, before) => addedEvents(m, before).some((e) => e.type === 'land' && (e.at === 48 || e.at === 85)) && m.state.ts === 'question' && typeof m.state.question.to === 'number',
    cost: (r) => drawCount(r.steps),
  },
  trap: {
    quiz: false,
    answerRight: false,
    stop: (m, before) => addedEvents(m, before).some((e) => e.type === 'trap' && [35, 65, 98].includes(e.at)),
    cost: (r) => drawCount(r.steps),
  },
  // The fewest draws until a character card flies a pilgrim to another space (a jump event that moves it), plan 06.1-16.
  flight: {
    quiz: false,
    answerRight: false,
    stop: (m, before) => addedEvents(m, before).some((e) => e.type === 'jump' && e.to !== before.players[e.player].position),
    cost: (r) => drawCount(r.steps),
  },
  shortGame: { quiz: false, answerRight: false, stop: null, cost: (r) => r.steps.length },
  // A first landing, in Quiz mode, on one of the three longest cards in the game.
  longestCard: {
    quiz: true,
    answerRight: true,
    stop: (m) => {
      const q = m.state.question;
      return m.state.ts === 'question' && q.quiz === true && q.again === false && Array.isArray(q.order) && LONGEST.some((c) => c.key === recordKey(q));
    },
    cost: (r) => drawCount(r.steps),
    card: (m) => LONGEST.find((c) => c.key === recordKey(m.state.question)),
  },
  // The fewest draws until a pilgrim stands past space 100, where the light of the road is far up its curve (plan 06.1-13).
  lateLeader: { quiz: false, answerRight: false, stop: (m) => m.state.players.some((p) => p.position > 100), cost: (r) => drawCount(r.steps) },
  // A first landing, in Quiz mode, on Brother Adam's card (space 8): its "No grace needed" option is the Named heresy
  // of plan 06.1-03, so the answer tags can be read on a real reveal (D-15).
  adamCard: {
    quiz: true,
    answerRight: true,
    stop: (m) => {
      const q = m.state.question;
      return m.state.ts === 'question' && q.quiz === true && q.again === false && q.kind !== 'pool' && q.at === 8 && Array.isArray(q.order);
    },
    cost: (r) => drawCount(r.steps),
  },
};

export function findScenario(name) {
  const rule = RULES[name];
  if (!rule) throw new Error(`unknown scenario: ${name}`);
  let best = null;
  let bestCost = Infinity;
  for (let seed = SEARCH_FROM; seed <= SEARCH_TO; seed++) {
    let card = null;
    const onDraw = rule.stop === null ? null : (m, before) => {
      const hit = rule.stop(m, before);
      if (hit === true && rule.card) card = rule.card(m);
      return hit;
    };
    const r = play(seed, { quiz: rule.quiz, answerRight: rule.answerRight, onDraw });
    if (r === null) continue;
    if (rule.stop === null ? r.ended !== true : r.ended === true) continue;
    const cost = rule.cost(r);
    if (cost < bestCost) {
      best = { code: r.code, numP: NUM_P, quiz: rule.quiz, steps: r.steps, ...(card ? { card } : {}) };
      bestCost = cost;
    }
  }
  return best;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const all = {};
  for (const name of SCENARIOS) all[name] = findScenario(name);
  console.log(JSON.stringify(all));
  process.exitCode = SCENARIOS.every((n) => all[n] !== null) ? 0 : 1;
}

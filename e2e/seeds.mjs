// Deck codes for named game moments, found by replaying the real reducer, and a mirror driver that predicts
// what the page must show after each action (RESEARCH Pitfall 10).
//
//   node e2e/seeds.mjs     prints one JSON object with every scenario; exit code 1 when one cannot be found
//
// A step is { a: 'draw' } | { a: 'pass' } | { a: 'cont' } | { a: 'answer', i }. They are the same taps a player makes:
// 'pass' is the Next Pilgrim button, 'cont' is the Continue button on a question card (it also passes the turn).
import { pathToFileURL } from 'node:url';
import { reducer, initialState } from '../src/game/engine.js';
import { encodeSeed, decodeSeed } from '../src/game/seedCode.js';
import { POOL, POOL_CORE } from '../src/content/questions.js';

export const SCENARIOS = ['firstQuestion', 'quizBonus', 'shortcut', 'trap', 'shortGame'];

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
  shortGame: { quiz: false, answerRight: false, stop: null, cost: (r) => r.steps.length },
};

export function findScenario(name) {
  const rule = RULES[name];
  if (!rule) throw new Error(`unknown scenario: ${name}`);
  let best = null;
  let bestCost = Infinity;
  for (let seed = SEARCH_FROM; seed <= SEARCH_TO; seed++) {
    const r = play(seed, { quiz: rule.quiz, answerRight: rule.answerRight, onDraw: rule.stop });
    if (r === null) continue;
    if (rule.stop === null ? r.ended !== true : r.ended === true) continue;
    const cost = rule.cost(r);
    if (cost < bestCost) {
      best = { code: r.code, numP: NUM_P, quiz: rule.quiz, steps: r.steps };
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

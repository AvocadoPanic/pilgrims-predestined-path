import { renderToString } from 'react-dom/server';
import { reducer, initialState } from '../game/engine.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { viewModel } from '../layout/viewModel.js';
import { playScreen } from '../layout/playScreen.jsx';
import { setupScreen } from '../layout/setupScreen.jsx';
import { handoffFor } from '../ui/turnView.js';

/* The render matrix (UI-SPEC "Verification Hooks", test 4): every populated screen state rendered with
   renderToString, as App renders it, in each layout where the state exists and with Large text off and on.
   Each state is built by the real reducer from a fixed seed. src/ui/colors.test.jsx checks every style value of
   every entry against the tokens module (LAY-04, D-17). Every state renders with sound on (D-21), so the gates cover
   the Sound controls: the setup row and button, the board's button and the copy inside every dialog. */

export const MATRIX_LAYOUTS = ['phone', 'wide-full', 'wide-compact'];

/* The states, and the layouts each one exists in. The handoff and the Journal sheet belong to the phone and to
   compact density; wide full density shows neither. deck-trapped is the deck of a trapped pilgrim, with the trapped
   line on the deck back and the trap dot in the standings or on the chip. */
export const MATRIX_STATES = {
  setup: MATRIX_LAYOUTS,
  deck: MATRIX_LAYOUTS,
  'deck-trapped': MATRIX_LAYOUTS,
  drawn: MATRIX_LAYOUTS,
  question: MATRIX_LAYOUTS,
  'handoff-first': ['phone', 'wide-compact'],
  'handoff-later': ['phone', 'wide-compact'],
  'journal-sheet': ['phone', 'wide-compact'],
  'settings-sheet': MATRIX_LAYOUTS,
  end: MATRIX_LAYOUTS,
};

const POOL_SIZES = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
const begin = (numP, seed, quiz = false) => reducer(initialState(), { type: 'START', numP, seed, quiz, pool: POOL_SIZES });
// One tap a player makes: Draw, Continue on a question card, or the turn button.
const tap = (s) => reducer(s, { type: s.ts === 'draw' ? 'DRAW' : s.ts === 'question' ? 'CONTINUE' : 'NEXT' });

// The first state, over seeds from 1, for which wanted(state, before) holds.
function find(numP, quiz, wanted) {
  for (let seed = 1; seed <= 400; seed++) {
    let s = begin(numP, seed, quiz);
    for (let n = 0; n < 2000 && s.phase === 'play'; n++) {
      const before = s;
      s = tap(s);
      if (wanted(s, before)) return s;
    }
  }
  throw new Error('renderMatrix: no seed gives the wanted state');
}

const NOOP = () => {};
const actionsFor = (g) => ({
  onDraw: g.ts === 'draw' ? NOOP : undefined,
  onNext: NOOP,
  onContinue: NOOP,
  onAnswer: NOOP,
  onPlayAgain: NOOP,
  onOpenSheet: NOOP,
  onCloseSheet: NOOP,
  onDismissHandoff: NOOP,
  onToggleLarge: NOOP,
  onToggleSound: NOOP,
});

function renderPlay(g, layout, large, sound, { sheet = null, withHandoff = false } = {}) {
  const game = viewModel(g);
  const handoff = withHandoff ? handoffFor({ layout, phase: game.phase, key: game.turnKey, dismissedKey: -1, player: game.players[game.cur], recap: game.recap }) : null;
  if (withHandoff && handoff === null) throw new Error(`renderMatrix: no handoff in ${layout}`);
  return renderToString(playScreen({ game, ui: { layout, large, sound, snapKey: `0:${g.cur}`, sheet, handoff }, actions: actionsFor(g), refs: { journal: { current: null } } }));
}

function renderSetup(layout, large, sound) {
  const setup = { numP: 2, quiz: false, large, applying: false, updateWaiting: false, installMode: null, replaySeed: null };
  const actions = { setNumP: NOOP, toggleQuiz: NOOP, toggleLarge: NOOP, toggleSound: NOOP, onStart: NOOP, promptInstall: NOOP };
  return renderToString(setupScreen({ ui: { layout, large, sound }, setup, actions }));
}

let built = null;
// The reducer states, built once. Four pilgrims on the opening deck, so every token ink is drawn.
function states() {
  if (built) return built;
  const opening = begin(4, 7);
  built = {
    opening,
    trapped: find(2, false, (s) => s.ts === 'draw' && Boolean(s.stuck[s.cur])),
    drawn: find(2, false, (s, b) => b.ts === 'draw' && s.ts === 'next'),
    quiz: find(2, true, (s) => s.ts === 'question' && s.question && s.question.quiz === true),
    later: find(2, false, (s, b) => b.ts !== 'draw' && s.ts === 'draw' && viewModel(s).recap !== null),
    ended: find(2, false, (s) => s.phase === 'end'),
  };
  return built;
}

/* -> [{ label, layout, large, state, html }], one entry per state, layout and Large setting. sound is the sound store
   snapshot every entry renders with: 'on' by default, 'off' or 'none' (no Web Audio) for the render tests. */
export function renderMatrix({ sound = 'on' } = {}) {
  const s = states();
  const render = {
    setup: (layout, large) => renderSetup(layout, large, sound),
    deck: (layout, large) => renderPlay(s.opening, layout, large, sound),
    'deck-trapped': (layout, large) => renderPlay(s.trapped, layout, large, sound),
    drawn: (layout, large) => renderPlay(s.drawn, layout, large, sound),
    question: (layout, large) => renderPlay(s.quiz, layout, large, sound),
    'handoff-first': (layout, large) => renderPlay(s.opening, layout, large, sound, { withHandoff: true }),
    'handoff-later': (layout, large) => renderPlay(s.later, layout, large, sound, { withHandoff: true }),
    'journal-sheet': (layout, large) => renderPlay(s.drawn, layout, large, sound, { sheet: 'journal' }),
    'settings-sheet': (layout, large) => renderPlay(s.drawn, layout, large, sound, { sheet: 'settings' }),
    end: (layout, large) => renderPlay(s.ended, layout, large, sound),
  };
  const out = [];
  for (const [state, layouts] of Object.entries(MATRIX_STATES)) {
    for (const layout of layouts) {
      for (const large of [false, true]) {
        out.push({ label: `${state} ${layout} large ${large ? 'on' : 'off'}`, layout, large, state, html: render[state](layout, large) });
      }
    }
  }
  return out;
}

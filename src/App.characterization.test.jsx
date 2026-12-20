import { describe, it, expect, vi, beforeAll } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  storeState,
  resetHooks,
  render,
  renderIsolated,
  find,
  textRuns,
  lcg,
  setRandom,
  nextRandom,
} from './test-utils/hookHarness.js';
import { extractStep, structureOf, digest, compareTrace, compareScreens, validateColorMap } from './test-utils/trace.js';
import { TEXT_MUTED, ACCENT, SETBACK, STUCK, PILGRIMS } from './ui/tokens.js';

vi.mock('react', async (importOriginal) => (await import('./test-utils/hookHarness.js')).mockReact(await importOriginal()));
vi.mock('./pwa/store.js', async () => (await import('./test-utils/hookHarness.js')).mockStore());
// The deal and every reshuffle run the production Fisher-Yates loop on the harness LCG stream, so
// the recorded legacy games replay card for card.
vi.mock('./game/rng.js', async (importOriginal) => {
  const R = await importOriginal();
  const H = await import('./test-utils/hookHarness.js');
  return { ...R, shuffle: (arr, state) => [R.fisherYates(arr, () => H.nextRandom()), state] };
});

import App from './App.jsx';
import { PLAYER_NAMES, END, PLAY, SETUP, SPACE_TEXT, WAYSIDE, QUIZ_UI, SETTINGS, GRAPHICS, BIBLE, narrate } from './content/copy.js';
import { TRANSLATION_IDS, TRANSLATIONS } from './content/translations.js';

// Characterization of the legacy App (commit 04ee760). The recorder only runs while src/App.jsx
// is the untouched legacy file, so the fixture can never be re-recorded from refactored code.
export const LEGACY_APP_SHA256 = 'e2de869a81afc3e1600abab6ab9f7eb7a7564df878961c0127aaaf288614930b';
export const LEGACY_NAMES = ['The Elect', 'The Pilgrim', 'The Saint', 'The Vessel'];
export const CURRENT_NAMES = PLAYER_NAMES;

// Wording changes the later plans are allowed to make. Entries may be ADDED; the fixture is never re-recorded.
// Entry shape: { id: string, where: 'trace' | 'trace-pair' | 'trace-added-log' | 'screen', legacy: RegExp | null, current: RegExp | null }
//   trace:           a legacy msg/log/card string matching `legacy` is exempt from equality (the current string must be non-empty)
//   trace-pair:      a msg pair is exempt only when the legacy string matches `legacy` AND the current string matches `current`
//   trace-added-log: current new-log lines matching `current` are dropped before the lines are compared (an entry may only
//                    add lines, so a legacy line matching `current` is reported as a mismatch)
//   screen:          legacy text runs matching `legacy` and current text runs matching `current` are dropped before comparing
// The legacy side is a literal RegExp (legacy text belongs in this test file). The current side is built from
// the copy module, so a wording edit at sign-off needs no new regex.
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exact = (s) => new RegExp('^' + escapeRe(s) + '$');
const dealNarration = narrate({ type: 'deal', player: 0 }, PLAYER_NAMES);
// A current-side RegExp from a copy function: call it with a name sentinel and a space-number sentinel, escape the
// result, then let the sentinels match any pilgrim name and any space number.
const NAME_SENTINEL = 'NAMESENTINEL';
const AT_SENTINEL = 77777;
const fromCopy = (fn) =>
  new RegExp('^' + escapeRe(fn(NAME_SENTINEL, AT_SENTINEL)).split(NAME_SENTINEL).join('.+').split(String(AT_SENTINEL)).join('\\d+') + '$');
const PLAIN_LANDING = /^.+ → space #\d+\. $/;

export const INTENTIONAL_COPY_CHANGES = [
  { id: 'deck-code-end', where: 'screen', legacy: null, current: /^Deck [23456789ABCDEFGHJKMNPQRSTVWXYZ]{6}$/ },
  // D-09: the start and turn lines no longer present the outcome as the point.
  { id: 'deal-msg', where: 'trace', legacy: /^The deck is shuffled\. The outcome is fixed\. .+, submit to Providence\.$/, current: exact(dealNarration.msg) },
  { id: 'deal-log', where: 'trace', legacy: /^⸭ The decree is sealed\. ⸭$/, current: exact(dealNarration.log.text) },
  { id: 'deal-log-screen', where: 'screen', legacy: /^⸭ The decree is sealed\. ⸭$/, current: exact(dealNarration.log.text) },
  { id: 'turn-msg', where: 'trace', legacy: /^.+, the decree awaits\./, current: /^.+, the road awaits\./ },
  // D-09, D-10, D-14: the rules note, the end screen, Play Again and the log title.
  { id: 'setup-note', where: 'screen', legacy: /^There are no decisions\./, current: exact(SETUP.note) },
  { id: 'end-lines', where: 'screen', legacy: /^(This was determined before the first card was drawn\.|The others were never going to arrive\.)$/, current: new RegExp('^(' + END.lines.map(escapeRe).join('|') + ')$') },
  { id: 'end-play-again', where: 'screen', legacy: /^Play Again \(as if you had a choice\)$/, current: exact(END.playAgain) },
  { id: 'play-log-title', where: 'screen', legacy: /^Book of Life$/, current: exact(PLAY.logTitle) },
  // ACC-04, D-15, D-17, D-02: the epigraph, the shortcut sentence, the TULIP rows, and two additions.
  { id: 'setup-epigraph-quote', where: 'screen', legacy: /^"God preordained,/, current: exact(SETUP.epigraph.quote) },
  { id: 'setup-epigraph-attribution', where: 'screen', legacy: /^\u2014 Calvin, Institutes III\.21\.5$/, current: exact(SETUP.epigraph.attribution) },
  { id: 'setup-rules-shortcuts', where: 'screen', legacy: /^ and you're trapped until you draw its color\. Two shortcuts exist for those Providence favors\.$/, current: exact(SETUP.rules[1][2]) },
  {
    id: 'setup-tulip-rows',
    where: 'screen',
    legacy: /^ \u2014 (Total Depravity|Unconditional Election|Limited Atonement|Irresistible Grace|Perseverance): /,
    // LAY-04: each row is three runs (letter, name, gloss), so the current side drops the name run and the gloss run.
    current: new RegExp('^(' + SETUP.tulip.flatMap((r) => [escapeRe(' ' + r.name + ':'), escapeRe(' ' + r.gloss)]).join('|') + ')$'),
  },
  { id: 'setup-tulip-label', where: 'screen', legacy: null, current: exact(SETUP.tulipLabel) },
  { id: 'setup-overshoot', where: 'screen', legacy: null, current: exact(SETUP.overshoot) },
  // QST-10, Pitfall 7: the Martin Luther landing message no longer carries a saying that scholars doubt he spoke.
  // The legacy side is the whole old message (any pilgrim name); the current side is built from the copy module.
  {
    id: 'luther-desc',
    where: 'trace',
    legacy: /^.+ → Martin Luther\. Here I stand\. Sola fide\.$/,
    current: new RegExp('^.+ → Martin Luther\\. ' + escapeRe(SPACE_TEXT.named[42].desc) + '$'),
  },
  // QST-01, QST-03, D-06, D-07: a question space replaces the plain landing message with the wayside or rest message and
  // adds one journal line; the end screen's journal carries those lines and the rules box gains one sentence.
  { id: 'wayside-msg', where: 'trace-pair', legacy: PLAIN_LANDING, current: fromCopy(WAYSIDE.landMsg) },
  { id: 'rest-msg', where: 'trace-pair', legacy: PLAIN_LANDING, current: fromCopy(WAYSIDE.restMsg) },
  { id: 'wayside-log', where: 'trace-added-log', legacy: null, current: fromCopy(WAYSIDE.landLog) },
  { id: 'rest-log', where: 'trace-added-log', legacy: null, current: exact(WAYSIDE.restLog) },
  { id: 'wayside-log-screen', where: 'screen', legacy: null, current: fromCopy(WAYSIDE.landLog) },
  { id: 'rest-log-screen', where: 'screen', legacy: null, current: exact(WAYSIDE.restLog) },
  { id: 'setup-wayside-rule', where: 'screen', legacy: null, current: exact(WAYSIDE.rulesLine) },
  // D-15, plan 06.1-05: How to Play gains the answer-tag legend, one rule paragraph after the wayside line.
  { id: 'setup-tag-legend', where: 'screen', legacy: null, current: exact(QUIZ_UI.tagLegend) },
  // QUIZ-01, D-14: the Quiz mode switch on setup adds its label, its state word (On by default, Off once turned off) and
  // its helper line.
  { id: 'setup-quiz-switch', where: 'screen', legacy: null, current: new RegExp('^(' + [QUIZ_UI.switchLabel, QUIZ_UI.on, QUIZ_UI.off, QUIZ_UI.helper].map(escapeRe).join('|') + ')$') },
  // LAY-03, D-15: the Large text switch on setup adds its label, its state word and its helper line.
  {
    id: 'setup-large-text-switch',
    where: 'screen',
    legacy: null,
    current: new RegExp('^(' + [SETTINGS.large, SETTINGS.largeHelper, SETTINGS.on, SETTINGS.off].map(escapeRe).join('|') + ')$'),
  },
  // D-02, plan 06.1-09: the Graphics choice on setup adds its label, the four option names, its helper and its status line.
  {
    id: 'setup-graphics-control',
    where: 'screen',
    legacy: null,
    current: new RegExp('^(' + [GRAPHICS.label, ...Object.values(GRAPHICS.options), GRAPHICS.helper, ...['High', 'Low', 'Classic'].map((n) => GRAPHICS.nowShowing(n))].map(escapeRe).join('|') + ')$'),
  },
  // D-05, plan 07-08: the translation choice on setup adds its label, the three abbreviations and its helper, which names the
  // picked translation in full; plan 07-12 adds the Bible credits button (BIB-03).
  {
    id: 'setup-translation-control',
    where: 'screen',
    legacy: null,
    current: new RegExp('^(' + [BIBLE.label, ...TRANSLATION_IDS.map((id) => TRANSLATIONS[id].abbr), ...TRANSLATION_IDS.map((id) => BIBLE.helper(TRANSLATIONS[id].name)), BIBLE.credits.button].map(escapeRe).join('|') + ')$'),
  },
  // Quick 261213-ht7: the pilgrim name fields on setup add their label, the four field labels and their helper.
  {
    id: 'setup-pilgrim-names',
    where: 'screen',
    legacy: null,
    current: new RegExp('^(' + [SETUP.names, SETUP.namesHelper, ...SETUP.nameLabels].map(escapeRe).join('|') + ')$'),
  },
  // LAY-05, D-11: the turn button names the pilgrim who plays next. LAY-02, D-10: a trapped pilgrim's standings row
  // adds the line that says which color frees them.
  { id: 'pass-to-button', where: 'screen', legacy: /^Next Pilgrim \u2192$/, current: fromCopy(PLAY.passTo) },
  {
    id: 'standings-trapped-line',
    where: 'screen',
    legacy: null,
    current: new RegExp('^(' + ['orange', 'blue', 'green'].map((c) => escapeRe(PLAY.trapped(c))).join('|') + ')$'),
  },
  // LAY-05: in wide full density a turn that follows a question card opens with the prefix naming the pilgrim whose
  // turn it now is, then the reducer's turn wording. The harness settles a card and then passes the turn, so recorded
  // turn messages after a card carry it; the legacy side is the turn-msg pattern.
  {
    id: 'pass-to-prefix',
    where: 'trace',
    legacy: /^.+, the decree awaits\./,
    current: new RegExp('^' + escapeRe(PLAY.passPrefix(NAME_SENTINEL)).split(NAME_SENTINEL).join('.+') + '.+, the road awaits\\.'),
  },
];

// LAY-04, D-17: the journal colors the legacy game recorded, each mapped to the AA color that replaces it. The current
// side is read from the tokens. The map must stay one to one over the recorded colors (validateColorMap, tested below),
// so no two kinds of line can end up looking alike and hide a difference.
export const JOURNAL_COLOR_MAP = {
  '#6a5a4a': TEXT_MUTED, // system lines (still italic)
  '#c0392bcc': PILGRIMS[0].tint,
  '#2874a6cc': PILGRIMS[1].tint,
  '#1e8449cc': PILGRIMS[2].tint,
  '#b7950bcc': PILGRIMS[3].tint,
  '#c0392b': SETBACK, // a backward move
  '#daa520': ACCENT, // victory and shortcut lines, unchanged
  '#8a6a4a': STUCK, // a turn spent trapped
};

const FIXTURE_URL = new URL('./__fixtures__/legacy-trace.json', import.meta.url);
const APP_URL = new URL('./App.jsx', import.meta.url);
const RECORD = process.env.PPP_RECORD_TRACE === '1';
const MAX_ACTIONS = 3000;
const SLOW = 120000;

// 180 games: s = 1..60 and numP = 2, 3, 4 with seed = s*7919 + numP, in ascending seed order.
const GAME_SPECS = [];
for (let s = 1; s <= 60; s++) for (const numP of [2, 3, 4]) GAME_SPECS.push({ seed: s * 7919 + numP, numP });

// The game whose rendered trees become the board, play and end screen baselines (s=1, numP=2).
const SCREEN_GAME = { seed: 7921, numP: 2 };

const ALL_PATHS = [
  'forwardJump',
  'backwardJump',
  'trappedCharacter',
  'trappedWrongDouble',
  'freed',
  'freedByDouble',
  'shortcutNarrowWay',
  'shortcutPathOfElection',
  'trap35',
  'trap65',
  'trap98',
  'reshuffle',
  'win',
  'overshootWin',
];

let TYPES = null;

function discoverTypes(tree) {
  const cv = find(tree, (e) => typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props);
  const sb = find(tree, (e) => typeof e.type === 'function' && 'spaces' in e.props && 'pts' in e.props);
  if (!cv || !sb) throw new Error('could not find CardView and SVGBoard in the play tree');
  return { CardViewType: cv.type, SVGBoardType: sb.type };
}

const buttonByText = (tree, pred) => find(tree, (e) => e.type === 'button' && pred(textRuns(e).join('')));

// Quiz mode is on by default (D-14) and the legacy game had none, so the recorded game turns it off before Start: the
// first switch on setup is Quiz mode, and a tap while it reads on turns it off.
function turnQuizOff(tree) {
  const sw = find(tree, (e) => e.type === 'button' && e.props.role === 'switch');
  if (!sw) throw new Error('the Quiz mode switch is not on the setup screen');
  if (sw.props['aria-checked'] === 'true') sw.props.onClick();
  return render(App);
}

// Plays one complete game through the real App: no DOM, scripted shuffle stream, handlers called directly.
function playGame(numP, seed) {
  resetHooks();
  setRandom(lcg(seed));
  let tree = render(App);
  buttonByText(tree, (t) => t === String(numP)).props.onClick();
  tree = turnQuizOff(render(App));
  buttonByText(tree, (t) => t === 'Submit to Providence').props.onClick();
  tree = render(App);
  if (!TYPES) TYPES = discoverTypes(tree);

  const steps = [];
  const trees = { firstPlay: tree, firstDraw: null, last: tree };
  let logLen = 0;
  const record = (act) => {
    const s = extractStep(tree, TYPES);
    const fresh = s.log.slice(logLen);
    logLen = s.log.length;
    steps.push({ act, ...s, log: fresh });
  };
  record('start');

  for (let n = 0; ; n++) {
    if (n >= MAX_ACTIONS) throw new Error(`game ${seed}/${numP} did not finish in ${MAX_ACTIONS} actions`);
    const cv = find(tree, (e) => e.type === TYPES.CardViewType && typeof e.props.onDraw === 'function');
    let act;
    if (cv) {
      cv.props.onDraw();
      act = 'draw';
    } else {
      const nb = buttonByText(tree, (t) => t.startsWith('Pass to '));
      if (!nb) break;
      nb.props.onClick();
      act = 'next';
    }
    tree = render(App);
    // A special space opens a question card the legacy game never had. Settle it with CONTINUE alone
    // (the shortcut hop happens here), so the step pairs with the legacy step and the Pass-to button is still pressed next.
    const qc = find(tree, (e) => typeof e.type === 'function' && 'onContinue' in e.props && 'onNext' in e.props);
    if (qc) {
      qc.props.onContinue();
      tree = render(App);
    }
    if (act === 'draw' && trees.firstDraw === null) trees.firstDraw = tree;
    trees.last = tree;
    record(act);
  }
  return { seed, numP, steps, trees };
}

// Replays games in order; only the screen game keeps its rendered trees.
function replay(specs) {
  return specs.map(({ seed, numP }) => {
    const g = playGame(numP, seed);
    if (!(seed === SCREEN_GAME.seed && numP === SCREEN_GAME.numP)) delete g.trees;
    return g;
  });
}

function readFixture() {
  return JSON.parse(readFileSync(fileURLToPath(FIXTURE_URL), 'utf8'));
}

function gameRecord(g) {
  return { seed: g.seed, numP: g.numP, steps: g.steps.length, digest: digest(g.steps.map(structureOf)) };
}

// The color of the card that won the game: from the move line, or the freed line when the move line is absent.
function winColor(steps) {
  const last = steps[steps.length - 1];
  if (last.phase !== 'end') return null;
  for (const l of last.log) {
    const m = /: (?:Double )?([A-Za-z]+) → #133$/.exec(l.text) || /: ([a-z]+) — freed!$/.exec(l.text);
    if (m) return m[1].toLowerCase();
  }
  return null;
}

const FREED_RE = / — freed!$/;
const RESHUFFLE_LINE = '⸭ Deck reshuffled. ⸭';

// Which rule paths one recorded game exercises. Reads only the recorded structure and text.
function pathsOf(steps) {
  const hit = new Set();
  let draws = 0;
  for (let i = 1; i < steps.length; i++) {
    const s = steps[i];
    const p = steps[i - 1];
    if (s.act !== 'draw') continue;
    draws++;
    const lines = s.log.map((l) => l.text);
    const who = p.cur;
    const before = p.stuck[who];
    const after = s.stuck[who];
    const samePos = s.positions[who] === p.positions[who];
    if (lines.some((t) => / → forward to #\d+$/.test(t))) hit.add('forwardJump');
    if (lines.some((t) => / → BACKWARD to #\d+$/.test(t))) hit.add('backwardJump');
    if (before && after && s.card && s.card.type === 'location' && samePos) hit.add('trappedCharacter');
    if (before && after && s.card && s.card.type === 'double' && s.card.color !== before && samePos) {
      hit.add('trappedWrongDouble');
    }
    const freed = lines.some((t) => FREED_RE.test(t));
    if (freed) hit.add('freed');
    if (freed && s.card && s.card.type === 'double') hit.add('freedByDouble');
    if (lines.some((t) => t.startsWith('  ↗ The Narrow Way ')) && s.positions[who] === 60) {
      hit.add('shortcutNarrowWay');
    }
    if (lines.some((t) => t.startsWith('  ↗ Path of Election ')) && s.positions[who] === 97) {
      hit.add('shortcutPathOfElection');
    }
    if (after && !samePos) {
      if (s.positions[who] === 35) hit.add('trap35');
      if (s.positions[who] === 65) hit.add('trap65');
      if (s.positions[who] === 98) hit.add('trap98');
    }
  }
  if (draws > 76) hit.add('reshuffle');
  const last = steps[steps.length - 1];
  if (last.phase === 'end') {
    hit.add('win');
    const color = winColor(steps);
    if (color && color !== 'green') hit.add('overshootWin');
  }
  return hit;
}

// Draw steps with the previous step, for the quirk checks.
function drawPairs(traces) {
  const pairs = [];
  for (const steps of traces) {
    for (let i = 1; i < steps.length; i++) {
      if (steps[i].act === 'draw') pairs.push({ prev: steps[i - 1], step: steps[i] });
    }
  }
  return pairs;
}

const lineTexts = (step) => step.log.map((l) => l.text);

// D-01: these are pinned, not fixed. Each check reads the recorded legacy traces.
export const PINNED_QUIRKS = [
  {
    id: 'overshootWin',
    description: 'D-02: when no space of the drawn color is left ahead, findNext returns 133 and the pilgrim wins.',
    check: (traces) => traces.some((steps) => {
      const c = winColor(steps);
      return c !== null && c !== 'green';
    }),
  },
  {
    id: 'reshuffleDiscardsTwo',
    description: 'D-03: after the 76th draw of a deck the next turn reshuffles, so the last two cards are never drawn.',
    check: (traces) => {
      let sawReshuffle = false;
      for (const steps of traces) {
        let draws = 0;
        for (const s of steps) {
          if (s.act === 'draw') draws++;
          if (s.act !== 'next') continue;
          const has = lineTexts(s).includes(RESHUFFLE_LINE);
          if (has !== (draws === 76)) return false;
          if (has) {
            sawReshuffle = true;
            draws = 0;
          }
        }
      }
      return sawReshuffle;
    },
  },
  {
    id: 'trappedIgnoresCharacter',
    description: 'D-04: a trapped pilgrim who draws a character card stays trapped and does not move.',
    check: (traces) => {
      const hits = drawPairs(traces).filter(({ prev, step }) => {
        const who = prev.cur;
        return prev.stuck[who] && step.card && step.card.type === 'location';
      });
      return hits.length > 0 && hits.every(({ prev, step }) => {
        const who = prev.cur;
        return step.stuck[who] === prev.stuck[who] && step.positions[who] === prev.positions[who] && step.msg.includes('Still trapped.');
      });
    },
  },
  {
    id: 'freedMoveHasNoArrowLine',
    description: 'A freed pilgrim gets the freed line and no line with an arrow to a space number.',
    check: (traces) => {
      const hits = drawPairs(traces).filter(({ step }) => lineTexts(step).some((t) => FREED_RE.test(t)));
      return hits.length > 0 && hits.every(({ step }) => lineTexts(step)
        .filter((t) => !t.startsWith('  '))
        .every((t) => !/→ #\d+/.test(t)));
    },
  },
  {
    id: 'trapLandingHasNoOwnLine',
    description: 'Landing in a trap writes only the move line (or the freed line), no line of its own.',
    check: (traces) => {
      const hits = drawPairs(traces).filter(({ prev, step }) => {
        const who = prev.cur;
        return step.stuck[who] && step.positions[who] !== prev.positions[who];
      });
      return hits.length > 0 && hits.every(({ step }) => {
        const lines = lineTexts(step);
        return lines.length === 1 && (/ → #(35|65|98)$/.test(lines[0]) || FREED_RE.test(lines[0])) && step.msg.includes('trapped!');
      });
    },
  },
  {
    id: 'plainLandingTrailingSpace',
    description: 'A landing on a plain space has the message "... -> space #N. " ending in a period and one trailing space.',
    check: (traces) => {
      const msgs = drawPairs(traces).map(({ step }) => step.msg).filter((m) => /→ space #\d+\./.test(m));
      return msgs.length > 0 && msgs.every((m) => m.endsWith('. ') && !m.endsWith('.  '));
    },
  },
  {
    id: 'backwardIsUpperCase',
    description: 'The backward jump log line says BACKWARD in upper case.',
    check: (traces) => {
      const lines = drawPairs(traces).flatMap(({ step }) => lineTexts(step));
      return lines.some((t) => / → BACKWARD to #\d+$/.test(t)) && !lines.some((t) => / → backward to /.test(t));
    },
  },
  {
    id: 'shortcutLineLeadsWithTwoSpaces',
    description: 'The shortcut log line starts with two spaces.',
    check: (traces) => {
      const lines = drawPairs(traces).flatMap(({ step }) => lineTexts(step)).filter((t) => t.includes('↗'));
      return lines.length > 0 && lines.every((t) => t.startsWith('  ↗ ') && !t.startsWith('   '));
    },
  },
  {
    id: 'nowhere',
    description: 'A character card naming the pilgrim\'s own space logs "nowhere"; random play cannot reach it. Pinned by a scripted engine test in plan 03-03.',
    check: null,
  },
  {
    id: 'playAgainKeepsOldState',
    description: 'Play Again only returns to setup; the old players and log stay in state until the next Start. The rendered tree does not show it.',
    check: null,
  },
];

function captureScreens(g) {
  const out = {};
  const setupVariant = (key, patch) => {
    Object.assign(storeState, patch);
    try {
      resetHooks();
      out[key] = textRuns(render(App));
    } finally {
      storeState.waiting = false;
      storeState.installMode = null;
    }
  };
  setupVariant('setup', {});
  setupVariant('setupUpdate', { waiting: true });
  setupVariant('setupInstall', { installMode: 'prompt' });
  setupVariant('setupIos', { installMode: 'ios' });

  const board = find(g.trees.firstPlay, (e) => e.type === TYPES.SVGBoardType);
  out.board = textRuns(renderIsolated(TYPES.SVGBoardType, board.props));
  const cardView = find(g.trees.firstDraw, (e) => e.type === TYPES.CardViewType);
  out.play = [...textRuns(g.trees.firstDraw), ...textRuns(renderIsolated(TYPES.CardViewType, cardView.props))];
  out.end = textRuns(g.trees.last);
  return out;
}

// Curated full traces: the first game (in seed order) for each rule path, plus the first game of each pilgrim count.
function pickCurated(games) {
  const chosen = new Set();
  for (const path of ALL_PATHS) {
    const g = games.find((x) => x.paths.has(path));
    if (g) chosen.add(g);
  }
  for (const n of [2, 3, 4]) chosen.add(games.find((x) => x.numP === n));
  return games.filter((g) => chosen.has(g));
}

describe('legacy App characterization', () => {
  it.skipIf(!RECORD)('records the golden fixture (only from the untouched legacy App.jsx)', () => {
    const source = readFileSync(fileURLToPath(APP_URL), 'utf8').replace(/\r/g, '');
    const actual = createHash('sha256').update(source).digest('hex');
    if (actual !== LEGACY_APP_SHA256) {
      throw new Error(
        `Refusing to record: src/App.jsx hashes to ${actual}, not the legacy ${LEGACY_APP_SHA256}. ` +
          'The fixture can only be recorded from the untouched legacy file.'
      );
    }
    const games = replay(GAME_SPECS).map((g) => ({ ...g, paths: pathsOf(g.steps) }));
    const screenGame = games.find((g) => g.seed === SCREEN_GAME.seed && g.numP === SCREEN_GAME.numP);
    const fixture = {
      version: 1,
      appSha256: LEGACY_APP_SHA256,
      seedRule: 'seed = s*7919 + numP',
      games: games.map(gameRecord),
      curated: pickCurated(games).map((g) => ({
        seed: g.seed,
        numP: g.numP,
        paths: ALL_PATHS.filter((p) => g.paths.has(p)),
        trace: g.steps,
      })),
      screens: captureScreens(screenGame),
    };
    writeFileSync(fileURLToPath(FIXTURE_URL), JSON.stringify(fixture));
    expect(fixture.games.length).toBe(GAME_SPECS.length);
  }, SLOW);

  describe.skipIf(RECORD)('against the recorded fixture', () => {
    const fixture = RECORD ? null : readFixture();
    let live = [];
    // unordered: ['board'] (plan 06-21, reviewed): the token digits moved out of the space groups into their own
    // layer drawn over every space and label, so the board's runs come in a new order. The board screen is compared
    // as a sorted list: every run is still compared and repeated runs are counted, only their order is not.
    const opts = { legacyNames: LEGACY_NAMES, currentNames: CURRENT_NAMES, changes: INTENTIONAL_COPY_CHANGES, colorMap: JOURNAL_COLOR_MAP, unordered: ['board'] };

    beforeAll(() => {
      live = replay(fixture.games.map(({ seed, numP }) => ({ seed, numP })));
    }, SLOW);

    it('the fixture was recorded from the legacy App', () => {
      expect(fixture.appSha256).toBe(LEGACY_APP_SHA256);
    });

    it('the journal color map is one to one over every journal color the fixture recorded', () => {
      const recorded = [...new Set(fixture.curated.flatMap((c) => c.trace.flatMap((step) => step.log.map((l) => l.color))))];
      expect(recorded.sort()).toEqual(Object.keys(JOURNAL_COLOR_MAP).sort());
      expect(validateColorMap(JOURNAL_COLOR_MAP, recorded)).toEqual([]);
    });

    it('replays every recorded game with the same structure', () => {
      expect(live.length).toBe(fixture.games.length);
      live.forEach((g, i) => {
        expect(gameRecord(g), `game ${g.seed}/${g.numP}`).toEqual(fixture.games[i]);
      });
    }, SLOW);

    it('matches the curated traces, text included', () => {
      for (const c of fixture.curated) {
        const g = live.find((x) => x.seed === c.seed && x.numP === c.numP);
        expect(g, `game ${c.seed}/${c.numP} is replayed`).toBeTruthy();
        expect(compareTrace(c.trace, g.steps, opts).slice(0, 5), `game ${c.seed}/${c.numP}`).toEqual([]);
      }
    }, SLOW);

    it('every rule path is hit by the replayed games', () => {
      const counts = Object.fromEntries(ALL_PATHS.map((p) => [p, 0]));
      for (const g of live) for (const p of pathsOf(g.steps)) counts[p]++;
      console.info(`games per rule path (${live.length} games): ${JSON.stringify(counts)}`);
      const missing = ALL_PATHS.filter((p) => counts[p] === 0);
      expect(missing).toEqual([]);
    });

    it('the curated traces together cover every rule path', () => {
      const union = new Set(fixture.curated.flatMap((c) => [...pathsOf(c.trace)]));
      expect(ALL_PATHS.filter((p) => !union.has(p))).toEqual([]);
      for (const c of fixture.curated) expect(c.paths).toEqual(ALL_PATHS.filter((p) => pathsOf(c.trace).has(p)));
    });

    describe('pinned quirks', () => {
      for (const q of PINNED_QUIRKS.filter((x) => x.check)) {
        it(`${q.id}: ${q.description}`, () => {
          expect(q.check(fixture.curated.map((c) => c.trace))).toBe(true);
        });
      }
      it('lists the quirks that need no assertion here', () => {
        expect(PINNED_QUIRKS.filter((x) => !x.check).map((x) => x.id)).toEqual(['nowhere', 'playAgainKeepsOldState']);
      });
    });

    it('renders the same screen text', () => {
      const g = live.find((x) => x.seed === SCREEN_GAME.seed && x.numP === SCREEN_GAME.numP);
      expect(compareScreens(fixture.screens, captureScreens(g), opts).slice(0, 5)).toEqual([]);
      expect(fixture.screens.setupUpdate).toContain('A new version will load when you start.');
      expect(fixture.screens.setupIos).toContain('On iPhone or iPad: tap Share, then Add to Home Screen');
    });
  });
});

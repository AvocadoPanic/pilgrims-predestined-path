import { describe, it, expect, vi, afterEach } from 'vitest';
import { storeState, resetHooks, render, renderIsolated, find, findAll, textRuns } from './test-utils/hookHarness.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { continueTurn } from './QuestionCard.jsx';

vi.mock('react', async (importOriginal) => (await import('./test-utils/hookHarness.js')).mockReact(await importOriginal()));
vi.mock('./pwa/store.js', async () => (await import('./test-utils/hookHarness.js')).mockStore());

import App from './App.jsx';
import QuestionMarker from './QuestionMarker.jsx';
import { translationStore, largeTextStore } from './ui/store.js';
import { WAYSIDE, QUIZ_UI, PLAYER_NAMES, PLAY, END, narrate } from './content/copy.js';
import { MESSAGE } from './ui/tokens.js';
import { QUESTION_IDX, SPACES } from './game/board.js';

// Flow tests for the seed link UI. The real seeded engine deals the decks (no shuffle mock), and the
// location, history and sessionStorage globals are stubbed per test and restored afterwards.

const ORIGIN = 'https://avocadopanic.github.io';
const PATH = '/pilgrims-predestined-path/';
const MAX_ACTIONS = 3000;

const savedGlobals = new Map();
function stubGlobal(name, value) {
  if (!savedGlobals.has(name)) savedGlobals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}
function stubLocation(search, hash = '') {
  stubGlobal('location', { search, href: ORIGIN + PATH + search + hash });
}
function stubHistory() {
  const replaceState = vi.fn();
  stubGlobal('history', { state: null, replaceState });
  return replaceState;
}
function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}
// Fresh seed code 222227 (value 5) from the stubbed Web Crypto source.
function freshDeckIs222227() {
  return vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation((buf) => {
    buf.fill(5);
    return buf;
  });
}

afterEach(() => {
  for (const [name, d] of savedGlobals) {
    if (d) Object.defineProperty(globalThis, name, d);
    else delete globalThis[name];
  }
  savedGlobals.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
  storeState.waiting = false;
  storeState.installMode = null;
  // The singleton remembers a toggle for the visit; every test starts as a first visit.
  largeTextStore.writeLarge(false);
  resetHooks();
});

const buttonByText = (tree, pred) => find(tree, (e) => e.type === 'button' && pred(textRuns(e).join('')));
const cardView = (tree) => find(tree, (e) => typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props);
const questionCard = (tree) => find(tree, (e) => typeof e.type === 'function' && 'onContinue' in e.props && 'onNext' in e.props);

function open() {
  resetHooks();
  return render(App);
}
function click(tree, pred) {
  const b = buttonByText(tree, pred);
  expect(b, 'button is on screen').toBeTruthy();
  b.props.onClick();
  return render(App);
}
// Pick the pilgrim count and press Start. Returns the first play screen.
function startGame(tree, numP = 2) {
  tree = click(tree, (t) => t === String(numP));
  return click(tree, (t) => t === 'Submit to Providence');
}
// Draws and advances until the end screen; returns the end tree and every card drawn, in order.
// An open question card is settled with one Continue tap (CONTINUE then NEXT), the way a player passes the turn.
function playToEnd(tree) {
  const cards = [];
  for (let n = 0; n < MAX_ACTIONS; n++) {
    const open = questionCard(tree);
    if (open) {
      continueTurn(open.props.onContinue, open.props.onNext);
      tree = render(App);
      continue;
    }
    const cv = cardView(tree);
    if (cv && typeof cv.props.onDraw === 'function') {
      cv.props.onDraw();
      tree = render(App);
      const shown = cardView(tree); // gone once the winning card ends the game
      if (shown) cards.push(shown.props.card);
      const qc = questionCard(tree);
      if (qc) {
        continueTurn(qc.props.onContinue, qc.props.onNext);
        tree = render(App);
      }
      continue;
    }
    const nb = buttonByText(tree, (t) => t.startsWith('Pass to '));
    if (!nb) return { tree, cards };
    nb.props.onClick();
    tree = render(App);
  }
  throw new Error('game did not finish');
}
const quizSwitch = (tree) => find(tree, (e) => e.type === 'button' && e.props.role === 'switch');
const clickSwitch = (tree) => {
  const sw = quizSwitch(tree);
  expect(sw, 'the switch is on screen').toBeTruthy();
  sw.props.onClick();
  return render(App);
};
// Quiz mode is the first switch on setup; Large text is the second.
const largeSwitch = (tree) => findAll(tree, (e) => e.type === 'button' && e.props.role === 'switch')[1];
const clickLarge = (tree) => {
  const sw = largeSwitch(tree);
  expect(sw, 'the Large text switch is on screen').toBeTruthy();
  sw.props.onClick();
  return render(App);
};
// The text unit on the screen root (rootProps sets --t there).
const LARGE_T = 'calc(var(--u) * 1.3333)';
const textUnit = (tree) => {
  const roots = findAll(tree, (e) => e.props && e.props.style && '--t' in e.props.style);
  expect(roots, 'one screen root carries --t').toHaveLength(1);
  return roots[0].props.style['--t'];
};
// Draw (and pass the turn) until a question card opens.
function untilQuestion(tree) {
  for (let n = 0; n < MAX_ACTIONS; n++) {
    const qc = questionCard(tree);
    if (qc) return { tree, qc };
    const cv = cardView(tree);
    if (cv && typeof cv.props.onDraw === 'function') {
      cv.props.onDraw();
      tree = render(App);
      continue;
    }
    const nb = buttonByText(tree, (t) => t.startsWith('Pass to '));
    if (!nb) return { tree, qc: null };
    nb.props.onClick();
    tree = render(App);
  }
  throw new Error('no question card opened');
}
const has = (tree, run) => textRuns(tree).includes(run);
const hasReplayLine = (tree) => textRuns(tree).some((r) => r.startsWith('Replaying deck'));

describe('a shared seed link replays its deck once', () => {
  it('shows the line, deals that deck, shows the code at the end, and Play Again clears and strips it', () => {
    stubLocation('?seed=226k78');
    const replaceState = stubHistory();

    let tree = open();
    expect(has(tree, 'Replaying deck 226K78')).toBe(true);

    tree = startGame(tree, 3);
    expect(tree && cardView(tree)).toBeTruthy();
    expect(replaceState).not.toHaveBeenCalled();

    const played = playToEnd(tree);
    expect(played.cards.slice(0, 3)).toEqual([
      { type: 'single', color: 'yellow' },
      { type: 'single', color: 'green' },
      { type: 'single', color: 'red' },
    ]);
    expect(has(played.tree, 'Deck 226K78')).toBe(true);

    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(replaceState).toHaveBeenCalledWith(null, '', PATH);
    expect(hasReplayLine(tree)).toBe(false);

    freshDeckIs222227();
    const again = playToEnd(startGame(tree, 3));
    expect(has(again.tree, 'Deck 222227')).toBe(true);
  });

  it('keeps other parameters and the hash when Play Again strips the seed', () => {
    stubLocation('?a=1&seed=226K78', '#top');
    const replaceState = stubHistory();

    const played = playToEnd(startGame(open()));
    click(played.tree, (t) => t.startsWith('Play Again'));
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(replaceState).toHaveBeenCalledWith(null, '', PATH + '?a=1#top');
  });

  it('does not touch the address bar when the link had no seed', () => {
    stubLocation('?a=1');
    const replaceState = stubHistory();
    freshDeckIs222227();

    const played = playToEnd(startGame(open()));
    click(played.tree, (t) => t.startsWith('Play Again'));
    expect(replaceState).not.toHaveBeenCalled();
  });
});

describe('an invalid seed link is ignored', () => {
  it.each([
    ['wrong length', '?seed=4F2A'],
    ['empty value', '?seed='],
    ['outside the alphabet', '?seed=0F2A9K'],
    ['markup', '?seed=%3Cscript%3E'],
    ['encoded markup in six characters', '?seed=%3Cb%3Ex%3C%2Fb%3E'],
    ['no seed at all', '?x=1'],
    ['over 200 characters', '?seed=226K78&pad=' + 'x'.repeat(300)],
    ['invalid first value before a valid one', '?seed=BAD&seed=226K78'],
  ])('%s deals a normal random game', (_name, search) => {
    stubLocation(search);
    stubHistory();
    freshDeckIs222227();

    let tree = open();
    expect(hasReplayLine(tree)).toBe(false);
    expect(textRuns(tree).some((r) => r.includes('<'))).toBe(false);

    const played = playToEnd(startGame(tree));
    expect(has(played.tree, 'Deck 222227')).toBe(true);
  });
});

describe('no address bar at all (Node default)', () => {
  it('renders setup without a replay line and Play Again does not throw', () => {
    expect(globalThis.location).toBeUndefined();
    freshDeckIs222227();

    const tree = open();
    expect(hasReplayLine(tree)).toBe(false);

    const played = playToEnd(startGame(tree));
    expect(() => click(played.tree, (t) => t.startsWith('Play Again'))).not.toThrow();
  });
});

describe('a game in progress is never changed by the URL (D-07)', () => {
  it('ignores a seed that appears in the address bar after load', () => {
    stubLocation('');
    stubHistory();
    freshDeckIs222227();

    let tree = startGame(open());
    const cv = cardView(tree);
    cv.props.onDraw();
    tree = render(App);
    const before = textRuns(tree).join('|');

    stubLocation('?seed=226K78');
    tree = render(App);
    expect(textRuns(tree).join('|')).toBe(before);

    const played = playToEnd(tree);
    expect(has(played.tree, 'Deck 222227')).toBe(true);
  });
});

describe('Start with an update waiting carries the seed into the handoff', () => {
  const KEY = 'ppp:start-after-update';

  it('saves {numP, seed} and, after the 4 second fallback, deals that deck', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('?seed=226K78');
    stubHistory();
    storeState.waiting = true;

    let tree = open();
    tree = click(tree, (t) => t === '2');
    tree = click(tree, (t) => t === 'Submit to Providence');

    const saved = JSON.parse(storage.getItem(KEY));
    expect(saved.settings).toEqual({ numP: 2, seed: '226K78', quiz: true });
    expect(cardView(tree)).toBeNull();

    vi.advanceTimersByTime(4000);
    tree = render(App);
    const cv = cardView(tree);
    expect(cv).toBeTruthy();
    cv.props.onDraw();
    tree = render(App);
    expect(cardView(tree).props.card).toEqual({ type: 'single', color: 'yellow' });
  });

  it('saves exactly { numP, quiz: true } when the link has no seed (Quiz mode is on by default)', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    storeState.waiting = true;

    let tree = open();
    tree = click(tree, (t) => t === '2');
    click(tree, (t) => t === 'Submit to Providence');

    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, quiz: true });
  });

  it('with the switch left on (the default), saves quiz: true and the game begun by the fallback has Quiz mode on (QUIZ-01, D-14)', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    expect(quizSwitch(tree).props['aria-checked']).toBe('true');
    tree = click(tree, (t) => t === 'Submit to Providence');

    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, quiz: true });
    expect(cardView(tree)).toBeNull();

    vi.advanceTimersByTime(4000);
    tree = render(App);
    const { qc } = untilQuestion(tree);
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.question.quiz).toBe(true);
  });

  it('with the switch left on and a seed link, saves { numP, seed, quiz: true }', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('?seed=226K78');
    stubHistory();
    storeState.waiting = true;

    const tree = click(open(), (t) => t === '2');
    click(tree, (t) => t === 'Submit to Providence');

    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, seed: '226K78', quiz: true });
  });

  it('with the switch turned off, saves quiz: false and a game begun by the fallback has Quiz mode off (D-14)', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    tree = clickSwitch(tree);
    expect(quizSwitch(tree).props['aria-checked']).toBe('false');
    tree = click(tree, (t) => t === 'Submit to Providence');
    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, quiz: false });
    vi.advanceTimersByTime(4000);
    const { qc } = untilQuestion(render(App));
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.question.quiz).toBe(false);
  });

  it('the mount effect maps the consumed handoff through handoffStart and begins with its quiz flag', () => {
    const source = readFileSync(fileURLToPath(new URL('./App.jsx', import.meta.url)), 'utf8').replace(/\r/g, '');
    const effect = source.split('\n').find((l) => l.includes('consumeStartHandoff()'));
    expect(effect, 'the mount effect is in App.jsx').toBeTruthy();
    expect(effect).toContain('handoffStart(h,replaySeed)');
    expect(effect).toContain('begin(a.numP,a.code,a.quiz)');
  });

  it('the mount effect copies the consumed handoff quiz value to the switch state, so an off survives the reload (D-14)', () => {
    const source = readFileSync(fileURLToPath(new URL('./App.jsx', import.meta.url)), 'utf8').replace(/\r/g, '');
    const effect = source.split('\n').find((l) => l.includes('consumeStartHandoff()'));
    expect(effect).toContain('setQuiz(a.quiz)');
    expect(effect).not.toContain('if(a.quiz)');
  });

  it('the mount effect turns Large text on from the mapped handoff, and only from its flag (LAY-03, D-18)', () => {
    const source = readFileSync(fileURLToPath(new URL('./App.jsx', import.meta.url)), 'utf8').replace(/\r/g, '');
    const effect = source.split('\n').find((l) => l.includes('consumeStartHandoff()'));
    expect(effect).toContain('if(a.large)setLarge(true)');
    expect(effect).not.toContain('h.large');
  });

  it('with Large text on, saves exactly { numP: 2, quiz: true, large: true } (LAY-03, D-18)', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    tree = clickLarge(tree);
    expect(largeSwitch(tree).props['aria-checked']).toBe('true');
    tree = click(tree, (t) => t === 'Submit to Providence');

    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, quiz: true, large: true });
    expect(cardView(tree)).toBeNull();
  });

  it('with Large text left off, saves exactly { numP: 2, quiz: true } with no large key', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    expect(largeSwitch(tree).props['aria-checked']).toBe('false');
    click(tree, (t) => t === 'Submit to Providence');

    const settings = JSON.parse(storage.getItem(KEY)).settings;
    expect(settings).toEqual({ numP: 2, quiz: true });
    expect('large' in settings).toBe(false);
  });

  it('with Quiz mode and Large text on and a seed link, saves all four', () => {
    vi.useFakeTimers();
    const storage = memoryStorage();
    stubGlobal('sessionStorage', storage);
    stubLocation('?seed=226K78');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    tree = clickLarge(tree);
    click(tree, (t) => t === 'Submit to Providence');

    expect(JSON.parse(storage.getItem(KEY)).settings).toEqual({ numP: 2, seed: '226K78', quiz: true, large: true });
  });

  it('a game begun by the fallback keeps Large text on: the play root carries the larger text unit', () => {
    vi.useFakeTimers();
    stubGlobal('sessionStorage', memoryStorage());
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    let tree = click(open(), (t) => t === '2');
    tree = clickLarge(tree);
    click(tree, (t) => t === 'Submit to Providence');
    vi.advanceTimersByTime(4000);
    tree = render(App);
    expect(cardView(tree)).toBeTruthy();
    expect(textUnit(tree)).toBe(LARGE_T);
  });
});

describe('Large text is remembered on the device (BIB-05, D-09, Phase 6 D-18)', () => {
  const rootFlag = (tree) => {
    const roots = findAll(tree, (e) => e.props && e.props.style && '--t' in e.props.style);
    expect(roots, 'one screen root carries --t').toHaveLength(1);
    return roots[0].props['data-large-text'];
  };
  afterEach(() => largeTextStore.writeLarge(false));

  it('with the store answering on, the first render of setup already has data-large-text on and the larger text unit', () => {
    largeTextStore.writeLarge(true);
    const tree = open();
    expect(rootFlag(tree)).toBe('on');
    expect(textUnit(tree)).toBe(LARGE_T);
    expect(largeSwitch(tree).props['aria-checked']).toBe('true');
  });

  it("toggling on setup writes the exact strings 'on' and 'off' to the store", () => {
    let tree = open();
    expect(largeTextStore.readLarge()).toBe(false);
    tree = clickLarge(tree);
    expect(largeTextStore.readLarge()).toBe(true);
    expect(rootFlag(tree)).toBe('on');
    tree = clickLarge(tree);
    expect(largeTextStore.readLarge()).toBe(false);
    expect(rootFlag(tree)).toBe('off');
    expect(largeSwitch(tree).props['aria-checked']).toBe('false');
  });

  it("the Settings switch writes to the same store and shares one state with setup", () => {
    freshDeckIs222227();
    let tree = startGame(clickLarge(open()), 2);
    expect(largeTextStore.readLarge()).toBe(true);
    const settingsLarge = (t) => find(t, (e) => e.type === 'button' && e.props.role === 'switch' && e.props['aria-describedby'] === 'settings-large-help');
    find(tree, (e) => e.type === 'button' && e.props.id === 'settings-button').props.onClick();
    tree = render(App);
    expect(settingsLarge(tree).props['aria-checked']).toBe('true');
    settingsLarge(tree).props.onClick();
    tree = render(App);
    expect(largeTextStore.readLarge()).toBe(false);
    expect(rootFlag(tree)).toBe('off');
  });

  it('a second visit that finds the store on starts a game with the larger text unit', () => {
    freshDeckIs222227();
    largeTextStore.writeLarge(true);
    const tree = startGame(open(), 2);
    expect(rootFlag(tree)).toBe('on');
    expect(textUnit(tree)).toBe(LARGE_T);
  });

  // The hook harness runs no effects, so the mount effect is read as source (as the handoff tests above do): it sets Large
  // text on through the one setter, which writes the device store, so the handoff and the store never disagree.
  it('the handoff mount effect and the toggle both go through the one setter that writes the store', () => {
    const source = readFileSync(fileURLToPath(new URL('./App.jsx', import.meta.url)), 'utf8').replace(/\r/g, '');
    const setter = source.split('\n').find((l) => l.includes('const setLarge='));
    expect(setter, 'App.jsx holds one setLarge').toBeTruthy();
    expect(setter).toContain('largeTextStore.writeLarge(');
    expect(source).toContain('useState(()=>largeTextStore.readLarge())');
    const toggle = source.split('\n').find((l) => l.includes('const toggleLarge='));
    expect(toggle).toContain('setLarge(');
    expect(toggle).not.toContain('setLarge(v=>');
  });
});

describe('Large text is off when nothing carried it (LAY-03 empty edge)', () => {
  it('a fresh setup screen has the switch off and --t equal to var(--u)', () => {
    const tree = open();
    expect(largeSwitch(tree).props['aria-checked']).toBe('false');
    expect(textUnit(tree)).toBe('var(--u)');
  });

  it('a Start with an update waiting and no switch change begins a game with --t equal to var(--u)', () => {
    vi.useFakeTimers();
    stubGlobal('sessionStorage', memoryStorage());
    stubLocation('');
    stubHistory();
    storeState.waiting = true;

    const tree = click(open(), (t) => t === '2');
    click(tree, (t) => t === 'Submit to Providence');
    vi.advanceTimersByTime(4000);
    const play = render(App);
    expect(cardView(play)).toBeTruthy();
    expect(textUnit(play)).toBe('var(--u)');
  });
});

describe('Play Again keeps the Quiz mode switch where the table left it (QUIZ-01)', () => {
  it('setup after a finished quiz game (the default) still shows the switch on', () => {
    freshDeckIs222227();
    let tree = click(open(), (t) => t === '2');
    tree = click(tree, (t) => t === 'Submit to Providence');
    const played = playToEnd(tree);
    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(quizSwitch(tree).props['aria-checked']).toBe('true');
    expect(textRuns(quizSwitch(tree))).toContain(QUIZ_UI.on);
  });

  it('setup after a finished game with the switch turned off still shows it off', () => {
    freshDeckIs222227();
    const played = playToEnd(startGame(clickSwitch(open()), 2));
    const tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(quizSwitch(tree).props['aria-checked']).toBe('false');
  });
});

describe('Play Again keeps Large text where the table left it (LAY-03, D-18)', () => {
  it('setup after a finished game with Large text on still shows it on, with Quiz mode off as it was', () => {
    freshDeckIs222227();
    let tree = click(clickSwitch(open()), (t) => t === '2');
    tree = clickLarge(tree);
    tree = click(tree, (t) => t === 'Submit to Providence');
    expect(textUnit(tree)).toBe(LARGE_T);
    const played = playToEnd(tree);
    expect(textUnit(played.tree)).toBe(LARGE_T);
    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(largeSwitch(tree).props['aria-checked']).toBe('true');
    expect(quizSwitch(tree).props['aria-checked']).toBe('false');
    expect(textUnit(tree)).toBe(LARGE_T);
  });

  it('setup after a finished game with both switches on still shows both on', () => {
    freshDeckIs222227();
    let tree = click(open(), (t) => t === '2');
    tree = clickLarge(tree);
    tree = click(tree, (t) => t === 'Submit to Providence');
    const played = playToEnd(tree);
    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(largeSwitch(tree).props['aria-checked']).toBe('true');
    expect(quizSwitch(tree).props['aria-checked']).toBe('true');
  });

  it('setup after a finished game with Large text off still shows it off', () => {
    freshDeckIs222227();
    const played = playToEnd(startGame(open(), 2));
    const tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(largeSwitch(tree).props['aria-checked']).toBe('false');
    expect(textUnit(tree)).toBe('var(--u)');
  });
});

describe('question spaces on the play screen (QST-01, QST-03)', () => {
  it('a whole 2-pilgrim game meets a question space and writes its journal line', () => {
    freshDeckIs222227();
    const played = playToEnd(startGame(open(), 2));
    const landLog = new RegExp('^' + WAYSIDE.landLog('X').replace('X', '.+') + '$');
    const lines = textRuns(played.tree).filter((r) => r === WAYSIDE.restLog || landLog.test(r));
    expect(lines.length).toBeGreaterThan(0);
  });

  it('the board draws one marker per question space, each named from the copy module', () => {
    freshDeckIs222227();
    const tree = startGame(open(), 2);
    const board = find(tree, (e) => typeof e.type === 'function' && 'spaces' in e.props && 'pts' in e.props);
    expect(board, 'the board is on screen').toBeTruthy();
    const markers = findAll(renderIsolated(board.type, board.props), (e) => e.type === QuestionMarker);
    expect(markers).toHaveLength(QUESTION_IDX.length);
    expect(markers.map((m) => m.props.label)).toEqual(QUESTION_IDX.map((i) => WAYSIDE.markerLabel(i, SPACES[i].color)));
  });
});

describe('Quiz mode on the card (QUIZ-01, QUIZ-02)', () => {
  function startWith(on) {
    freshDeckIs222227();
    let tree = click(open(), (t) => t === '2');
    if (!on) tree = clickSwitch(tree);
    return click(tree, (t) => t === 'Submit to Providence');
  }

  it('setup shows an on switch named Quiz mode as the first switch, and a tap turns it off (D-14, QUIZ-06)', () => {
    let tree = open();
    const sw = quizSwitch(tree);
    expect(sw, 'the switch is on screen').toBeTruthy();
    expect(findAll(tree, (e) => e.type === 'button' && e.props.role === 'switch')[0]).toBe(sw);
    expect(sw.props['aria-checked']).toBe('true');
    expect(sw.props['aria-describedby']).toBe('quiz-help');
    expect(textRuns(sw)).toContain(QUIZ_UI.switchLabel);
    expect(textRuns(sw)).toContain(QUIZ_UI.on);
    expect(find(tree, (e) => e.props && e.props.id === 'quiz-help')).toBeTruthy();
    tree = clickSwitch(tree);
    expect(quizSwitch(tree).props['aria-checked']).toBe('false');
    expect(textRuns(quizSwitch(tree))).toContain(QUIZ_UI.off);
    expect(textRuns(quizSwitch(tree))).not.toContain(QUIZ_UI.on);
  });

  it('a new game opens its first card in the quiz pick state with 3 options and Pass (D-14, QUIZ-06)', () => {
    const { qc } = untilQuestion(startGame(open(), 2));
    expect(qc, 'a card opened').toBeTruthy();
    const q = qc.props.question;
    expect(q.quiz).toBe(true);
    expect(q.result).toBeNull();
    expect([...q.order].sort()).toEqual([0, 1, 2]);
    expect(typeof qc.props.onAnswer).toBe('function');
  });

  it('with the switch on, the first card opens with a seeded order and one tap records a result once', () => {
    const { tree, qc } = untilQuestion(startWith(true));
    expect(qc, 'a card opened').toBeTruthy();
    const q = qc.props.question;
    expect(q.again).toBe(false);
    expect(q.quiz).toBe(true);
    expect([...q.order].sort()).toEqual([0, 1, 2]);
    expect(q.result).toBeNull();
    expect(typeof qc.props.onAnswer).toBe('function');
    qc.props.onAnswer(q.order.indexOf(0));
    const after = questionCard(render(App)).props.question;
    expect(after.result).toBe('correct');
    expect(after.order).toEqual(q.order);
    expect(after.pick).toBe(q.order.indexOf(0));
    // a second tap on another option changes nothing
    questionCard(render(App)).props.onAnswer((q.order.indexOf(0) + 1) % 3);
    expect(questionCard(render(App)).props.question).toEqual(after);
    expect(tree).toBeTruthy();
    const played = playToEnd(render(App));
    expect(has(played.tree, 'Deck 222227')).toBe(true);
  });

  it('with the switch turned off, cards open without a quiz and the game plays to the end', () => {
    const { qc } = untilQuestion(startWith(false));
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.question.quiz).toBe(false);
    expect(qc.props.question.order).toBeNull();
    const played = playToEnd(render(App));
    expect(has(played.tree, 'Deck 222227')).toBe(true);
  });
  it('a right answer on a card with room shows the move, and Continue moves the pilgrim and writes the journal line (QUIZ-04)', () => {
    let { tree, qc } = untilQuestion(startWith(true));
    const eligible = (q) => q.quiz === true && q.bonus && q.bonus.trapped === false && q.bonus.steps > 0;
    // Settle every card without answering until one has room for a bonus; unanswered cards earn nothing.
    for (let n = 0; qc && !eligible(qc.props.question); n++) {
      expect(n, 'an eligible card turned up').toBeLessThan(200);
      continueTurn(qc.props.onContinue, qc.props.onNext);
      ({ tree, qc } = untilQuestion(render(App)));
    }
    expect(qc, 'an eligible quiz card opened').toBeTruthy();
    const q = qc.props.question;
    const { bonus } = q;
    expect([1, 2]).toContain(bonus.steps);
    const before = textRuns(tree).filter((r) => /^#[0-9]+$/.test(r));
    qc.props.onAnswer(q.order.indexOf(0));
    const answered = questionCard(render(App));
    expect(answered.props.question.result).toBe('correct');
    expect(answered.props.question.bonus).toEqual(bonus);
    continueTurn(answered.props.onContinue, answered.props.onNext);
    const end = render(App);
    // exactly one pilgrim has the bonus line, and that pilgrim's chip shows the space the preview named
    const names = PLAYER_NAMES.slice(0, 2).filter((name) => textRuns(end).includes(QUIZ_UI.bonusLog(name, bonus.steps, bonus.to)));
    expect(names).toHaveLength(1);
    const chips = findAll(end, (e) => e.type === 'div' && textRuns(e).includes(names[0]) && textRuns(e).some((r) => /^#[0-9]+$/.test(r)));
    const chip = chips.sort((a, b) => textRuns(a).length - textRuns(b).length)[0];
    expect(textRuns(chip)).toContain('#' + bonus.to);
    expect(textRuns(chip)).not.toContain('#' + q.at);
    expect(before.length).toBeGreaterThan(0);
  });

});

describe('the Quiz switch in the Settings sheet (QUIZ-06, D-14)', () => {
  const settingsButton = (tree) => find(tree, (e) => e.type === 'button' && e.props.id === 'settings-button');
  const settingsSheet = (tree) => find(tree, (e) => typeof e.type === 'function' && e.props.name === 'settings');
  const settingsQuiz = (tree) => find(tree, (e) => e.type === 'button' && e.props.role === 'switch' && e.props['aria-describedby'] === 'settings-quiz-help');
  const openSettings = (tree) => {
    settingsButton(tree).props.onClick();
    return render(App);
  };
  const closeSettings = (tree) => {
    settingsSheet(tree).props.onClose();
    return render(App);
  };

  it('is the first switch in the sheet, shows the game state, and shares one state with the setup switch', () => {
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    const sw = settingsQuiz(tree);
    expect(sw, 'the sheet has a Quiz switch').toBeTruthy();
    expect(findAll(settingsSheet(tree), (e) => e.type === 'button' && e.props.role === 'switch')[0]).toBe(sw);
    expect(sw.props['aria-checked']).toBe('true');
    expect(textRuns(sw)).toContain(QUIZ_UI.switchLabel);
    expect(find(tree, (e) => e.props && e.props.id === 'settings-quiz-help')).toBeTruthy();
    sw.props.onClick();
    tree = render(App);
    expect(settingsQuiz(tree).props['aria-checked']).toBe('false');
    expect(textRuns(settingsQuiz(tree))).toContain(QUIZ_UI.off);
    // play on to the end, then Play Again: the setup switch follows the sheet
    tree = closeSettings(tree);
    const played = playToEnd(tree);
    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    expect(quizSwitch(tree).props['aria-checked']).toBe('false');
    expect(textRuns(quizSwitch(tree))).toContain(QUIZ_UI.off);
  });

  it('turned off before the first question space, the next question card is a plain card', () => {
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    settingsQuiz(tree).props.onClick();
    tree = closeSettings(render(App));
    const { qc } = untilQuestion(tree);
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.question.quiz).toBe(false);
    expect(qc.props.question.order).toBeNull();
  });

  it('turned on in a game that began with the quiz off, the next first question card is a quiz card', () => {
    freshDeckIs222227();
    let tree = openSettings(startGame(clickSwitch(open()), 2));
    expect(settingsQuiz(tree).props['aria-checked']).toBe('false');
    settingsQuiz(tree).props.onClick();
    tree = closeSettings(render(App));
    const { qc } = untilQuestion(tree);
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.question.quiz).toBe(true);
    expect([...qc.props.question.order].sort()).toEqual([0, 1, 2]);
  });

  it('a card that is already open keeps the state it opened with', () => {
    freshDeckIs222227();
    let { tree, qc } = untilQuestion(startGame(open(), 2));
    expect(qc.props.question.quiz).toBe(true);
    tree = openSettings(tree);
    settingsQuiz(tree).props.onClick();
    tree = render(App);
    expect(questionCard(tree).props.question.quiz).toBe(true);
    expect(questionCard(tree).props.question.order).toEqual(qc.props.question.order);
  });

  it('never changes the deck: the same cards are drawn with the switch toggled mid-game (seeded replay)', () => {
    freshDeckIs222227();
    const plain = playToEnd(startGame(open(), 2));
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    settingsQuiz(tree).props.onClick();
    tree = closeSettings(render(App));
    const toggled = playToEnd(tree);
    expect(toggled.cards).toEqual(plain.cards);
    expect(has(toggled.tree, 'Deck 222227')).toBe(true);
  });
});

describe('the translation choice in the Settings sheet (BIB-01, D-05, D-09)', () => {
  const settingsButton = (tree) => find(tree, (e) => e.type === 'button' && e.props.id === 'settings-button');
  const settingsSheet = (tree) => find(tree, (e) => typeof e.type === 'function' && e.props.name === 'settings');
  const option = (tree, id) => find(settingsSheet(tree), (e) => e.type === 'button' && e.props['data-translation-option'] === id);
  const pressed = (tree) => findAll(settingsSheet(tree), (e) => e.type === 'button' && e.props['data-translation-option'] && e.props['aria-pressed'] === 'true').map((e) => e.props['data-translation-option']);
  const openSettings = (tree) => {
    settingsButton(tree).props.onClick();
    return render(App);
  };
  const closeSettings = (tree) => {
    settingsSheet(tree).props.onClose();
    return render(App);
  };
  afterEach(() => translationStore.writeTranslation('net'));

  it('holds three pressed-state buttons after the Graphics group, and the first switch in the sheet is still Quiz mode', () => {
    freshDeckIs222227();
    const tree = openSettings(startGame(open(), 2));
    const sheet = settingsSheet(tree);
    expect(findAll(sheet, (e) => e.type === 'button' && e.props['data-translation-option']).map((e) => e.props['data-translation-option'])).toEqual(['bsb', 'kjv', 'net']);
    expect(pressed(tree)).toEqual(['net']);
    expect(findAll(sheet, (e) => e.type === 'button' && e.props.role === 'switch')[0].props['aria-describedby']).toBe('settings-quiz-help');
  });

  it('a pick in Settings is stored, shows pressed, and the setup control after Play Again shares it', () => {
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    option(tree, 'kjv').props.onClick();
    tree = render(App);
    expect(pressed(tree)).toEqual(['kjv']);
    expect(translationStore.readTranslation()).toBe('kjv');
    tree = closeSettings(tree);
    const played = playToEnd(tree);
    tree = click(played.tree, (t) => t.startsWith('Play Again'));
    const setupPressed = findAll(tree, (e) => e.type === 'button' && e.props['data-translation-option'] && e.props['aria-pressed'] === 'true');
    expect(setupPressed.map((e) => e.props['data-translation-option'])).toEqual(['kjv']);
  });

  it('switched before the first question space, the next question card speaks the new translation', () => {
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    option(tree, 'bsb').props.onClick();
    tree = closeSettings(render(App));
    const { qc } = untilQuestion(tree);
    expect(qc, 'a card opened').toBeTruthy();
    expect(qc.props.translation).toBe('bsb');
  });

  it('never changes the game: the same cards are drawn with the translation switched mid-game (seeded replay)', () => {
    freshDeckIs222227();
    const plain = playToEnd(startGame(open(), 2));
    freshDeckIs222227();
    let tree = openSettings(startGame(open(), 2));
    option(tree, 'kjv').props.onClick();
    tree = closeSettings(render(App));
    const switched = playToEnd(tree);
    expect(switched.cards).toEqual(plain.cards);
    expect(has(switched.tree, 'Deck 222227')).toBe(true);
  });
});

// ─── The side panel: the Pass-to button, the journal and the turn message (LAY-02, LAY-05, D-10, D-11) ───

const board = (tree) => find(tree, (e) => typeof e.type === 'function' && 'spaces' in e.props && 'pts' in e.props);
const passButton = (tree) => buttonByText(tree, (t) => t.startsWith('Pass to '));
const withRef = (tree) => findAll(tree, (e) => 'ref' in e.props && e.props.ref);
const messages = (tree) => findAll(tree, (e) => e.type === 'p' && e.props.style && e.props.style.color === MESSAGE);
const standingsRows = (tree) =>
  findAll(tree, (e) => e.type === 'div' && [e.props.children].flat(Infinity).some((k) => k && k.type === 'span' && /^#\d+$/.test(textRuns(k).join(''))));

describe('the Pass-to button names the pilgrim who plays next (LAY-05, D-11)', () => {
  it.each([2, 3, 4])('with %i pilgrims, every plain landing names players[(cur + 1) mod count] and one click makes that pilgrim active', (count) => {
    freshDeckIs222227();
    let tree = startGame(open(), count);
    let passes = 0;
    let wrapped = false;
    for (let n = 0; n < MAX_ACTIONS && (passes < 2 * count || !wrapped); n++) {
      const qc = questionCard(tree);
      if (qc) {
        continueTurn(qc.props.onContinue, qc.props.onNext);
        tree = render(App);
        continue;
      }
      const cv = cardView(tree);
      if (cv && typeof cv.props.onDraw === 'function') {
        cv.props.onDraw();
        tree = render(App);
        continue;
      }
      const nb = passButton(tree);
      expect(nb, 'a draw that ends the game comes after the passes this test needs').toBeTruthy();
      const cur = board(tree).props.cur;
      const want = (cur + 1) % count;
      expect(textRuns(nb).join('')).toBe(PLAY.passTo(PLAYER_NAMES[want]));
      nb.props.onClick();
      tree = render(App);
      expect(board(tree).props.cur).toBe(want);
      passes++;
      if (cur === count - 1) wrapped = true;
    }
    expect(passes).toBeGreaterThanOrEqual(2 * count);
    expect(wrapped, 'the turn came back round to the first pilgrim').toBe(true);
  });
});

// The turn message text, and the reducer's own turn message for pilgrim cur (with or without a trap).
const messageText = (tree) => textRuns(messages(tree)[0]).join('');
const turnMessages = (cur) => [null, 'red', 'green', 'blue', 'yellow', 'orange', 'purple'].map((need) => narrate({ type: 'turn', player: cur, need }, PLAYER_NAMES).msg);

describe('the wide turn message names the next pilgrim after a Continue passes the turn (LAY-05)', () => {
  it('after Continue on a question card, the message is the prefix for the new current pilgrim, then the reducer message', () => {
    freshDeckIs222227();
    const { qc } = untilQuestion(startGame(open(), 2));
    expect(qc, 'a card opened').toBeTruthy();
    continueTurn(qc.props.onContinue, qc.props.onNext);
    const tree = render(App);
    const cur = board(tree).props.cur;
    const prefix = PLAY.passPrefix(PLAYER_NAMES[cur]);
    const text = messageText(tree);
    expect(text.startsWith(prefix)).toBe(true);
    expect(turnMessages(cur)).toContain(text.slice(prefix.length));
    expect(messages(tree)).toHaveLength(1);
  });

  it('after that pilgrim draws, the message has no prefix', () => {
    freshDeckIs222227();
    const { qc } = untilQuestion(startGame(open(), 2));
    continueTurn(qc.props.onContinue, qc.props.onNext);
    let tree = render(App);
    expect(messageText(tree).startsWith(PLAY.passTo(''))).toBe(true);
    cardView(tree).props.onDraw();
    tree = render(App);
    expect(messageText(tree).startsWith(PLAY.passTo(''))).toBe(false);
    expect(messageText(tree).length).toBeGreaterThan(0);
  });

  it('after a plain landing passed with the Pass-to button, the message has no prefix', () => {
    freshDeckIs222227();
    let tree = startGame(open(), 2);
    for (let n = 0; n < MAX_ACTIONS; n++) {
      const qc = questionCard(tree);
      if (qc) {
        continueTurn(qc.props.onContinue, qc.props.onNext);
        tree = render(App);
        continue;
      }
      const cv = cardView(tree);
      if (cv && typeof cv.props.onDraw === 'function') {
        cv.props.onDraw();
        tree = render(App);
        continue;
      }
      break;
    }
    const nb = passButton(tree);
    expect(nb, 'a turn ended with the Pass-to button').toBeTruthy();
    nb.props.onClick();
    tree = render(App);
    const cur = board(tree).props.cur;
    expect(messageText(tree).startsWith(PLAY.passTo(''))).toBe(false);
    expect(turnMessages(cur)).toContain(messageText(tree));
  });
});

describe('the play and end trees keep the shape the recorded games read (LAY-02)', () => {
  it('the play tree has exactly one element with a ref and exactly one paragraph in the turn message color', () => {
    freshDeckIs222227();
    let tree = startGame(open(), 3);
    expect(withRef(tree)).toHaveLength(1);
    expect(messages(tree)).toHaveLength(1);
    expect(standingsRows(tree)).toHaveLength(3);
    cardView(tree).props.onDraw();
    tree = render(App);
    expect(withRef(tree)).toHaveLength(1);
    expect(messages(tree)).toHaveLength(1);
  });

  it('the end tree keeps the standings rows, the journal and one turn message paragraph, and has no deck', () => {
    freshDeckIs222227();
    const { tree } = playToEnd(startGame(open(), 4));
    expect(textRuns(tree)).toContain(END.title);
    expect(cardView(tree)).toBeNull();
    expect(standingsRows(tree)).toHaveLength(4);
    const journal = withRef(tree);
    expect(journal).toHaveLength(1);
    expect(textRuns(journal[0])[0]).toBe(PLAY.logTitle);
    expect(textRuns(journal[0]).length).toBeGreaterThan(1);
    expect(messages(tree)).toHaveLength(1);
  });
});

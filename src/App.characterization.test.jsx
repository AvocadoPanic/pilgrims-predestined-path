import { describe, it, expect, vi } from 'vitest';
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
import { extractStep, structureOf, digest, compareTrace } from './test-utils/trace.js';

vi.mock('react', async (importOriginal) => (await import('./test-utils/hookHarness.js')).mockReact(await importOriginal()));
vi.mock('./pwa/store.js', async () => (await import('./test-utils/hookHarness.js')).mockStore());

import App from './App.jsx';

// Characterization of the legacy App (commit 04ee760). The recorder only runs while src/App.jsx
// is the untouched legacy file, so the fixture can never be re-recorded from refactored code.
export const LEGACY_APP_SHA256 = 'e2de869a81afc3e1600abab6ab9f7eb7a7564df878961c0127aaaf288614930b';
export const LEGACY_NAMES = ['The Elect', 'The Pilgrim', 'The Saint', 'The Vessel'];
// Plan 03-06 points this at the copy module's names.
export const CURRENT_NAMES = ['The Elect', 'The Pilgrim', 'The Saint', 'The Vessel'];

// Wording changes the later plans are allowed to make. Entries may be ADDED; the fixture is never re-recorded.
// Entry shape: { id: string, where: 'trace' | 'screen', legacy: RegExp | null, current: RegExp | null }
//   trace:  a legacy msg/log/card string matching `legacy` is exempt from equality (the current string must be non-empty)
//   screen: legacy text runs matching `legacy` and current text runs matching `current` are dropped before comparing
export const INTENTIONAL_COPY_CHANGES = [];

const FIXTURE_URL = new URL('./__fixtures__/legacy-trace.json', import.meta.url);
const APP_URL = new URL('./App.jsx', import.meta.url);
const RECORD = process.env.PPP_RECORD_TRACE === '1';
const MAX_ACTIONS = 3000;

// seed = s*7919 + numP. The tracer game is s=5, numP=2: the first 2-pilgrim game in seed order that includes
// a trapped pilgrim (seed 7921, s=1, has no trap, so a change to the stuck template would not show in it).
const GAME_SPECS = [{ seed: 39597, numP: 2 }];

let TYPES = null;

function discoverTypes(tree) {
  const cv = find(tree, (e) => typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props);
  const sb = find(tree, (e) => typeof e.type === 'function' && 'spaces' in e.props && 'pts' in e.props);
  if (!cv || !sb) throw new Error('could not find CardView and SVGBoard in the play tree');
  return { CardViewType: cv.type, SVGBoardType: sb.type };
}

const buttonByText = (tree, pred) => find(tree, (e) => e.type === 'button' && pred(textRuns(e).join('')));

// Plays one complete game through the real App: no DOM, scripted Math.random, handlers called directly.
function playGame(numP, seed) {
  resetHooks();
  setRandom(lcg(seed));
  const spy = vi.spyOn(Math, 'random').mockImplementation(() => nextRandom());
  try {
    let tree = render(App);
    buttonByText(tree, (t) => t === String(numP)).props.onClick();
    tree = render(App);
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
        const nb = buttonByText(tree, (t) => t.startsWith('Next Pilgrim'));
        if (!nb) break;
        nb.props.onClick();
        act = 'next';
      }
      tree = render(App);
      if (act === 'draw' && trees.firstDraw === null) trees.firstDraw = tree;
      trees.last = tree;
      record(act);
    }
    return { seed, numP, steps, trees };
  } finally {
    spy.mockRestore();
  }
}

function replay(specs) {
  return specs.map(({ seed, numP }) => playGame(numP, seed));
}

function readFixture() {
  return JSON.parse(readFileSync(fileURLToPath(FIXTURE_URL), 'utf8'));
}

function gameRecord(g) {
  return { seed: g.seed, numP: g.numP, steps: g.steps.length, digest: digest(g.steps.map(structureOf)) };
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
    const games = replay(GAME_SPECS);
    const fixture = {
      version: 1,
      appSha256: LEGACY_APP_SHA256,
      seedRule: 'seed = s*7919 + numP',
      games: games.map(gameRecord),
      curated: games.map((g) => ({ seed: g.seed, numP: g.numP, paths: [], trace: g.steps })),
      screens: {},
    };
    writeFileSync(fileURLToPath(FIXTURE_URL), JSON.stringify(fixture));
    expect(fixture.games.length).toBe(games.length);
  });

  describe.skipIf(RECORD)('against the recorded fixture', () => {
    const fixture = RECORD ? null : readFixture();

    it('the fixture was recorded from the legacy App', () => {
      expect(fixture.appSha256).toBe(LEGACY_APP_SHA256);
    });

    it('replays every recorded game with the same structure', () => {
      const live = replay(fixture.games.map(({ seed, numP }) => ({ seed, numP })));
      live.forEach((g, i) => {
        expect(gameRecord(g), `game ${g.seed}/${g.numP}`).toEqual(fixture.games[i]);
      });
    });

    it('matches the curated traces, text included', () => {
      for (const c of fixture.curated) {
        const g = playGame(c.numP, c.seed);
        const mismatches = compareTrace(c.trace, g.steps, {
          legacyNames: LEGACY_NAMES,
          currentNames: CURRENT_NAMES,
          changes: INTENTIONAL_COPY_CHANGES,
        });
        expect(mismatches.slice(0, 5), `game ${c.seed}/${c.numP}`).toEqual([]);
      }
    });
  });
});

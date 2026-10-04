import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import { PLAYER_NAMES, SPACE_TEXT, FLAVORS, CARD, BOARD, SETUP, UPDATE, INSTALL, PLAY, END, narrate, cardLabel } from './copy.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('copy module owns the words', () => {
  const app = read('../App.jsx');
  const OWNED = [
    'How to Play',
    'Submit to Providence',
    'Install this game',
    'On iPhone or iPad',
    'A new version will load when you start.',
    'Loading the new version...',
    'Next Pilgrim',
    'SOLI DEO GLORIA',
    'has reached Glorification',
    'Brother Adam',
    'The blood of the covenant.',
    'Draw Card',
    'GLORIFICATION',
    'Pilgrims:',
    'A Game of Reformed Theology',
    'Total Depravity',
    'Go to ',
    '2nd next ',
    'Replaying deck ',
    'Slough of',
    'Forest of',
    'The Narrow Way',
    'Deck reshuffled',
    'Still trapped',
    'Predestined Path',
  ];
  it.each(OWNED)('App.jsx holds no copy of %j', (text) => {
    expect(app.includes(text)).toBe(false);
  });

  it('App.jsx renders from the copy module and keeps the build id', () => {
    expect(app).toContain('from "./content/copy.js"');
    expect(app).toContain('{__BUILD_ID__}');
  });

  it('the Phase 2 install and update lines keep their exact wording (D-12)', () => {
    expect(UPDATE).toEqual({ waiting: 'A new version will load when you start.', loading: 'Loading the new version...' });
    expect(INSTALL).toEqual({ button: 'Install this game', ios: 'On iPhone or iPad: tap Share, then Add to Home Screen' });
  });
});

describe('import rule', () => {
  const gameDir = fileURLToPath(new URL('../game/', import.meta.url));
  const files = readdirSync(gameDir).filter((f) => f.endsWith('.js'));

  it('there are game files to check', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('src/game/%s imports nothing from src/content', (f) => {
    const src = readFileSync(gameDir + f, 'utf8');
    expect(/from\s+['"][^'"]*content[^'"]*['"]/.test(src)).toBe(false);
    expect(/import\s*\(\s*['"][^'"]*content/.test(src)).toBe(false);
  });

  it('copy.js has no import statement at all', () => {
    const src = read('./copy.js');
    expect(/^\s*import\s/m.test(src)).toBe(false);
    expect(/\bimport\s*\(/.test(src)).toBe(false);
    expect(/\brequire\s*\(/.test(src)).toBe(false);
  });
});

describe('copy shape', () => {
  const keys = (o) => Object.keys(o).map(Number).sort((a, b) => a - b);

  it('SPACE_TEXT keys equal the board indices', () => {
    expect(keys(SPACE_TEXT.named)).toEqual([...NAMED_IDX].sort((a, b) => a - b));
    expect(keys(SPACE_TEXT.dot)).toEqual(keys(DOT_IDX));
    expect(keys(SPACE_TEXT.shortcut)).toEqual(keys(SHORTCUT_IDX));
    expect(keys(SPACE_TEXT.landmark)).toEqual([...LANDMARK_IDX].sort((a, b) => a - b));
    expect(SPACE_TEXT.final.name).toBe('Glorification');
  });

  it('PLAYER_NAMES has four non-empty strings', () => {
    expect(PLAYER_NAMES).toHaveLength(4);
    PLAYER_NAMES.forEach((n) => {
      expect(typeof n).toBe('string');
      expect(n.length).toBeGreaterThan(0);
    });
  });

  it('every card color has a flavor line', () => {
    ['red', 'green', 'blue', 'yellow', 'orange', 'purple'].forEach((c) => expect(typeof FLAVORS[c]).toBe('string'));
  });

  it('every SETUP.rules entry is an array of strings or single-key {em} / {strong} objects', () => {
    expect(SETUP.rules.length).toBeGreaterThan(0);
    SETUP.rules.forEach((para) => {
      expect(Array.isArray(para)).toBe(true);
      para.forEach((seg) => {
        if (typeof seg === 'string') return;
        const k = Object.keys(seg);
        expect(k).toHaveLength(1);
        expect(['em', 'strong']).toContain(k[0]);
        expect(typeof seg[k[0]]).toBe('string');
      });
    });
  });

  it('the small screens expose the documented fields', () => {
    expect(typeof CARD.draw).toBe('string');
    expect(CARD.needToEscape('blue')).toBe('Need blue to escape');
    expect(CARD.goTo('X')).toBe('Go to X');
    expect(CARD.nextColor({ type: 'double', color: 'red' })).toBe('2nd next red');
    expect(CARD.nextColor({ type: 'single', color: 'red' })).toBe('Next red');
    expect(BOARD.start).toBe('START');
    expect(BOARD.glorification).toBe('GLORIFICATION');
    expect(SETUP.titleLines).toHaveLength(2);
    expect(SETUP.tulip).toHaveLength(5);
    expect(SETUP.replaying('ABC234')).toBe('Replaying deck ABC234');
    expect(typeof PLAY.header).toBe('string');
    expect(typeof PLAY.next).toBe('string');
    expect(typeof PLAY.logTitle).toBe('string');
    expect(END.lines).toHaveLength(2);
    expect(END.winner('The Elect')).toBe('The Elect has reached Glorification.');
    expect(END.deck('ABC234')).toBe('Deck ABC234');
  });

  it('cardLabel names single, double and location cards', () => {
    expect(cardLabel({ type: 'single', color: 'red' })).toBe('Red');
    expect(cardLabel({ type: 'double', color: 'blue' })).toBe('Double Blue');
    expect(cardLabel({ type: 'location', target: 42 })).toBe('Martin Luther');
  });

  it('narrate returns an object for every event type in the engine vocabulary', () => {
    const card = { type: 'single', color: 'red' };
    const events = [
      { type: 'deal', player: 0 },
      { type: 'stillTrapped', player: 1, card, need: 'blue' },
      { type: 'freed', player: 0, color: 'blue' },
      { type: 'jump', player: 0, card: { type: 'location', target: 8 }, dir: 'forward', to: 8 },
      { type: 'move', player: 0, card, to: 3 },
      { type: 'win', player: 0 },
      { type: 'shortcut', player: 0, at: 48, to: 60 },
      { type: 'trap', player: 0, at: 35, color: 'orange' },
      { type: 'land', player: 0, at: 8 },
      { type: 'land', player: 0, at: 4 },
      { type: 'reshuffle' },
      { type: 'turn', player: 1, need: null },
      { type: 'turn', player: 1, need: 'green' },
    ];
    events.forEach((e) => {
      const t = narrate(e, PLAYER_NAMES);
      expect(t && typeof t).toBe('object');
      expect('msg' in t || 'log' in t).toBe(true);
    });
    expect(narrate({ type: 'land', player: 0, at: 4 }, PLAYER_NAMES).msg).toBe('The Elect → space #4. ');
    expect(narrate({ type: 'unknown', player: 0 }, PLAYER_NAMES)).toEqual({ msg: null, log: null });
  });
});

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLORS, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import * as copy from './copy.js';
import { PLAYER_NAMES, SPACE_TEXT, FLAVORS, CARD, BOARD, SETUP, UPDATE, INSTALL, PLAY, END, ANCHORS, narrate, cardLabel } from './copy.js';
import { BANNED_PHRASES, OLD_PLAYER_NAMES, STATUS_WORDS, normalize } from '../test-utils/bannedPhrases.js';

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
    expect(END.lines.length).toBeGreaterThan(0);
    expect(END.winner('Hopeful')).toBe('Hopeful has reached Glorification.');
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
    expect(narrate({ type: 'land', player: 0, at: 4 }, PLAYER_NAMES).msg).toBe('Christian → space #4. ');
    expect(narrate({ type: 'unknown', player: 0 }, PLAYER_NAMES)).toEqual({ msg: null, log: null });
  });
});

// ─── Guard layer 1 and the ACC-06 checks: everything reachable from the copy module ───

const SAMPLE_CODE = '226K78';
const CARDS = [
  ...COLORS.flatMap((c) => [{ type: 'single', color: c }, { type: 'double', color: c }]),
  ...NAMED_IDX.map((target) => ({ type: 'location', target })),
];
const NAMED_CARDS = CARDS.filter((c) => c.type === 'location');
const SPECIAL_AT = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX, 4];

// One event of every type in the engine vocabulary, for every card, color, direction, trap, shortcut and
// special space, once per player.
function sampleEvents() {
  const ev = [{ type: 'reshuffle' }, { type: 'unknown' }];
  PLAYER_NAMES.forEach((_, player) => {
    ev.push({ type: 'deal', player }, { type: 'win', player }, { type: 'turn', player, need: null });
    COLORS.forEach((color) => {
      ev.push({ type: 'turn', player, need: color }, { type: 'freed', player, color });
      CARDS.forEach((card) => ev.push({ type: 'stillTrapped', player, card, need: color }));
    });
    NAMED_CARDS.forEach((card) => ['forward', 'BACKWARD', 'nowhere'].forEach((dir) => ev.push({ type: 'jump', player, card, dir, to: card.target })));
    CARDS.forEach((card) => ev.push({ type: 'move', player, card, to: 3 }));
    Object.entries(SHORTCUT_IDX).forEach(([at, to]) => ev.push({ type: 'shortcut', player, at: Number(at), to }));
    Object.entries(DOT_IDX).forEach(([at, color]) => ev.push({ type: 'trap', player, at: Number(at), color }));
    SPECIAL_AT.forEach((at) => ev.push({ type: 'land', player, at }));
  });
  return ev;
}

const FUNCTION_SAMPLES = {
  narrate: () => sampleEvents().map((e) => narrate(e, PLAYER_NAMES)),
  cardLabel: () => CARDS.map((c) => cardLabel(c)),
  needToEscape: (f) => COLORS.map((c) => f(c)),
  goTo: (f) => PLAYER_NAMES.map((n) => f(n)),
  nextColor: (f) => CARDS.filter((c) => c.type !== 'location').map((c) => f(c)),
  replaying: (f) => [f(SAMPLE_CODE)],
  winner: (f) => PLAYER_NAMES.map((n) => f(n)),
  deck: (f) => [f(SAMPLE_CODE)],
};

// Every string reachable from a copy export. Functions are called with sample arguments; a function with
// no sample fails loudly so a new one cannot slip past the guard.
function collect(v, out, key) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collect(x, out));
  else if (typeof v === 'function') {
    if (!FUNCTION_SAMPLES[key]) throw new Error('flattenCopy: no sample arguments for function ' + key);
    collect(FUNCTION_SAMPLES[key](v), out);
  } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => collect(x, out, k));
}

// ANCHORS and EPIGRAPH_SOURCE are data and are checked separately.
const DATA_EXPORTS = ['ANCHORS', 'EPIGRAPH_SOURCE'];
function flattenCopy() {
  const out = [];
  Object.entries(copy)
    .filter(([k]) => !DATA_EXPORTS.includes(k))
    .forEach(([k, v]) => collect(v, out, k));
  return out;
}

function offenders(strings) {
  const hits = [];
  for (const s of strings) {
    const n = normalize(s);
    for (const phrase of BANNED_PHRASES) if (n.includes(phrase)) hits.push(phrase + ' in ' + JSON.stringify(s));
  }
  return hits;
}

describe('guard layer 1: the copy module', () => {
  const strings = flattenCopy();

  it('scans a real amount of text (Edge ACC-05 empty)', () => {
    expect(strings.length).toBeGreaterThanOrEqual(100);
    expect(sampleEvents().length).toBeGreaterThan(100);
  });

  it('no string reachable from the copy module holds a retired phrase', () => {
    expect(offenders(strings)).toEqual([]);
  });

  it('the anchors table is scanned too', () => {
    const anchorStrings = [];
    collect(ANCHORS, anchorStrings);
    expect(anchorStrings.length).toBeGreaterThan(0);
    expect(offenders(anchorStrings)).toEqual([]);
  });

  it('normalize survives curly quotes, escaped quotes and odd whitespace (Edge ACC-05 encoding)', () => {
    expect(normalize('THE   Outcome\n is fixed')).toBe('the outcome is fixed');
    expect(normalize('Pilgrim\u2019s')).toBe("pilgrim's");
    expect(normalize("It\\'s")).toBe("it's");
    expect(offenders(['As IF  you had\ta \u201Cchoice\u201D'])).toEqual([]);
    expect(offenders(['As IF  you had\ta choice'])).toHaveLength(1);
  });
});

describe('ACC-06: no player is labeled', () => {
  it('has exactly the four Bunyan pilgrims, with none of the retired names', () => {
    expect(PLAYER_NAMES).toHaveLength(4);
    expect(PLAYER_NAMES).toEqual(['Christian', 'Faithful', 'Hopeful', 'Christiana']);
    PLAYER_NAMES.forEach((n) => {
      expect(n.length).toBeGreaterThan(0);
      expect(OLD_PLAYER_NAMES).not.toContain(n);
      expect(STATUS_WORDS.test(n), n).toBe(false);
    });
  });

  it('no narrated message or log line, for any event and any pilgrim, uses a status word', () => {
    expect(PLAYER_NAMES).toHaveLength(4);
    const events = sampleEvents();
    expect(events.length).toBeGreaterThan(100);
    const hits = [];
    for (const e of events) {
      const t = narrate(e, PLAYER_NAMES);
      for (const text of [t.msg, t.log && t.log.text]) if (text && STATUS_WORDS.test(text)) hits.push(text);
    }
    expect(hits).toEqual([]);
  });

  it('no end-screen line uses a status word', () => {
    expect(END.lines.length).toBeGreaterThan(0);
    PLAYER_NAMES.forEach((n) => expect(STATUS_WORDS.test(END.winner(n)), END.winner(n)).toBe(false));
    END.lines.forEach((l) => expect(STATUS_WORDS.test(l), l).toBe(false));
    expect(STATUS_WORDS.test(END.playAgain)).toBe(false);
  });

  it('the status pattern matches status words and not "election" (Edge ACC-06 encoding)', () => {
    ['The Elect', 'the elect', 'SAINTS', 'chosen', 'passed over'].forEach((s) => expect(STATUS_WORDS.test(s), s).toBe(true));
    ['election', 'Path of Election', 'Unconditional Election'].forEach((s) => expect(STATUS_WORDS.test(s), s).toBe(false));
  });
});

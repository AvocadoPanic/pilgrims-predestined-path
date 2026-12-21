import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLORS, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, QUESTION_IDX, SPACES } from '../game/board.js';
import * as copy from './copy.js';
import { PLAYER_NAMES, SPACE_TEXT, FLAVORS, CARD, BOARD, SETUP, UPDATE, INSTALL, OFFLINE, PLAY, SETTINGS, GRAPHICS, BIBLE, DIFFERENCES, BOARD_LOADING, END, QUESTION_UI, QUIZ_UI, WAYSIDE, ANCHORS, narrate, cardLabel } from './copy.js';
import { QUESTIONS } from './questions.js';
import { TAGS } from './tags.js';
import { BANNED_PHRASES, OLD_PLAYER_NAMES, STATUS_WORDS, normalize } from '../test-utils/bannedPhrases.js';
import { gradeRounded, READABILITY_MAX } from '../test-utils/readability.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

// Every view file: App.jsx plus each non-test .js or .jsx file under src/layout and src/ui, when those folders exist.
// The ownership tests read all of them as one text, so a label typed into a layout file fails like one typed into App.jsx.
function viewFilesIn(rel) {
  const dir = fileURLToPath(new URL(rel, import.meta.url));
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap((e) => {
      if (e.isDirectory()) return viewFilesIn(rel + e.name + '/');
      return /\.jsx?$/.test(e.name) && !e.name.includes('.test.') ? [rel + e.name] : [];
    });
}
const VIEW_FILES = ['../App.jsx', ...viewFilesIn('../layout/'), ...viewFilesIn('../ui/')];
const VIEW_TEXT = VIEW_FILES.map(read).join('\n');

describe('copy module owns the words', () => {
  const app = VIEW_TEXT;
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
    'A Wayside Question',
    'A quiet stretch of road',
    'question space',
    // Phase 6 (LAY-05, D-11, D-15, D-21).
    'Pass to',
    'Tap to see the board',
    'Last turn',
    'Back to the board',
    'Large text',
    'Bigger words',
    'Soft sound effects',
    'Game board.',
    // Phase 6.1 (D-02): the Graphics choice and the loading plate.
    'Auto picks what suits',
    'Classic is the flat map',
    'Now showing',
    'Laying the road',
    // Quick 261213-ht7: the pilgrim name fields on setup.
    'leave a box blank',
    'Pilgrim 1',
    // Phase 7 (D-14, D-16): the one-time offline note.
    'Ready to play offline',
    'no longer depends on the Wi-Fi',
    // Phase 7 (D-05): the translation choice on setup.
    'Bible translation',
    'Change it any time',
    // Phase 7 (D-08): the read-in-context link.
    'Read in context',
    // Phase 7 (D-15): the offline label beside an external link.
    'needs internet',
    // Phase 7 (BIB-03, D-07, D-23): the credits panel and its ESV link-out line.
    'Bible credits',
    'Close credits',
    'does not include the ESV',
    // Phase 7 (BIB-06, D-10): the difference note heading.
    'Where translations differ',
  ];

  it('reads App.jsx and every non-test file under src/layout and src/ui', () => {
    expect(VIEW_FILES[0]).toBe('../App.jsx');
    expect(VIEW_FILES.some((f) => f.includes('.test.'))).toBe(false);
    expect(VIEW_FILES).toContain('../ui/tokens.js');
    expect(VIEW_TEXT.length).toBeGreaterThan(read('../App.jsx').length);
  });

  it.each(OWNED)('no view file holds a copy of %j', (text) => {
    expect(app.includes(text)).toBe(false);
  });

  it('the view renders from the copy module and keeps the build id', () => {
    expect(/from\s+(['"])\.{1,2}\/(?:[^'"\n]*\/)?content\/copy\.js\1/.test(app)).toBe(true);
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
    expect(typeof SETUP.tulipLabel).toBe('string');
    expect(typeof SETUP.overshoot).toBe('string');
    expect(SETUP.replaying('ABC234')).toBe('Replaying deck ABC234');
    expect(typeof PLAY.header).toBe('string');
    // LAY-05, D-11: the old turn button label is retired; the button says PLAY.passTo(name).
    expect(PLAY.next).toBeUndefined();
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
    ev.push({ type: 'wayside', player, at: 5 }, { type: 'rest', player, at: 5 });
    ev.push({ type: 'bonus', player, from: 62, to: 64, steps: 2 }, { type: 'bonus', player, from: 131, to: 132, steps: 1 });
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
  markerLabel: (f) => QUESTION_IDX.map((i) => f(i, SPACES[i].color)),
  landMsg: (f) => PLAYER_NAMES.map((n) => f(n, 5)),
  landLog: (f) => PLAYER_NAMES.map((n) => f(n)),
  restMsg: (f) => PLAYER_NAMES.map((n) => f(n)),
  bonusNote: (f) => [f(1, 64), f(2, 64)],
  shortcutBonus: (f) => [f(60, 2, 64), f(97, 1, 99)],
  bonusMsg: (f) => PLAYER_NAMES.flatMap((n) => [f(n, 1), f(n, 2)]),
  bonusLog: (f) => PLAYER_NAMES.flatMap((n) => [f(n, 2, 64), f(n, 1, 132)]),
  // Phase 6: every pilgrim name, the three trap colors, and a chip with and without a trap color.
  passTo: (f) => PLAYER_NAMES.map((n) => f(n)),
  passPrefix: (f) => PLAYER_NAMES.map((n) => f(n)),
  trapped: (f) => Object.values(DOT_IDX).map((c) => f(c)),
  chipName: (f) => PLAYER_NAMES.flatMap((n) => Object.entries(DOT_IDX).flatMap(([at, c]) => [f(n, Number(at)), f(n, Number(at), c)])),
  floater: (f) => [f(1), f(2)],
  // Phase 6.1: the Graphics status line, for each tier name it can show.
  nowShowing: (f) => ['High', 'Low', 'Classic'].map((n) => f(n)),
  // Phase 7: the translation helper, for each full name it can show.
  helper: (f) => ['Berean Standard Bible', 'King James Version', 'NET Bible'].map((n) => f(n)),
  // Phase 7: the accessible name of a read-in-context link, for each reader host.
  readInContextName: (f) => [f('Romans 9:22', 'biblehub.com'), f('Psalm 23:4', 'ebible.org'), f('1 Timothy 2:4', 'netbible.org')],
  // Phase 7: the difference-note phrase lines, for each shipped note.
  parts: (f) => DIFFERENCES.notes.map((n) => f(n)),
  line: (f) => DIFFERENCES.notes.map((n) => f(n)),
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

// ANCHORS is data and is checked separately.
const DATA_EXPORTS = ['ANCHORS'];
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

// ─── Epigraph, TULIP, rules and anchors ───

const EPIGRAPH_SENTENCE = 'Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election.';

describe('epigraph (ACC-04)', () => {
  it('is the verified Beveridge sentence in straight quotes', () => {
    expect(SETUP.epigraph.quote.replace(/^"|"$/g, '')).toBe(EPIGRAPH_SENTENCE);
    expect(SETUP.epigraph.quote.startsWith('"') && SETUP.epigraph.quote.endsWith('"')).toBe(true);
  });

  it('names the work, the section and the translation', () => {
    const a = SETUP.epigraph.attribution;
    expect(a).toContain('III.24.5');
    expect(a).toContain('Beveridge');
    expect(a).toContain('1845');
    expect(a).toBe('Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)');
  });
});

describe('TULIP (D-17)', () => {
  it('has five rows in order, each with a name and a gloss', () => {
    expect(SETUP.tulip.map((r) => r.letter).join('')).toBe('TULIP');
    SETUP.tulip.forEach((r) => {
      expect(r.name.length).toBeGreaterThan(0);
      expect(r.gloss.length).toBeGreaterThan(0);
      expect(r.name[0]).toBe(r.letter);
    });
  });

  it('is labeled as a summary of the Canons of Dort, not as Calvin', () => {
    expect(SETUP.tulipLabel).toContain('Canons of Dort');
    expect(SETUP.tulipLabel).not.toMatch(/calvin/i);
  });
});

describe('anchors stay off screen (user decision 3)', () => {
  const IDS = [
    'names', 'deal.msg', 'deal.log', 'turn.msg', 'setup.note', 'end.lines', 'end.playAgain', 'play.logTitle',
    'epigraph', 'tulip.label', 'tulip.T', 'tulip.U', 'tulip.L', 'tulip.I', 'tulip.P', 'rules.shortcuts', 'rules.overshoot',
  ];

  it.each(IDS)('ANCHORS has an entry for %s', (id) => {
    const a = ANCHORS[id];
    expect(a, id).toBeTruthy();
    expect(typeof a.why).toBe('string');
    expect(a.why.length).toBeGreaterThan(0);
    expect(Array.isArray(a.anchors)).toBe(true);
    expect(a.anchors.length > 0 || a.why.startsWith('plain'), id).toBe(true);
  });

  it('no rendered copy string carries an anchor citation or a confession citation', () => {
    const strings = flattenCopy();
    expect(strings.length).toBeGreaterThanOrEqual(100);
    const citations = Object.values(ANCHORS).flatMap((a) => a.anchors);
    expect(citations.length).toBeGreaterThan(0);
    const hits = [];
    for (const s of strings) {
      if (/\b(WCF|Dort)\s+[0-9IVX]/.test(s)) hits.push(s);
      for (const c of citations) if (s.includes(c)) hits.push(s);
    }
    expect(hits).toEqual([]);
  });

  it('the epigraph attribution is the only on-screen citation', () => {
    const citing = flattenCopy().filter((s) => /\bInstitutes\b|\b[IVX]+\.\d+\.\d+\b/.test(s));
    expect(citing).toEqual([SETUP.epigraph.attribution]);
  });
});

// Every string in QUESTION_UI, including the three tradition labels.
function questionUiStrings() {
  const out = [];
  collect(QUESTION_UI, out);
  return out;
}

// Every string in QUIZ_UI, including the three letters, the trapped lines and the three result lines.
function quizUiStrings() {
  const out = [];
  collect(QUIZ_UI, out);
  return out;
}

// Every string Phase 6 adds: the new PLAY keys (functions called with their samples) and all of SETTINGS.
function phase6Strings() {
  const { header, logTitle, ...added } = PLAY;
  const out = [];
  collect(added, out);
  collect(SETTINGS, out);
  return out;
}

describe('typography of new and rewritten lines', () => {
  const BAD = /[\u2014\u2013\u2018\u2019\u201C\u201D]/;
  const rewritten = () => {
    const out = [
      narrate({ type: 'deal', player: 0 }, PLAYER_NAMES).msg,
      narrate({ type: 'deal', player: 0 }, PLAYER_NAMES).log.text,
      // The legacy stuck suffix on a turn message is legacy text, so the turn is checked with no color needed.
      narrate({ type: 'turn', player: 0, need: null }, PLAYER_NAMES).msg,
      SETUP.note,
      SETUP.overshoot,
      SETUP.tulipLabel,
      WAYSIDE.name,
      WAYSIDE.rulesLine,
      WAYSIDE.restLog,
      WAYSIDE.landMsg(PLAYER_NAMES[0], 5),
      WAYSIDE.landLog(PLAYER_NAMES[0]),
      WAYSIDE.restMsg(PLAYER_NAMES[0]),
      WAYSIDE.markerLabel(5, 'purple'),
      SETUP.epigraph.quote,
      SETUP.epigraph.attribution,
      SETUP.rules[1].map((g) => (typeof g === 'string' ? g : g.strong)).join(''),
      PLAY.logTitle,
      END.playAgain,
      ...END.lines,
      ...PLAYER_NAMES,
      ...SETUP.tulip.flatMap((r) => [r.name, r.gloss]),
      ...questionUiStrings(),
      ...quizUiStrings(),
      ...phase6Strings(),
    ];
    Object.values(ANCHORS).forEach((a) => out.push(a.why, ...a.anchors));
    return out;
  };

  it('has no em-dash, en-dash or curly quote', () => {
    const strings = rewritten();
    expect(strings.length).toBeGreaterThan(20);
    expect(strings.filter((s) => BAD.test(s))).toEqual([]);
  });

  it('keeps the Submit to Providence button and draw prompt (D-09)', () => {
    expect(SETUP.start).toBe('Submit to Providence');
    expect(CARD.submit).toBe('Submit to Providence');
    expect(narrate({ type: 'deal', player: 0 }, PLAYER_NAMES).msg).toContain('submit to Providence');
  });

  it('keeps the dot-space sentence byte for byte and drops the favored-pilgrims claim', () => {
    const r = SETUP.rules[1];
    expect(r[0]).toBe('Land on a ');
    expect(r[1]).toEqual({ strong: '● dot space' });
    expect(r[2].startsWith(" and you're trapped until you draw its color. ")).toBe(true);
  });
});

// ─── The Phase 6 labels: Pass to, the handoff, the recap, the standings and the settings (LAY-05) ───

describe('Phase 6 strings hold the UI-SPEC wording (LAY-05)', () => {
  it('writes the Pass-to label and the turn-message prefix', () => {
    expect(PLAY.passTo('Faithful')).toBe('Pass to Faithful');
    expect(PLAY.passPrefix('Faithful')).toBe('Pass to Faithful. ');
    PLAYER_NAMES.forEach((n) => {
      expect(PLAY.passPrefix(n)).toBe(PLAY.passTo(n) + '. ');
      expect(/[^ ] $/.test(PLAY.passPrefix(n)), n).toBe(true);
    });
  });

  it('names a chip with its space, and with the trap color when trapped', () => {
    expect(PLAY.chipName('Hopeful', 35, 'orange')).toBe('Hopeful, space 35, trapped, needs orange');
    expect(PLAY.chipName('Hopeful', 35)).toBe('Hopeful, space 35');
    expect(PLAY.chipName('Hopeful', 35, null)).toBe('Hopeful, space 35');
  });

  it('writes the trapped line and the bonus floater', () => {
    expect(PLAY.trapped('blue')).toBe('Trapped: needs blue');
    expect(PLAY.floater(2)).toBe('+2');
    expect(PLAY.floater(1)).toBe('+1');
  });

  it('holds exactly the Copywriting Contract strings on the play screen', () => {
    const { header, logTitle, passTo, passPrefix, trapped, chipName, floater, ...plain } = PLAY;
    expect([passTo, passPrefix, trapped, chipName, floater].map((f) => typeof f)).toEqual(['function', 'function', 'function', 'function', 'function']);
    expect(plain).toEqual({
      handoffHint: 'Tap to see the board.',
      lastTurn: 'Last turn',
      journal: 'Journal',
      pilgrims: 'Pilgrims',
      closeSheet: 'Back to the board',
      boardLabel: 'Game board. Drag or use the arrow keys to look around.',
    });
  });

  it('holds exactly the Copywriting Contract strings for the settings', () => {
    expect(SETTINGS).toEqual({
      title: 'Settings',
      on: 'On',
      off: 'Off',
      large: 'Large text',
      largeHelper: 'Bigger words everywhere, on the board too.',
      sound: 'Sound',
      soundHelper: 'Soft sound effects. No music.',
    });
  });

  it('leaves the two remaining older play strings as they were', () => {
    expect(PLAY.header).toBe("\u2720 The Pilgrim's Predestined Path \u2720");
    expect(PLAY.logTitle).toBe("The Pilgrim's Journal");
  });

  it('collects every new string, with the functions called on their samples', () => {
    const strings = phase6Strings();
    // 6 plain play strings, 4 Pass-to labels, 4 prefixes, 3 trapped lines, 24 chip names, 2 floaters, 7 settings strings.
    expect(strings).toHaveLength(6 + 4 + 4 + 3 + 24 + 2 + 7);
    strings.forEach((s) => expect(typeof s).toBe('string'));
    expect(flattenCopy()).toContain(PLAY.passTo('Faithful'));
    expect(flattenCopy()).toContain(PLAY.passPrefix('Christiana'));
    expect(flattenCopy()).toContain(SETTINGS.largeHelper);
  });

  it('passes the typography check: no em-dash, en-dash, curly quote or exclamation mark', () => {
    expect(phase6Strings().filter((s) => /[\u2014\u2013\u2018\u2019\u201C\u201D!]/.test(s))).toEqual([]);
  });

  it('passes the retired-phrase scan and labels no player (ACC-06)', () => {
    const strings = phase6Strings();
    expect(offenders(strings)).toEqual([]);
    expect(strings.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });
});

// ─── The question card's labels (Phase 4, QST-05) ───

describe('QUESTION_UI holds the UI-SPEC wording', () => {
  it('is exactly the Copywriting Contract strings', () => {
    expect(QUESTION_UI).toEqual({
      continue: 'Continue',
      showAnswer: 'Show the answer',
      showAnswerAgain: 'Show answer again',
      goDeeper: 'Go deeper',
      showLess: 'Show less',
      frame: 'What Reformed Christians say',
      talkItOver: 'Talk it over',
      shortcutNote: 'Continue, and your pilgrim takes the shortcut.',
      tradition: {
        catholic: 'What Catholic Christians say',
        lutheran: 'What Lutheran Christians say',
        arminian: 'What Arminian Christians say',
      },
    });
  });

  it('is strings only, so the function-sample check has nothing to call', () => {
    const strings = questionUiStrings();
    expect(strings).toHaveLength(11);
    strings.forEach((s) => expect(typeof s).toBe('string'));
  });

  it('passes the typography check: no em-dash, en-dash, curly quote or exclamation mark', () => {
    expect(questionUiStrings().filter((s) => /[—–‘’“”!]/.test(s))).toEqual([]);
  });

  it('passes the retired-phrase scan and labels no player', () => {
    const strings = questionUiStrings();
    expect(offenders(strings)).toEqual([]);
    expect(strings.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(QUESTION_UI.frame);
    expect(flattenCopy()).toContain(QUESTION_UI.tradition.arminian);
  });
});

describe('the play screen and the card type none of the card labels', () => {
  const app = VIEW_TEXT;
  const card = read('../QuestionCard.jsx');
  const LABELS = ['Show the answer', 'Show answer again', 'What Reformed Christians say', 'Talk it over', 'Go deeper', 'Show less', QUESTION_UI.shortcutNote];

  it.each(LABELS)('App.jsx and QuestionCard.jsx hold no copy of %j', (text) => {
    expect(app.includes(text)).toBe(false);
    expect(card.includes(text)).toBe(false);
  });

  it('QuestionCard.jsx draws the labels from QUESTION_UI', () => {
    expect(card).toContain("from './content/copy.js'");
    expect(card).toContain('QUESTION_UI.');
  });

  it('QuestionCard.jsx draws the read-in-context words from BIBLE and holds no copy of them (D-08)', () => {
    expect(card).toContain('BIBLE.readInContext');
    expect(card).toContain('BIBLE.readInContextName(');
    expect(card.includes('Read in context')).toBe(false);
  });

  it('QuestionCard.jsx holds no question, quip or answer text from any card', () => {
    const cards = Object.values(QUESTIONS);
    expect(cards.length).toBeGreaterThan(0);
    const hits = [];
    for (const c of cards) for (const text of [c.question, c.quip, c.answer]) if (card.includes(text)) hits.push(text);
    expect(hits).toEqual([]);
  });
});

describe('the wayside narration (D-05 to D-07)', () => {
  it('maps a wayside event to the landing message and the journal line', () => {
    PLAYER_NAMES.forEach((name, player) => {
      expect(narrate({ type: 'wayside', player, at: 5 }, PLAYER_NAMES)).toEqual({
        msg: WAYSIDE.landMsg(name, 5),
        log: { text: WAYSIDE.landLog(name), type: 'wayside' },
      });
    });
  });

  it('maps a rest event to the rest message and an italic system journal line', () => {
    PLAYER_NAMES.forEach((name, player) => {
      expect(narrate({ type: 'rest', player, at: 5 }, PLAYER_NAMES)).toEqual({
        msg: WAYSIDE.restMsg(name),
        log: { text: WAYSIDE.restLog, type: 'system' },
      });
    });
  });

  it('keeps the agreed wording', () => {
    expect(WAYSIDE.name).toBe('A Wayside Question');
    expect(WAYSIDE.markerLabel(5, 'purple')).toBe('Space 5, purple, question space');
    expect(WAYSIDE.restMsg('Hopeful')).toBe('Hopeful stops at a wayside space. A quiet stretch of road. Rest a moment.');
    expect(WAYSIDE.restLog).toBe('A quiet stretch of road. Rest a moment.');
    expect(WAYSIDE.landLog('Hopeful')).toBe('Hopeful: A Wayside Question');
  });
});

// ─── The quiz labels (Phase 5, QUIZ-01 to QUIZ-05) ───

describe('QUIZ_UI holds the UI-SPEC wording', () => {
  it('is exactly the Copywriting Contract strings', () => {
    const { bonusNote, shortcutBonus, bonusMsg, bonusLog, noRoom, trappedCorrect, ...labels } = QUIZ_UI;
    expect([typeof bonusNote, typeof shortcutBonus, typeof bonusMsg, typeof bonusLog]).toEqual(['function', 'function', 'function', 'function']);
    expect(noRoom).toBe('The road ahead is too short for a bonus.');
    expect(trappedCorrect).toBe('No bonus from here, but well answered.');
    expect(labels).toEqual({
      switchLabel: 'Quiz mode',
      on: 'On',
      off: 'Off',
      helper: 'Pick one of three answers before the answer is shown. Talk it over if you like; the pilgrim whose turn it is makes the call. A right answer moves your pilgrim 2 plain spaces ahead. A wrong answer or Pass has no penalty.',
      prompt: 'Which would Reformed Christians say?',
      letters: ['A', 'B', 'C'],
      pass: 'Pass and show the answer',
      trapped: {
        35: 'No bonus from the Slough, but give it a try.',
        65: 'No bonus from the Dark Night, but give it a try.',
        98: 'No bonus from the Valley, but give it a try.',
      },
      result: { correct: 'Correct.', wrong: 'Not this time. No penalty.', pass: 'Passed. No penalty.' },
      correct: 'Correct answer',
      yourPick: 'Your pick',
      notReformed: 'Not the Reformed answer',
      // The answer tags of Phase 6.1 (D-15). correct and notReformed left the reveal but stay for scripts/signoff.mjs.
      tags: { answer: 'The answer', heresy: 'Named heresy', error: 'Named error', common: 'Common error', tradition: 'Another tradition' },
      traditionName: { arminian: 'Arminian', catholic: 'Roman Catholic', lutheran: 'Lutheran' },
      tagLegend: 'After you answer, each wrong choice wears a tag. Named heresy: a church council or synod condemned it. Named error: it has a well-known name. Common error: no famous name. Another tradition: never called a heresy.',
    });
  });

  it('keeps the trapped lines on exactly the three trap spaces', () => {
    expect(Object.keys(QUIZ_UI.trapped).map(Number)).toEqual(Object.keys(DOT_IDX).map(Number).sort((a, b) => a - b));
  });

  it('is strings only, with no exclamation mark, em-dash, en-dash or curly quote', () => {
    const strings = quizUiStrings();
    // 27 labels (18 of Phase 5, then 5 tags, 3 tradition names and the tag legend), noRoom and trappedCorrect, then the
    // sampled bonus lines: 2 notes, 2 shortcut notes, 8 messages, 8 journal lines.
    expect(strings).toHaveLength(27 + 2 + 2 + 2 + 8 + 8);
    strings.forEach((s) => expect(typeof s).toBe('string'));
    expect(strings.filter((s) => /[—–‘’“”!]/.test(s))).toEqual([]);
  });

  it('passes the retired-phrase scan, and no line labels the player (ACC-06)', () => {
    const strings = quizUiStrings();
    expect(offenders(strings)).toEqual([]);
    expect(strings.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(QUIZ_UI.prompt);
    expect(flattenCopy()).toContain(QUIZ_UI.trapped[98]);
  });
});

describe('the answer tag wording (Phase 6.1, D-15, ACC-06 to ACC-08)', () => {
  it('has the five labels exactly, in the order of the tag words', () => {
    expect(QUIZ_UI.tags).toEqual({ answer: 'The answer', heresy: 'Named heresy', error: 'Named error', common: 'Common error', tradition: 'Another tradition' });
    expect(Object.keys(QUIZ_UI.tags)).toEqual(TAGS);
  });

  it('never calls another tradition a heresy or an error, in its label or in the tradition names', () => {
    expect(QUIZ_UI.tags.tradition).not.toMatch(/heresy|error/i);
    expect(QUIZ_UI.traditionName).toEqual({ arminian: 'Arminian', catholic: 'Roman Catholic', lutheran: 'Lutheran' });
    for (const name of Object.values(QUIZ_UI.traditionName)) expect(name).not.toMatch(/heresy|error/i);
    expect(Object.keys(QUIZ_UI.traditionName).sort()).toEqual(Object.keys(QUESTION_UI.tradition).sort());
  });

  it('names every label and the tradition rule in the legend, and says a tradition is never called a heresy', () => {
    const legend = QUIZ_UI.tagLegend;
    for (const label of [QUIZ_UI.tags.heresy, QUIZ_UI.tags.error, QUIZ_UI.tags.common, QUIZ_UI.tags.tradition]) expect(legend, label).toContain(label);
    expect(legend).toContain('a church council or synod condemned it');
    expect(legend).toContain('never called a heresy');
  });

  it('holds the legend and every tag string to the reading level, the typography rules and the status-word rule', () => {
    const strings = [...Object.values(QUIZ_UI.tags), ...Object.values(QUIZ_UI.traditionName), QUIZ_UI.tagLegend];
    expect(gradeRounded(QUIZ_UI.tagLegend)).toBeLessThanOrEqual(READABILITY_MAX);
    expect(strings.filter((s) => /[—–‘’“”!]/.test(s))).toEqual([]);
    expect(strings.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
    expect(offenders(strings)).toEqual([]);
  });

  it('is part of what the copy-wide scan reads', () => {
    const all = flattenCopy();
    expect(all).toContain(QUIZ_UI.tags.heresy);
    expect(all).toContain(QUIZ_UI.traditionName.catholic);
    expect(all).toContain(QUIZ_UI.tagLegend);
  });
});

describe('the bonus wording (QUIZ-04, D-13 to D-16)', () => {
  it('names the move before Continue: 2 spaces, 1 space, and a shortcut then spaces', () => {
    expect(QUIZ_UI.bonusNote(2, 64)).toBe('Continue, and your pilgrim moves ahead 2 spaces, to space 64.');
    expect(QUIZ_UI.bonusNote(1, 132)).toBe('Continue, and your pilgrim moves ahead 1 space, to space 132.');
    expect(QUIZ_UI.shortcutBonus(60, 2, 64)).toBe('Continue, and your pilgrim takes the shortcut to space 60, then moves ahead 2 spaces, to space 64.');
    expect(QUIZ_UI.shortcutBonus(97, 1, 99)).toBe('Continue, and your pilgrim takes the shortcut to space 97, then moves ahead 1 space, to space 99.');
  });

  it('writes the turn message and the journal line with the singular and plural to match', () => {
    expect(QUIZ_UI.bonusMsg('Hopeful', 2)).toBe('Hopeful moves ahead 2 spaces.');
    expect(QUIZ_UI.bonusMsg('Hopeful', 1)).toBe('Hopeful moves ahead 1 space.');
    expect(QUIZ_UI.bonusLog('Hopeful', 2, 64)).toBe('Hopeful: right answer, +2 to #64');
    expect(QUIZ_UI.bonusLog('Hopeful', 1, 132)).toBe('Hopeful: right answer, +1 to #132');
  });

  it('narrates a bonus event as the message and a journal line of type bonus', () => {
    PLAYER_NAMES.forEach((name, player) => {
      expect(narrate({ type: 'bonus', player, from: 62, to: 64, steps: 2 }, PLAYER_NAMES)).toEqual({
        msg: QUIZ_UI.bonusMsg(name, 2),
        log: { text: QUIZ_UI.bonusLog(name, 2, 64), type: 'bonus' },
      });
    });
  });

  it('describes the bonus only as steps on the road, never as merit or a sign of grace', () => {
    const lines = [QUIZ_UI.bonusNote(2, 64), QUIZ_UI.bonusNote(1, 64), QUIZ_UI.noRoom, QUIZ_UI.shortcutBonus(60, 2, 64), QUIZ_UI.trappedCorrect, ...PLAYER_NAMES.flatMap((n) => [QUIZ_UI.bonusMsg(n, 2), QUIZ_UI.bonusLog(n, 2, 64)])];
    expect(lines.filter((s) => /\b(earn|earned|deserve|deserved|bless|blessed|favou?red?|chosen|reward|merit)\b/i.test(s))).toEqual([]);
    expect(lines.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
    expect(offenders(lines)).toEqual([]);
  });
});

describe('the play screen and the card hold none of the quiz labels', () => {
  const app = VIEW_TEXT;
  const card = read('../QuestionCard.jsx');
  // The letters and the state words On and Off are too short to search for.
  const LABELS = quizUiStrings().filter((s) => s.length > 3 && !['On', 'Off'].includes(s));

  it('searches for the whole set of long labels', () => {
    expect(LABELS).toHaveLength(quizUiStrings().length - 5);
  });

  it.each(LABELS)('App.jsx and QuestionCard.jsx hold no copy of %j', (text) => {
    expect(app.includes(text)).toBe(false);
    expect(card.includes(text)).toBe(false);
  });

  it('QuestionCard.jsx and App.jsx read the labels through QUIZ_UI', () => {
    expect(card).toContain('QUIZ_UI.');
    expect(app).toContain('QUIZ_UI.');
    expect(card).toContain("from './content/copy.js'");
  });
});

describe('the Graphics wording and the loading plate (Phase 6.1, D-02)', () => {
  const strings = () => {
    const out = [];
    collect(GRAPHICS, out);
    out.push(BOARD_LOADING);
    return out;
  };

  it('holds the UI-SPEC wording', () => {
    const { nowShowing, ...plain } = GRAPHICS;
    expect(plain).toEqual({
      label: 'Graphics',
      options: { auto: 'Auto', high: 'High', low: 'Low', classic: 'Classic' },
      helper: 'Auto picks what suits this device. Classic is the flat map.',
    });
    expect(Object.keys(GRAPHICS.options)).toEqual(['auto', 'high', 'low', 'classic']);
    expect(nowShowing('High')).toBe('Now showing: High');
    expect(nowShowing(GRAPHICS.options.classic)).toBe('Now showing: Classic');
    expect(BOARD_LOADING).toBe('Laying the road...');
  });

  it('writes the three dots of the plate as plain periods, never the ellipsis glyph', () => {
    expect(BOARD_LOADING.endsWith('...')).toBe(true);
    expect(BOARD_LOADING).not.toContain('…');
  });

  it('has no em-dash, en-dash, curly quote or exclamation mark, no retired phrase and no status word', () => {
    const all = strings();
    expect(all.filter((s) => /[—–‘’“”…!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('holds the helper and the status line to the reading level', () => {
    expect(gradeRounded(GRAPHICS.helper)).toBeLessThanOrEqual(READABILITY_MAX);
    expect(gradeRounded(GRAPHICS.nowShowing('Classic'))).toBeLessThanOrEqual(READABILITY_MAX);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(GRAPHICS.helper);
    expect(flattenCopy()).toContain(BOARD_LOADING);
    expect(flattenCopy()).toContain('Now showing: Low');
  });
});

describe('the Bible translation wording (Phase 7, D-05)', () => {
  const NAMES = ['Berean Standard Bible', 'King James Version', 'NET Bible'];
  const strings = () => [BIBLE.label, ...NAMES.map((n) => BIBLE.helper(n))];

  it('holds the UI-SPEC wording', () => {
    expect(BIBLE.label).toBe('Bible translation');
    expect(BIBLE.helper('Berean Standard Bible')).toBe('Verses show in the Berean Standard Bible. Change it any time.');
    expect(BIBLE.helper('King James Version')).toBe('Verses show in the King James Version. Change it any time.');
    expect(BIBLE.helper('NET Bible')).toBe('Verses show in the NET Bible. Change it any time.');
    expect(Object.keys(BIBLE)).toEqual(['label', 'helper', 'readInContext', 'readInContextName', 'credits']);
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
    const all = strings();
    expect(all.filter((s) => /[\u2014\u2013\u2018\u2019\u201c\u201d\u2026!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('holds the helper to the reading level', () => {
    NAMES.forEach((n) => expect(gradeRounded(BIBLE.helper(n))).toBeLessThanOrEqual(READABILITY_MAX));
  });

  describe('the read-in-context link wording (D-08, UI-SPEC)', () => {
    const SAMPLES = [BIBLE.readInContextName('Romans 9:22', 'biblehub.com'), BIBLE.readInContextName('Psalm 23:4', 'ebible.org'), BIBLE.readInContextName('1 Timothy 2:4', 'netbible.org')];

    it('holds the UI-SPEC strings, and the name holds the visible words', () => {
      expect(BIBLE.readInContext).toBe('Read in context');
      expect(BIBLE.readInContextName('Romans 9:22', 'biblehub.com')).toBe('Read in context: Romans 9:22, on biblehub.com');
      expect(BIBLE.readInContextName('1 Timothy 2:4', 'netbible.org')).toBe('Read in context: 1 Timothy 2:4, on netbible.org');
      SAMPLES.forEach((n) => expect(n.startsWith(BIBLE.readInContext)).toBe(true));
    });

    it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
      const all = [BIBLE.readInContext, ...SAMPLES];
      expect(all.filter((s) => /[\u2014\u2013\u2018\u2019\u201c\u201d\u2026!]/.test(s))).toEqual([]);
      expect(offenders(all)).toEqual([]);
      expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
    });

    it('is part of what the copy-wide scan reads', () => {
      expect(flattenCopy()).toContain(BIBLE.readInContext);
      expect(flattenCopy()).toContain(SAMPLES[0]);
    });
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(BIBLE.label);
    expect(flattenCopy()).toContain(BIBLE.helper('King James Version'));
  });
});

describe('the Bible credits wording (Phase 7, BIB-03, D-07, D-21, D-23)', () => {
  const C = BIBLE.credits;
  const strings = () => [C.button, C.title, C.intro, ...Object.values(C.headings), C.esvSentence, C.esvLink, C.close];

  it('holds the UI-SPEC strings exactly', () => {
    expect(C).toEqual({
      button: 'Bible credits',
      title: 'Bible credits',
      intro: 'Notices for the three translations. This page works with no internet.',
      headings: { bsb: 'Berean Standard Bible (BSB)', kjv: 'King James Version (KJV)', net: 'NET Bible (NET)' },
      esvSentence: 'This game does not include the ESV.',
      esvLink: 'Read the ESV on esv.org',
      close: 'Close credits',
    });
  });

  it('has one heading per translation, in picker order, and none for the ESV', () => {
    expect(Object.keys(C.headings)).toEqual(['bsb', 'kjv', 'net']);
    expect(JSON.stringify(C.headings)).not.toMatch(/ESV/);
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
    const all = strings();
    expect(all.filter((s) => /[\u2014\u2013\u2018\u2019\u201c\u201d\u2026!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('makes the ESV line a plain statement and a link-out, with no ESV copyright claim (D-21)', () => {
    expect(C.esvSentence).toMatch(/does not include the ESV/);
    expect(strings().filter((s) => /Crossway|English Standard Version|Scripture quotations|\u00AE|\u00A9/.test(s))).toEqual([]);
    expect(C.esvLink.startsWith('Read the ESV')).toBe(true);
  });

  it('holds the intro to the reading level', () => {
    expect(gradeRounded(C.intro)).toBeLessThanOrEqual(READABILITY_MAX);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(C.intro);
    expect(flattenCopy()).toContain(C.esvSentence);
    expect(flattenCopy()).toContain(C.close);
  });
});

describe('the pilgrim name field wording (quick 261213-ht7)', () => {
  const strings = () => [SETUP.names, ...SETUP.nameLabels, SETUP.namesHelper];

  it('has a label for each of the four pilgrims', () => {
    expect(SETUP.nameLabels).toEqual(['Pilgrim 1', 'Pilgrim 2', 'Pilgrim 3', 'Pilgrim 4']);
    expect(SETUP.names).toBe('Names:');
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
    const all = strings();
    expect(all.filter((s) => /[—–‘’“”…!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('holds the helper to the reading level', () => {
    expect(gradeRounded(SETUP.namesHelper)).toBeLessThanOrEqual(READABILITY_MAX);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(SETUP.namesHelper);
    expect(flattenCopy()).toContain(SETUP.nameLabels[3]);
  });
});

describe('the one-time offline note wording (Phase 7, D-14, D-16)', () => {
  const strings = () => [OFFLINE.note];

  it('holds the D-16 wording exactly', () => {
    expect(OFFLINE.note).toBe('Ready to play offline. The road no longer depends on the Wi-Fi.');
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
    const all = strings();
    expect(all.filter((s) => /[—–‘’“”…!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('labels no player and implies no fatalism (ACC-05, ACC-06)', () => {
    expect(OFFLINE.note).not.toMatch(/\b(elect|elected|reprobate|reprobates|passed over|fated|doomed|destined|predestined)\b/i);
  });

  it('is plain: the fact comes first, then one joke, in sentence case', () => {
    const sentences = OFFLINE.note.split(/(?<=\.)\s+/);
    expect(sentences).toHaveLength(2);
    expect(sentences[0]).toBe('Ready to play offline.');
    expect(sentences.every((s) => /^[A-Z]/.test(s))).toBe(true);
  });

  it('holds the note to the reading level', () => {
    expect(gradeRounded(OFFLINE.note)).toBeLessThanOrEqual(READABILITY_MAX);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(OFFLINE.note);
  });
});

describe('the offline link label wording (Phase 7, D-15, PWA-05)', () => {
  it('holds the exact label: lower case, in parentheses, no trailing period', () => {
    expect(OFFLINE.needsInternet).toBe('(needs internet)');
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word', () => {
    const all = [OFFLINE.needsInternet];
    expect(all.filter((s) => /[—–‘’“”…!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(all.filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(OFFLINE.needsInternet);
  });
});

describe('the "Where translations differ" wording (Phase 7, BIB-06, D-10, D-11, BIB-04)', () => {
  const strings = () => [DIFFERENCES.heading, ...DIFFERENCES.notes.flatMap((n) => [DIFFERENCES.line(n), n.why])];

  it('holds the UI-SPEC wording, with the designation after each NET group', () => {
    expect(DIFFERENCES.heading).toBe('Where translations differ');
    expect(Object.keys(DIFFERENCES)).toEqual(['heading', 'notes', 'parts', 'line']);
    expect(DIFFERENCES.notes.map((n) => [DIFFERENCES.line(n), n.why])).toEqual([
      ['Acts 13:48: "appointed" in BSB and NET (NET); "ordained" in KJV.', 'The old word sounds like a decree and the newer word like a schedule, so it pays to hear both.'],
      ['Romans 9:22: "prepared for destruction" in BSB and NET (NET); "fitted to destruction" in KJV.', 'None of these wordings says who does the preparing, so read the verses around it before you decide.'],
      ['1 Timothy 2:4: "everyone" in BSB; "all men" in KJV; "all people" in NET (NET).', 'Each word can mean every person or people of every kind, and that is what this card asks.'],
    ]);
  });

  it('parts() writes the line as strings and { net: true } markers, and line() writes each marker "(NET)"', () => {
    expect(DIFFERENCES.parts(DIFFERENCES.notes[0])).toEqual(['Acts 13:48: "appointed" in BSB and NET ', { net: true }, '; "ordained" in KJV.']);
    expect(DIFFERENCES.parts(DIFFERENCES.notes[2])).toEqual(['1 Timothy 2:4: "everyone" in BSB; "all men" in KJV; "all people" in NET ', { net: true }, '.']);
  });

  it('has no em-dash, en-dash, curly quote, ellipsis or exclamation mark, no retired phrase and no status word on a why line', () => {
    const all = strings();
    expect(all.filter((s) => /[\u2014\u2013\u2018\u2019\u201c\u201d\u2026!]/.test(s))).toEqual([]);
    expect(offenders(all)).toEqual([]);
    expect(DIFFERENCES.notes.map((n) => n.why).filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('holds each why sentence to the reading level', () => {
    DIFFERENCES.notes.forEach((n) => expect(gradeRounded(n.why), n.ref).toBeLessThanOrEqual(READABILITY_MAX));
  });

  it('is part of what the copy-wide scan reads', () => {
    expect(flattenCopy()).toContain(DIFFERENCES.heading);
    expect(flattenCopy()).toContain(DIFFERENCES.notes[1].why);
    expect(flattenCopy()).toContain(DIFFERENCES.line(DIFFERENCES.notes[0]));
  });
});

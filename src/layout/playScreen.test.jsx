import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { reducer, initialState } from '../game/engine.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { PLAY, END, PLAYER_NAMES, SETTINGS, QUIZ_UI, GRAPHICS, BIBLE, BOARD_LOADING, OFFLINE } from '../content/copy.js';
import { TRANSLATIONS, TRANSLATION_IDS } from '../content/translations.js';
import { encodeSeed } from '../game/seedCode.js';
import { ACCENT, CARD, CHX, EDGE_GOLD, FONT_DISPLAY, FONT_SIZES, GOLD_BRIGHT, MESSAGE, PROGRESS_FILL, PROGRESS_TRACK, SURFACE, SURFACE_HIGH, SURFACE_LOW, TEXT, TEXT_COLORS, journalStyle } from '../ui/tokens.js';
import { viewModel } from './viewModel.js';
import { playScreen } from './playScreen.jsx';

// Render pins on the wide play and end screens (LAY-02, LAY-05, D-08, D-10, D-12). Each state is built by the real
// reducer from a fixed seed and rendered with renderToString in wide full density, as App would render it.

const POOL_SIZES = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
const begin = (numP, seed) => reducer(initialState(), { type: 'START', numP, seed, quiz: false, pool: POOL_SIZES });
const tap = (s) => reducer(s, { type: s.ts === 'draw' ? 'DRAW' : s.ts === 'question' ? 'CONTINUE' : 'NEXT' });
const added = (s, before) => s.events.slice(before.events.length);

// The first state, over seeds from 1, for which wanted(state, before) holds. Games are played with the taps a player makes.
function find(numP, wanted, { seeds = 400, maxTaps = 2000 } = {}) {
  for (let seed = 1; seed <= seeds; seed++) {
    let s = begin(numP, seed);
    for (let n = 0; n < maxTaps && s.phase === 'play'; n++) {
      const before = s;
      s = tap(s);
      if (wanted(s, before)) return s;
    }
  }
  throw new Error('no seed gives the wanted state');
}

const NOOP = () => {};
let rendered = 0;
// The play or end screen for reducer state g, with the actions App passes (onDraw only while a draw is due).
function render(g, layout = 'wide-full', more = {}) {
  rendered += 1;
  const game = viewModel(g);
  const element = playScreen({
    game,
    ui: { layout, large: false, snapKey: `0:${g.cur}`, ...more },
    actions: { onDraw: g.ts === 'draw' ? NOOP : undefined, onNext: NOOP, onContinue: NOOP, onAnswer: NOOP, onPlayAgain: NOOP, onOpenSheet: NOOP, onCloseSheet: NOOP, onToggleQuiz: NOOP, onToggleLarge: NOOP, onSetTranslation: NOOP },
    refs: { journal: { current: null } },
  });
  return { game, html: renderToString(element) };
}

// The HTML with React's text markers removed and entities decoded, tags kept.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const count = (hay, needle) => hay.split(needle).length - 1;
// HTML with every svg element taken out: the board draws its own labels on the board's scale, not the type scale.
const withoutSvg = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, '');
// Every inline style of the HTML outside the board, each with the text that directly follows its element's open tag.
const styles = (html) => [...withoutSvg(html).replace(/<!--[\s\S]*?-->/g, '').matchAll(/style="([^"]*)"[^>]*>([^<]*)/g)].map((m) => ({ style: m[1], text: m[2] }));
const prop = (style, name) => {
  const m = style.match(new RegExp(`(?:^|;)${name}:([^;]+)`));
  return m ? m[1] : null;
};
const TRAP_DOT = '\u25CF';

// The four-size rule and the text-color rule on one rendered screen. The trap dot is the one glyph colored with a board
// color (the trace contract reads it by that color); every other text color is a TEXT_COLORS entry.
function expectTypeRules(html) {
  const all = styles(html);
  const sizes = all.map((s) => prop(s.style, 'font-size')).filter((v) => v !== null);
  expect(sizes.length).toBeGreaterThan(5);
  expect([...new Set(sizes)].filter((v) => !FONT_SIZES.includes(v))).toEqual([]);
  const colors = all.filter((s) => prop(s.style, 'color') !== null);
  expect(colors.length).toBeGreaterThan(5);
  const off = colors.filter((s) => !TEXT_COLORS.includes(prop(s.style, 'color')) && !(s.text === TRAP_DOT && Object.values(CHX).includes(prop(s.style, 'color'))));
  expect(off.map((s) => `${prop(s.style, 'color')} on ${JSON.stringify(s.text)}`)).toEqual([]);
}

// The standings rows, in document order, as the HTML of each li.
const rows = (html) => [...decoded(html).matchAll(/<li[\s\S]*?<\/li>/g)].map((m) => m[0]);

const fresh2 = begin(2, 1);
const afterDraw = find(2, (s, b) => b.cur === 0 && b.ts === 'draw' && s.ts === 'next' && added(s, b).some((e) => e.type === 'move'));
const fresh3 = begin(3, 2);
const four = find(4, (s, b) => b.ts !== 'draw' && s.ts === 'draw' && s.cur === 2 && s.events.length > 20);
const trapped = (() => {
  const s = find(2, (st, b) => added(st, b).some((e) => e.type === 'trap' && e.color === 'orange'));
  return tap(s);
})();
const stuck = find(2, (s, b) => added(s, b).some((e) => e.type === 'stillTrapped'));
const ended = find(2, (s) => s.phase === 'end');

describe('the wide play screen', () => {
  it('reads standings, turn message, deck, then the journal title in the HTML', () => {
    for (const g of [fresh2, fresh3, four]) {
      const html = decoded(render(g).html);
      const at = [html.indexOf(`aria-label="${PLAY.pilgrims}"`), html.indexOf(`color:${MESSAGE}`), html.indexOf('id="draw-card"'), html.indexOf(`>${PLAY.logTitle}<`)];
      at.forEach((i) => expect(i).toBeGreaterThan(-1));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(count(html, `color:${MESSAGE}`)).toBe(1);
    }
  });

  it('uses only the four type sizes and only text colors from TEXT_COLORS outside the board', () => {
    for (const g of [fresh2, afterDraw, fresh3, four, trapped, stuck, ended]) expectTypeRules(render(g).html);
  });

  it('has one standings row per pilgrim in id order, and the active row alone has aria-current', () => {
    for (const g of [fresh2, afterDraw, fresh3, four]) {
      const { html, game } = render(g);
      expect(count(html, `<ul aria-label="${PLAY.pilgrims}"`)).toBe(1);
      const r = rows(html);
      expect(r).toHaveLength(game.players.length);
      r.forEach((row, i) => {
        expect(row).toContain(`>${PLAYER_NAMES[i]}<`);
        expect(row).toContain(`>#${g.players[i].position}<`);
        expect(row.includes('aria-current="true"')).toBe(i === g.cur);
      });
    }
  });

  it('shows the Pass-to label with the next pilgrim after a plain landing, and no deck', () => {
    const { html, game } = render(afterDraw);
    const text = decoded(html);
    expect(text).toContain(`>${PLAY.passTo(game.next.name)}</button>`);
    expect(game.next.id).toBe((afterDraw.cur + 1) % 2);
    expect(text).not.toContain('id="draw-card"');
  });
});

describe('the trapped line in the standings', () => {
  it('a trapped pilgrim\'s row holds the trapped line and the trap dot in its escape color', () => {
    const { html } = render(trapped);
    const row = rows(html)[trapped.events.findLast((e) => e.type === 'trap').player];
    expect(row).toContain(`>${PLAY.trapped('orange')}<`);
    expect(row).toContain(`color:${CHX.orange}">${TRAP_DOT}<`);
  });

  it('with no pilgrim trapped no row holds a trapped line', () => {
    for (const g of [fresh2, afterDraw, fresh3]) {
      expect(Object.keys(g.stuck)).toEqual([]);
      expect(decoded(render(g).html)).not.toContain(PLAY.trapped(''));
    }
  });
});

describe('the recap line (D-12)', () => {
  it('is absent before the first draw', () => {
    expect(decoded(render(fresh2).html)).not.toContain(PLAY.lastTurn);
  });

  it('appears once after one draw, with the newest line that is not a system line', () => {
    const { html, game } = render(afterDraw);
    const text = decoded(html);
    expect(count(text, PLAY.lastTurn)).toBe(1);
    expect(game.recap).not.toBeNull();
    const after = text.slice(text.indexOf(PLAY.lastTurn));
    expect(after).toContain(`>${game.recap.text}<`);
  });
});

describe('the end screen', () => {
  it('shows the end block with the title, the winner, Play Again and the deck code, and no deck or recap', () => {
    const { html, game } = render(ended);
    const text = decoded(html);
    expect(text).toContain('data-screen="end"');
    expect(text).toContain(`>${END.title}<`);
    expect(text).toContain(`>${END.winner(PLAYER_NAMES[ended.winner])}<`);
    expect(game.winner.id).toBe(ended.winner);
    expect(text).toContain(`>${END.playAgain}</button>`);
    expect(text).toContain(`>${END.deck(encodeSeed(ended.seed))}<`);
    expect(text).not.toContain('id="draw-card"');
    expect(text).not.toContain(PLAY.lastTurn);
  });

  it('keeps the standings and the journal', () => {
    const text = decoded(render(ended).html);
    expect(text).toContain(`aria-label="${PLAY.pilgrims}"`);
    expect(rows(text)).toHaveLength(2);
    expect(text).toContain(`>${PLAY.logTitle}<`);
    expect(text.indexOf(`>${END.title}<`)).toBeLessThan(text.indexOf(`>${PLAY.logTitle}<`));
  });
});

// ─── The phone arrangement (LAY-01, D-01): chip strip, board viewport, bottom bar ───

const withQuestion = find(2, (s) => s.ts === 'question');
// The question card's dialog keeps the inherited text color of its reset (color:inherit), which is not a text color of
// its own; every element inside the card is held to the same type and color rules as the rest of the screen.
const withoutDialogReset = (html) => html.replace(/(<dialog[^>]*style="[^"]*?);?color:inherit/g, '$1');
// The chip list items, in document order.
const chipItems = (html) => [...decoded(html).matchAll(/<li aria-label="([^"]*)"[\s\S]*?<\/li>/g)].map((m) => ({ label: m[1], html: m[0] }));

describe('the phone play screen', () => {
  it('reads chip strip, board viewport, turn message, then the action row in the HTML', () => {
    for (const g of [fresh2, afterDraw, fresh3, four, withQuestion]) {
      const html = decoded(render(g, 'phone').html);
      expect(html).toContain('data-layout="phone"');
      const at = [html.indexOf('data-strip'), html.indexOf(`aria-label="${PLAY.pilgrims}"`), html.indexOf('data-camera-target'), html.indexOf(`color:${MESSAGE}`), html.indexOf('data-action-row')];
      at.forEach((i) => expect(i).toBeGreaterThan(-1));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(count(html, `color:${MESSAGE}`)).toBe(1);
      expect(html.indexOf('data-bar')).toBeGreaterThan(html.indexOf('data-camera-target'));
    }
  });

  it('shows the deck alone while a draw is due', () => {
    for (const g of [fresh2, four]) {
      const text = decoded(render(g, 'phone').html);
      expect(g.ts).toBe('draw');
      expect(count(text, 'id="draw-card"')).toBe(1);
      expect(text).not.toContain(PLAY.passTo(''));
    }
  });

  it('after a plain landing shows the drawn card and the Pass-to label with the next pilgrim', () => {
    const { html, game } = render(afterDraw, 'phone');
    const text = decoded(html);
    expect(afterDraw.ts).toBe('next');
    expect(text).not.toContain('id="draw-card"');
    expect(count(text, `>${PLAY.passTo(game.next.name)}</button>`)).toBe(1);
    const row = text.slice(text.indexOf('data-action-row'));
    expect(row.indexOf(`>${PLAY.passTo(game.next.name)}</button>`)).toBeGreaterThan(-1);
  });

  it('while a question card is open shows the drawn card alone, with no Pass-to label', () => {
    const text = decoded(render(withQuestion, 'phone').html);
    expect(withQuestion.ts).toBe('question');
    expect(text).not.toContain('id="draw-card"');
    expect(text).not.toContain(PLAY.passTo(''));
    expect(text).toContain('data-question-space');
  });

  it('gives each chip the accessible name from PLAY.chipName, and only the active chip aria-current', () => {
    for (const g of [fresh2, afterDraw, fresh3, four, trapped]) {
      const { html, game } = render(g, 'phone');
      const items = chipItems(html);
      expect(items).toHaveLength(game.players.length);
      items.forEach((c, i) => {
        const p = game.players[i];
        expect(c.label).toBe(PLAY.chipName(p.name, p.position, p.trap));
        expect(c.html).toContain(`>#${p.position}<`);
        expect(c.html.includes('aria-current="true"')).toBe(i === g.cur);
        expect(c.html).not.toContain(`>${p.name}<`);
      });
    }
    const trappedChip = chipItems(render(trapped, 'phone').html)[trapped.events.findLast((e) => e.type === 'trap').player];
    expect(trappedChip.label).toContain('trapped, needs orange');
    expect(trappedChip.html).toContain(`color:${CHX.orange};padding-right:calc(4 * var(--u))">${TRAP_DOT}<`);
  });

  it('uses only the four type sizes and only text colors from TEXT_COLORS outside the board, the open card included', () => {
    for (const g of [fresh2, afterDraw, fresh3, four, trapped, stuck, withQuestion]) expectTypeRules(withoutDialogReset(render(g, 'phone').html));
    expect(withoutDialogReset(render(withQuestion, 'phone').html)).toContain('data-shell="sheet"');
  });

  it('keeps the visually hidden heading and builds no standings names or journal outside a sheet', () => {
    const text = decoded(render(four, 'phone').html);
    expect(text).toContain(`>${PLAY.header}</h1>`);
    PLAYER_NAMES.slice(0, 4).forEach((n) => expect(text).not.toContain(`>${n}<`));
    expect(text).not.toContain('data-journal');
  });
});

describe('the phone end screen', () => {
  it('puts the end block in the bar under the Journal row, with no deck, and lets the bar scroll inside at 60dvh', () => {
    const { html, game } = render(ended, 'phone');
    const text = decoded(html);
    expect(text).toContain('data-screen="end"');
    expect(text).toContain(`>${END.title}<`);
    expect(text).toContain(`>${END.winner(game.winner.name)}<`);
    expect(text).toContain(`>${END.playAgain}</button>`);
    expect(text).not.toContain('id="draw-card"');
    expect(text).not.toContain('data-action-row');
    const bar = text.slice(text.indexOf('data-bar'));
    expect(bar.indexOf('id="journal-row"')).toBeGreaterThan(-1);
    expect(bar.indexOf('id="journal-row"')).toBeLessThan(bar.indexOf(`>${END.title}<`));
    expect(text).toMatch(/data-bar=""[^>]*max-height:60dvh;overflow-y:auto/);
    expect(count(text, `color:${MESSAGE}`)).toBe(1);
    expectTypeRules(html);
  });

  it('keeps the bar at its own height during play', () => {
    expect(decoded(render(afterDraw, 'phone').html)).not.toMatch(/data-bar=""[^>]*max-height/);
  });
});

describe('the Journal row', () => {
  it('shows the word Journal and the newest journal line in its journal color, in every layout but wide full density', () => {
    for (const layout of ['phone', 'wide-compact']) {
      const { html, game } = render(afterDraw, layout);
      const text = decoded(html);
      const row = text.slice(text.indexOf('id="journal-row"'), text.indexOf('</button>', text.indexOf('id="journal-row"')));
      const latest = game.log[game.log.length - 1];
      expect(row).toContain(`>${PLAY.journal}<`);
      expect(row).toContain(`>${latest.text}<`);
      expect(row).toContain(`color:${journalStyle(latest).color}`);
    }
    expect(decoded(render(afterDraw).html)).not.toContain('journal-row');
  });

  it('renders no sheet until the sheet is open', () => {
    expect(decoded(render(afterDraw, 'phone').html)).not.toContain('data-sheet');
  });
});

describe('compact density', () => {
  it('holds chips, the message, the action row and then the Journal row in the panel, with no recap and no standings names', () => {
    for (const g of [fresh2, afterDraw, four]) {
      const { html, game } = render(g, 'wide-compact');
      const text = decoded(html);
      expect(text).toContain('data-layout="wide"');
      expect(text).toContain('data-density="compact"');
      const panel = text.slice(text.indexOf('<aside'));
      // The deck and the turn button come before the Journal row, so they stay above the fold (06-17 overflow group).
      const at = [panel.indexOf(`aria-label="${PLAY.pilgrims}"`), panel.indexOf(`color:${MESSAGE}`), panel.indexOf('data-action-row'), panel.indexOf('id="journal-row"')];
      at.forEach((i) => expect(i).toBeGreaterThan(-1));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(chipItems(html)).toHaveLength(game.players.length);
      expect(text).not.toContain(PLAY.lastTurn);
      expect(text).not.toContain('data-journal=""');
      game.players.forEach((p) => expect(text).not.toContain(`>${p.name}<`));
      expectTypeRules(html);
    }
  });

  it('shows the end block in the panel on the end screen', () => {
    const text = decoded(render(ended, 'wide-compact').html);
    expect(text).toContain(`>${END.playAgain}</button>`);
    expect(text).toContain('id="journal-row"');
    expect(text).not.toContain('id="draw-card"');
  });
});

// ─── The Settings button and sheet (LAY-03, D-15, D-16) ───

const LAYOUTS = ['phone', 'wide-full', 'wide-compact'];
// The Settings button's whole element, from its open tag to its close tag.
const settingsButton = (html) => {
  const text = decoded(html);
  const at = text.indexOf('id="settings-button"');
  if (at < 0) return null;
  const open = text.lastIndexOf('<button', at);
  return text.slice(open, text.indexOf('</button>', at) + '</button>'.length);
};

describe('the Settings button', () => {
  it('floats over the board in every layout, on the play and the end screen, named Settings and holding only its icon', () => {
    for (const layout of LAYOUTS) {
      for (const g of [fresh2, afterDraw, withQuestion, ended]) {
        const button = settingsButton(render(g, layout).html);
        expect(button, `${layout} ${g.phase}`).not.toBeNull();
        expect(button).toContain(`aria-label="${SETTINGS.title}"`);
        expect(button).toContain('<svg aria-hidden="true"');
        expect(button.replace(/<[^>]*>/g, '')).toBe('');
      }
    }
  });

  it('sits in the board holder after the board viewport, 8u from the top and right edges', () => {
    for (const layout of LAYOUTS) {
      const text = decoded(render(fresh2, layout).html);
      const board = text.indexOf('data-camera-target');
      const button = text.indexOf('id="settings-button"');
      expect(board).toBeGreaterThan(-1);
      expect(button).toBeGreaterThan(board);
      expect(text).toMatch(/position:absolute;top:calc\(8 \* var\(--u\)\);right:calc\(8 \* var\(--u\)\)[^>]*><button id="settings-button"/);
    }
  });

  it('renders no Settings sheet until it is open', () => {
    for (const layout of LAYOUTS) expect(decoded(render(afterDraw, layout).html)).not.toContain('data-sheet="settings"');
  });
});

describe('the Settings sheet', () => {
  it('holds the title, the big-type switch with its helper and state, and the close label, in every layout', () => {
    for (const layout of LAYOUTS) {
      for (const large of [false, true]) {
        const text = decoded(render(afterDraw, layout, { sheet: 'settings', large }).html);
        expect(text).toContain('data-sheet="settings"');
        expect(text).toContain(`data-variant="${layout === 'phone' ? 'bottom' : 'center'}"`);
        expect(text).toContain(`>${SETTINGS.title}</h2>`);
        expect(text).toMatch(new RegExp(`role="switch" aria-checked="${large}" aria-describedby="settings-large-help"`));
        expect(text).toContain(`>${SETTINGS.large}<`);
        expect(text).toContain(`>${large ? SETTINGS.on : SETTINGS.off}<`);
        expect(text).toContain(`id="settings-large-help"`);
        expect(text).toContain(`>${SETTINGS.largeHelper}</p>`);
        expect(text).toContain(`>${PLAY.closeSheet}</button>`);
      }
    }
  });

  // D-14: the Quiz switch is the sheet's first row, above Large text and Sound, with the Phase 5 helper linked by id.
  it('puts the Quiz mode switch first, then Large text, then Sound, with the quiz helper linked by aria-describedby (D-14)', () => {
    for (const layout of LAYOUTS) {
      for (const quiz of [true, false]) {
        const text = decoded(render(afterDraw, layout, { sheet: 'settings', large: false, quiz, sound: 'on' }).html);
        const sheet = text.slice(text.indexOf('data-sheet="settings"'));
        const switches = [...sheet.matchAll(/<button[^>]*role="switch"[^>]*>/g)];
        // the two rows above, the Sound row, and the Sound button every dialog carries
        expect(switches.length).toBeGreaterThanOrEqual(3);
        expect(switches[0][0]).toContain(`aria-checked="${quiz}"`);
        expect(switches[0][0]).toContain('aria-describedby="settings-quiz-help"');
        expect(switches[1][0]).toContain('aria-describedby="settings-large-help"');
        const at = (needle) => sheet.indexOf(needle);
        expect(at(`>${QUIZ_UI.switchLabel}<`)).toBeGreaterThan(-1);
        expect(at(`>${QUIZ_UI.switchLabel}<`)).toBeLessThan(at(`>${SETTINGS.large}<`));
        expect(at(`>${SETTINGS.large}<`)).toBeLessThan(at(`>${SETTINGS.sound}<`));
        expect(sheet).toContain(`>${quiz ? QUIZ_UI.on : QUIZ_UI.off}<`);
        expect(count(sheet, 'id="settings-quiz-help"')).toBe(1);
        expect(sheet).toContain(`>${QUIZ_UI.helper}</p>`);
        expect(at('id="settings-quiz-help"')).toBeLessThan(at('id="settings-large-help"'));
      }
    }
  });

  // D-02, plan 06.1-09: the Graphics choice is the fourth row, after Sound, and the sheet names the tier the session draws.
  it('puts the Graphics choice after Sound: four aria-pressed buttons with the stored one alone pressed, a linked helper and a status line', () => {
    for (const layout of LAYOUTS) {
      for (const [graphics, tier] of [['auto', 'low'], ['high', 'high'], ['low', 'low'], ['classic', 'classic']]) {
        const text = decoded(render(afterDraw, layout, { sheet: 'settings', large: false, quiz: true, sound: 'on', graphics, tier }).html);
        const sheet = text.slice(text.indexOf('data-sheet="settings"'));
        const at = (needle) => sheet.indexOf(needle);
        expect(at(`>${QUIZ_UI.switchLabel}<`)).toBeLessThan(at(`>${SETTINGS.large}<`));
        expect(at(`>${SETTINGS.large}<`)).toBeLessThan(at(`>${SETTINGS.sound}<`));
        expect(at(`>${SETTINGS.sound}<`)).toBeLessThan(at(`>${GRAPHICS.label}<`));
        const group = sheet.match(/<div role="group"[^>]*>[\s\S]*?<\/div>/)[0];
        expect(group).toContain('aria-labelledby="settings-graphics-label"');
        expect(group).toContain('aria-describedby="settings-graphics-help"');
        const buttons = [...group.matchAll(/<button[^>]*>([^<]*)<\/button>/g)];
        expect(buttons.map((m) => m[1])).toEqual(Object.values(GRAPHICS.options));
        expect(buttons.map((m) => m[0].includes('aria-pressed="true"'))).toEqual(Object.keys(GRAPHICS.options).map((k) => k === graphics));
        expect(buttons.every((m) => /aria-pressed="(true|false)"/.test(m[0]))).toBe(true);
        expect(sheet).toContain('id="settings-graphics-label"');
        expect(count(sheet, 'id="settings-graphics-help"')).toBe(1);
        expect(sheet).toContain(`>${GRAPHICS.helper}</p>`);
        expect(sheet).toContain(`aria-live="off"`);
        expect(sheet).toContain(`>${GRAPHICS.nowShowing(GRAPHICS.options[tier])}</p>`);
      }
    }
  });

  // Plan 07-09 (BIB-01, D-05, UI-SPEC default 2): the translation choice follows Graphics; no existing row moves.
  it('puts the translation group after Graphics: Quiz mode, Large text, Sound, Graphics, then Bible translation, with settings-prefixed ids', () => {
    for (const layout of LAYOUTS) {
      for (const translation of TRANSLATION_IDS) {
        const text = decoded(render(afterDraw, layout, { sheet: 'settings', large: false, quiz: true, sound: 'on', graphics: 'auto', tier: 'high', translation }).html);
        const sheet = text.slice(text.indexOf('data-sheet="settings"'));
        const at = (needle) => sheet.indexOf(needle);
        expect(at(`>${QUIZ_UI.switchLabel}<`)).toBeLessThan(at(`>${SETTINGS.large}<`));
        expect(at(`>${SETTINGS.large}<`)).toBeLessThan(at(`>${SETTINGS.sound}<`));
        expect(at(`>${SETTINGS.sound}<`)).toBeLessThan(at(`>${GRAPHICS.label}<`));
        expect(at(`>${GRAPHICS.label}<`)).toBeLessThan(at(`>${BIBLE.label}<`));
        expect(at('id="settings-graphics-help"')).toBeLessThan(at('id="settings-translation-label"'));
        expect(count(sheet, 'data-translation-group=""')).toBe(1);
        expect(count(sheet, 'id="settings-translation-label"')).toBe(1);
        expect(count(sheet, 'id="settings-translation-help"')).toBe(1);
        const group = sheet.match(/<div role="group"[^>]*data-translation-group=""[^>]*>[\s\S]*?<\/div>/)[0];
        expect(group).toContain('aria-labelledby="settings-translation-label"');
        expect(group).toContain('aria-describedby="settings-translation-help"');
        const buttons = [...group.matchAll(/<button[^>]*data-translation-option="([a-z]+)"[^>]*>/g)];
        expect(buttons.map((m) => m[1])).toEqual(TRANSLATION_IDS);
        expect(buttons.map((m) => m[0].includes('aria-pressed="true"'))).toEqual(TRANSLATION_IDS.map((id) => id === translation));
        expect(sheet).toContain(`>${BIBLE.helper(TRANSLATIONS[translation].name)}</p>`);
      }
    }
  });

  it('gives the translation group its own wrapper with a 16u top margin, and leaves the Graphics 12u margin alone', () => {
    for (const layout of LAYOUTS) {
      const text = decoded(render(afterDraw, layout, { sheet: 'settings', sound: 'on', graphics: 'auto', tier: 'high' }).html);
      const sheet = text.slice(text.indexOf('data-sheet="settings"'));
      const wrapperOf = (labelId) => {
        const label = sheet.indexOf(`id="${labelId}"`);
        const open = sheet.lastIndexOf('<div style="', label);
        return sheet.slice(open, sheet.indexOf('>', open));
      };
      const translation = wrapperOf('settings-translation-label');
      expect(translation).toContain('display:flex;flex-direction:column;gap:calc(4 * var(--u));margin-top:calc(16 * var(--u))');
      expect(wrapperOf('settings-graphics-label')).toContain('margin-top:calc(12 * var(--u))');
    }
  });

  it('shows the Settings translation control only inside the open sheet', () => {
    const closed = decoded(render(afterDraw, 'phone', { translation: 'bsb' }).html);
    expect(closed).not.toContain('data-translation-group');
  });

  // UI Considerations, long text and overflow (E4): the helper and status wrap and never cut; the grid wraps to 2 by 2.
  it('lets the Graphics helper wrap and its row grow, and wraps the four buttons with an auto-fit grid', () => {
    for (const layout of LAYOUTS) {
      for (const large of [false, true]) {
        const text = decoded(render(afterDraw, layout, { sheet: 'settings', large, graphics: 'auto', tier: 'high' }).html);
        const sheet = text.slice(text.indexOf('data-sheet="settings"'));
        const start = sheet.indexOf('id="settings-graphics-label"');
        const control = sheet.slice(start, sheet.indexOf(GRAPHICS.nowShowing(GRAPHICS.options.high)) + 80);
        const help = control.match(/<p id="settings-graphics-help" style="([^"]*)"/)[1];
        expect(prop(help, 'overflow-wrap')).toBe('break-word');
        expect(prop(help, 'height')).toBeNull();
        expect(prop(help, 'max-height')).toBeNull();
        expect(control).not.toMatch(/text-overflow|white-space:nowrap|line-clamp|height:calc\(\d+ \* var\(--u\)\);overflow/);
        expect(control).toContain('grid-template-columns:repeat(auto-fit, minmax(calc(88 * var(--u)), 1fr))');
        expect(control).toContain('gap:calc(8 * var(--u))');
        for (const m of control.matchAll(/<button[^>]*style="([^"]*)"/g)) expect(prop(m[1], 'min-height')).toBe('calc(44 * var(--u))');
      }
    }
  });

  it('shows Classic as the tier when the session draws none (a caller that passes no tier)', () => {
    const text = decoded(render(afterDraw, 'wide-full', { sheet: 'settings', sound: 'on' }).html);
    expect(text).toContain(`>${GRAPHICS.nowShowing(GRAPHICS.options.classic)}</p>`);
    expect(text).toMatch(/aria-pressed="true"[^>]*>Auto</);
  });

  it('keeps the four type sizes and the text colors inside the sheet', () => {
    for (const layout of LAYOUTS) {
      const html = render(afterDraw, layout, { sheet: 'settings', large: true }).html.replace(/(<dialog[^>]*style="[^"]*?);?color:inherit/g, '$1');
      expectTypeRules(html);
    }
  });
});

describe('Large text on the play screen', () => {
  it('marks the root data-large-text on and makes the text unit 1.3333 layout units', () => {
    for (const layout of LAYOUTS) {
      for (const g of [fresh2, ended]) {
        const text = decoded(render(g, layout, { large: true }).html);
        expect(text).toContain('data-large-text="on"');
        expect(text).toContain('--t:calc(var(--u) * 1.3333)');
      }
      const off = decoded(render(fresh2, layout).html);
      expect(off).toContain('data-large-text="off"');
      expect(off).toContain('--t:var(--u)');
    }
  });
});

// Plan 06.1-09, D-02 and D-07: while the 3D chunk loads (the first render of a High or Low tier, before the chunk is there) the
// board area is the storm backdrop and not the svg board; the plate waits 800ms, so it is not in the first render.
describe('the board area while the 3D chunk loads', () => {
  it('shows the storm backdrop and no svg board or plate on the first render of a 3D tier', () => {
    for (const layout of LAYOUTS) {
      for (const tier of ['high', 'low']) {
        const html = decoded(render(fresh2, layout, { tier }).html);
        expect(html).toContain('data-board-loading=""');
        expect(count(html, 'data-setup-backdrop=""')).toBe(1);
        expect(count(html, 'data-backdrop-layer')).toBe(5);
        expect(html).not.toContain('data-camera-target');
        expect(html).not.toContain(BOARD_LOADING);
        // The loading plate is the only status here; the offline note's own empty region is on every play root (plan 07-04).
        expect(html.replace(/<div\b[^>]*data-offline-status[^>]*><\/div>/, '')).not.toContain('role="status"');
      }
    }
  });

  it('keeps the Classic board, and no loading area, for the classic tier and for a caller that passes none', () => {
    for (const more of [{ tier: 'classic' }, {}]) {
      const html = decoded(render(fresh2, 'wide-full', more).html);
      expect(html).toContain('data-camera-target');
      expect(html).not.toContain('data-board-loading');
    }
  });
});

// ─── Plan 06.1-12, D-07: the play chrome in cinematic glass ───

// The attribute string of the first element whose open tag holds `needle`.
const openTag = (html, needle) => {
  const at = html.indexOf(needle);
  if (at < 0) return null;
  const open = html.lastIndexOf('<', at);
  return html.slice(open, html.indexOf('>', at) + 1);
};
const styleOf = (tag) => (tag.match(/style="([^"]*)"/) || [null, ''])[1];
const PANEL_R = `calc(16 * var(--u)) 0 0 calc(16 * var(--u))`;

describe('the glass chrome (plan 06.1-12, D-07)', () => {
  it('draws the wide side panel as SURFACE glass with a 1px gold left edge, left corners 16u round, data-glass and no hatch', () => {
    for (const layout of ['wide-full', 'wide-compact']) {
      const html = decoded(render(afterDraw, layout).html);
      const aside = openTag(html, '<aside');
      expect(aside).toContain('data-glass=""');
      const st = styleOf(aside);
      expect(prop(st, 'background')).toBe(SURFACE);
      expect(prop(st, 'border-left')).toBe(`1px solid ${EDGE_GOLD}`);
      expect(prop(st, 'border-radius')).toBe(PANEL_R);
      expect(html).not.toContain('repeating-linear-gradient');
    }
  });

  it('draws the phone strip and bottom bar as LOW glass with a 1px gold edge and data-glass', () => {
    const html = decoded(render(afterDraw, 'phone').html);
    const strip = openTag(html, 'data-strip');
    const bar = openTag(html, 'data-bar');
    expect(strip).toContain('data-glass=""');
    expect(bar).toContain('data-glass=""');
    expect(prop(styleOf(strip), 'background')).toBe(SURFACE_LOW);
    expect(prop(styleOf(strip), 'border-bottom')).toBe(`1px solid ${EDGE_GOLD}`);
    expect(prop(styleOf(bar), 'background')).toBe(SURFACE_LOW);
    expect(prop(styleOf(bar), 'border-top')).toBe(`1px solid ${EDGE_GOLD}`);
    expect(prop(styleOf(bar), 'box-shadow')).toContain('rgba(0,0,0,0.5)');
    expect(html).not.toContain('repeating-linear-gradient');
  });

  it('holds no hatch overlay on any play or end screen in any layout', () => {
    for (const layout of LAYOUTS) {
      for (const g of [fresh2, afterDraw, withQuestion, ended]) expect(render(g, layout).html, `${layout} ${g.phase}`).not.toContain('repeating-linear-gradient');
    }
  });

  it('puts the data-glass hook on the strip, the bar and the panel, and on the two icon buttons, and nowhere else outside a dialog', () => {
    const count1 = (html) => count(html.replace(/<dialog[\s\S]*?<\/dialog>/g, ''), 'data-glass=""');
    expect(count1(decoded(render(afterDraw, 'wide-full').html))).toBe(2);
    expect(count1(decoded(render(afterDraw, 'wide-full', { sound: 'on' }).html))).toBe(3);
    expect(count1(decoded(render(afterDraw, 'wide-compact', { sound: 'on' }).html))).toBe(3);
    expect(count1(decoded(render(afterDraw, 'phone', { sound: 'on' }).html))).toBe(4);
  });

  it('makes the icon buttons 44u round LOW glass with a 1px gold edge and the icon stroked in TEXT', () => {
    const html = decoded(render(afterDraw, 'wide-full', { sound: 'on' }).html);
    for (const needle of ['id="settings-button"', 'id="sound-button"']) {
      const st = styleOf(openTag(html, needle));
      expect(prop(st, 'width')).toBe('calc(44 * var(--u))');
      expect(prop(st, 'height')).toBe('calc(44 * var(--u))');
      expect(prop(st, 'border-radius')).toBe('50%');
      expect(prop(st, 'background')).toBe(SURFACE_LOW);
      expect(prop(st, 'border')).toBe(`1px solid ${EDGE_GOLD}`);
      expect(prop(st, 'color')).toBe(TEXT);
    }
  });

  it('sits the sticky journal header on CARD glass so scrolled lines do not show through', () => {
    const html = decoded(render(afterDraw).html);
    const header = openTag(html, `>${PLAY.logTitle}<`);
    expect(prop(styleOf(header), 'background')).toBe(CARD);
    expect(prop(styleOf(header), 'position')).toBe('sticky');
  });

  it('keeps exactly one gold-filled control on the play screen, and it is the Pass-to button', () => {
    for (const layout of LAYOUTS) {
      const gold = [...decoded(render(afterDraw, layout).html).matchAll(/<button[^>]*style="[^"]*background:linear-gradient\(180deg,#f3dca0[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1]);
      expect(gold, layout).toEqual([PLAY.passTo(viewModel(afterDraw).next.name)]);
    }
    const end = [...decoded(render(ended).html).matchAll(/<button[^>]*style="[^"]*background:linear-gradient\(180deg,#f3dca0[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(end).toEqual([END.playAgain]);
  });
});

describe('the chips (plan 06.1-12, D-07)', () => {
  it('are glass pills, the active one HIGH glass with a 2px GOLD_BRIGHT ring and a soft glow in its pilgrim color', () => {
    for (const g of [fresh2, four]) {
      const { html, game } = render(g, 'phone');
      const items = [...decoded(html).matchAll(/<li aria-label="([^"]*)"([^>]*)>/g)];
      expect(items).toHaveLength(game.players.length);
      items.forEach((m, i) => {
        const st = styleOf(m[0]);
        const on = i === g.cur;
        expect(prop(st, 'border-radius')).toBe('9999px');
        expect(prop(st, 'background')).toBe(on ? SURFACE_HIGH : SURFACE);
        const shadow = prop(st, 'box-shadow');
        if (on) {
          expect(shadow).toContain(`0 0 0 2px ${GOLD_BRIGHT}`);
          expect(shadow).toContain(`0 0 calc(16 * var(--u)) ${game.players[i].color}66`);
        } else {
          expect(shadow).not.toContain(GOLD_BRIGHT);
          expect(prop(st, 'border')).toBe(`1px solid ${EDGE_GOLD}`);
        }
      });
    }
  });

  it('keep their accessible names and the position text', () => {
    const { html, game } = render(afterDraw, 'phone');
    const names = [...decoded(html).matchAll(/<li aria-label="([^"]*)"/g)].map((m) => m[1]);
    expect(names).toEqual(game.players.map((p) => PLAY.chipName(p.name, p.position, p.trap)));
  });
});

describe('the standings progress bars (plan 06.1-12, D-07)', () => {
  // A reducer state with the two pilgrims at the given positions.
  const at = (positions) => ({ ...fresh2, players: fresh2.players.map((p, i) => ({ ...p, position: positions[i] })) });
  const bars = (html) => [...decoded(html).matchAll(/<div aria-hidden="true" data-progress-track="" style="([^"]*)"><div data-progress="" style="([^"]*)"><\/div><\/div>/g)].map((m) => ({ track: m[1], fill: m[2] }));

  it('puts one 4u bar under each standings row, hidden from assistive technology, with the track and the fill tokens', () => {
    for (const g of [fresh2, fresh3, four]) {
      const found = bars(render(g).html);
      expect(found).toHaveLength(g.players.length);
      for (const b of found) {
        expect(prop(b.track, 'height')).toBe('calc(4 * var(--u))');
        expect(prop(b.track, 'background')).toBe(PROGRESS_TRACK);
        expect(prop(b.track, 'border-radius')).toBe('9999px');
        expect(prop(b.fill, 'background')).toBe(PROGRESS_FILL);
        expect(prop(b.fill, 'border-radius')).toBe('9999px');
      }
    }
  });

  it('sets each width to position over 133: 0%, about 49.6% and 100% for positions 0, 66 and 133', () => {
    const widths = (positions) => bars(render(at(positions)).html).map((b) => prop(b.fill, 'width'));
    expect(widths([0, 66])).toEqual(['0%', '49.62%']);
    expect(widths([133, 1])).toEqual(['100%', '0.75%']);
    expect(Number.parseFloat(widths([0, 66])[1])).toBeCloseTo(49.6, 0);
  });

  it('is a decoration: a bar holds no text and adds no standings row to the list', () => {
    const { html, game } = render(four);
    expect(rows(html)).toHaveLength(game.players.length);
    for (const row of rows(html)) expect(row.replace(/<[^>]*>/g, '')).not.toMatch(/%/);
  });

  it('is in the Journal sheet too, built by the same code', () => {
    const text = decoded(render(afterDraw, 'phone', { sheet: 'journal' }).html);
    expect(count(text.slice(text.indexOf('data-sheet="journal"')), 'data-progress=""')).toBe(2);
  });

  it('lets the width transition by the stylesheet alone: no inline transition on the fill', () => {
    for (const b of bars(render(afterDraw).html)) expect(b.fill).not.toContain('transition');
  });
});

describe('the end block (plan 06.1-12, D-07)', () => {
  it('is a CARD glass panel 16u round with a 1px gold edge, in the panel on wide and in the bar on a phone', () => {
    for (const layout of LAYOUTS) {
      const html = decoded(render(ended, layout).html);
      const block = openTag(html, 'data-end-block');
      const st = styleOf(block);
      expect(prop(st, 'background')).toBe(CARD);
      expect(prop(st, 'border-radius')).toBe('calc(16 * var(--u))');
      expect(prop(st, 'border')).toBe(`1px solid ${EDGE_GOLD}`);
      expect(html.indexOf('data-end-block')).toBeGreaterThan(html.indexOf(layout === 'phone' ? 'data-bar' : '<aside'));
    }
  });

  it('sets the title in Cinzel Heading ACCENT and keeps every other line of the block', () => {
    const { html, game } = render(ended);
    const text = decoded(html);
    const title = openTag(text, `>${END.title}<`);
    const st = styleOf(title);
    expect(prop(st, 'font-family')).toBe(FONT_DISPLAY);
    expect(prop(st, 'font-size')).toBe('calc(24 * var(--t))');
    expect(prop(st, 'font-weight')).toBe('700');
    expect(prop(st, 'color')).toBe(ACCENT);
    expect(text).toContain(`>${END.winner(game.winner.name)}<`);
    expect(text).toContain(`>${END.playAgain}</button>`);
    expect(text).toContain(`>${END.deck(encodeSeed(ended.seed))}<`);
    expectTypeRules(html);
  });
});

describe('the end block waits for the finale of the 3D road (plan 06.1-20, D-08)', () => {
  const has = (html) => decoded(html).includes('data-end-block');
  const waiting = (html) => decoded(html).includes('data-end-wait');

  it('is not rendered while ui.finale is playing, in every layout, but the standings and the live message are', () => {
    for (const layout of LAYOUTS) {
      const { html, game } = render(ended, layout, { finale: 'playing' });
      const text = decoded(html);
      expect(has(html), layout).toBe(false);
      expect(text, layout).not.toContain(`>${END.playAgain}</button>`);
      expect(text, layout).toContain(game.msg);
      expect(text, layout).toContain('aria-live="polite"');
    }
  });

  it('keeps the phone bar at its play height with the empty wait row while the finale plays', () => {
    expect(waiting(render(ended, 'phone', { finale: 'playing' }).html)).toBe(true);
    expect(waiting(render(ended, 'phone', { finale: 'done' }).html)).toBe(false);
  });

  it('is rendered when the finale is done, none, or not given', () => {
    for (const layout of LAYOUTS) {
      for (const more of [{ finale: 'done' }, { finale: 'none' }, {}]) expect(has(render(ended, layout, more).html), `${layout} ${JSON.stringify(more)}`).toBe(true);
    }
  });

  it('is held by the presenter too, whatever the finale says', () => {
    const motion = { holding: false, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: true, active: null };
    expect(has(render(ended, 'wide-full', { finale: 'done', motion }).html)).toBe(false);
  });

  it('marks the end block for its 800 ms fade only when the finale ran its timeline (finaleFade)', () => {
    for (const layout of LAYOUTS) {
      expect(decoded(render(ended, layout, { finale: 'done', finaleFade: true }).html), layout).toMatch(/data-end-block="" data-end-fade=""/);
      expect(decoded(render(ended, layout, { finale: 'done', finaleFade: false }).html), layout).not.toContain('data-end-fade');
      expect(decoded(render(ended, layout, {}).html), layout).not.toContain('data-end-fade');
    }
  });
});

// ─── Plan 07-04, D-14, D-16: the one-time offline note in the chrome slots of the play screen ───
describe('the one-time offline note in play', () => {
  const region = (html) => html.match(/<div\b[^>]*data-offline-status[^>]*>([^<]*)<\/div>/);
  const noteHtml = (g, layout, offlineNote, more = {}) => decoded(render(g, layout, { offlineNote, ...more }).html);

  it('puts the pill first in the phone bar, before the Journal row', () => {
    const html = noteHtml(fresh2, 'phone', true);
    expect(/data-bar="" data-glass="" style="[^"]*"><div data-offline-note=""/.test(html)).toBe(true);
    expect(html.indexOf('data-offline-note')).toBeLessThan(html.indexOf('id="journal-row"'));
    expect(count(html, 'data-offline-note')).toBe(1);
  });

  it('gives the pill the exact copy, hidden from assistive technology', () => {
    const html = noteHtml(fresh2, 'phone', true);
    const pill = html.match(/<div data-offline-note=""[^>]*>([^<]*)<\/div>/);
    expect(pill[0]).toContain('aria-hidden="true"');
    expect(pill[1]).toBe(OFFLINE.note);
  });

  it('mounts the status region on the phone root, holding the note while it shows and empty otherwise', () => {
    const on = region(noteHtml(fresh2, 'phone', true));
    expect(on[0]).toContain('role="status"');
    expect(on[0]).toContain('aria-live="polite"');
    expect(on[1]).toBe(OFFLINE.note);
    for (const off of [false, undefined]) {
      const html = noteHtml(fresh2, 'phone', off);
      expect(html).not.toContain('data-offline-note');
      expect(html).not.toContain(OFFLINE.note);
      expect(region(html)[1]).toBe('');
    }
  });

  it('shows the pill on the end screen too, since the phone bar is the same slot', () => {
    const html = noteHtml(ended, 'phone', true);
    expect(/data-bar="" data-glass="" style="[^"]*"><div data-offline-note=""/.test(html)).toBe(true);
  });

  it('puts the pill first in the wide side panel, before the standings', () => {
    for (const g of [fresh2, four, ended]) {
      const html = noteHtml(g, 'wide-full', true);
      const panel = html.indexOf('<aside');
      const pill = html.indexOf('data-offline-note');
      const standings = html.indexOf(`aria-label="${PLAY.pilgrims}"`);
      expect(panel).toBeGreaterThan(-1);
      expect(pill).toBeGreaterThan(panel);
      expect(standings).toBeGreaterThan(pill);
      // Nothing but the pill's own wrapper sits between the panel's open tag and the pill.
      expect(/<aside[^>]*>(<div[^>]*>)?<div data-offline-note=""/.test(html)).toBe(true);
      expect(count(html, 'data-offline-note')).toBe(1);
    }
  });

  it('puts the pill first in the compact panel, before the chip strip', () => {
    for (const g of [fresh2, four, ended]) {
      const html = noteHtml(g, 'wide-compact', true);
      const pill = html.indexOf('data-offline-note');
      expect(/<aside[^>]*><div data-offline-note=""/.test(html)).toBe(true);
      expect(html.indexOf('data-strip')).toBeGreaterThan(pill);
      expect(count(html, 'data-offline-note')).toBe(1);
    }
  });

  it('mounts the empty status region exactly once on every play root, in every layout, while the note is off', () => {
    for (const layout of LAYOUTS) {
      for (const g of [fresh2, afterDraw, withQuestion, ended]) {
        for (const off of [false, undefined]) {
          const html = noteHtml(g, layout, off);
          expect(count(html, 'data-offline-status'), layout).toBe(1);
          expect(region(html)[0], layout).toContain('role="status"');
          expect(region(html)[0], layout).toContain('aria-live="polite"');
          expect(region(html)[1], layout).toBe('');
          expect(html, layout).not.toContain('data-offline-note');
        }
      }
    }
    // 24 full play-screen renders take about 3 s alone, so the 5 s default timed out under parallel load.
  }, 30000);

  it('keeps the turn message the first paragraph with aria-live polite in every layout (the browser checks read it so)', () => {
    for (const layout of LAYOUTS) {
      for (const off of [false, true]) {
        const html = noteHtml(fresh2, layout, off);
        expect(html, layout).not.toMatch(/<p\b[^>]*data-offline-status/);
        const first = html.match(/<p\b[^>]*aria-live="polite"[^>]*>/);
        expect(first[0], layout).toContain(`color:${MESSAGE}`);
      }
    }
  });

  it('puts the note text in the same region while it shows, in every layout, and nowhere else but the pill', () => {
    for (const layout of LAYOUTS) {
      const html = noteHtml(fresh2, layout, true);
      expect(region(html)[1], layout).toBe(OFFLINE.note);
      expect(count(html, OFFLINE.note), layout).toBe(2);
    }
  });

  it('keeps the pill inside its chrome slot, never in the board holder, the dialogs or the sheets', () => {
    for (const layout of LAYOUTS) {
      const html = noteHtml(withQuestion, layout, true, { sheet: null });
      const pill = html.indexOf('data-offline-note');
      const boardAt = html.indexOf('data-camera-target');
      const dialogAt = html.indexOf('<dialog');
      expect(pill, layout).toBeGreaterThan(-1);
      // The board and the open question card are not the pill's parent: it comes after the board's open tag only because
      // the bar or panel follows the board, and it never sits between a dialog's open and close tags.
      if (dialogAt > -1) expect(html.slice(dialogAt, html.indexOf('</dialog>', dialogAt)), layout).not.toContain('data-offline-note');
      expect(boardAt, layout).toBeGreaterThan(-1);
      const boardEnd = html.indexOf('</svg>', boardAt);
      expect(html.slice(boardAt, boardEnd), layout).not.toContain('data-offline-note');
    }
  });
});

describe('coverage of these pins', () => {
  it('rendered at least 5 reducer states', () => {
    expect(rendered).toBeGreaterThanOrEqual(5);
    expect(new Set([fresh2, afterDraw, fresh3, four, trapped, stuck, ended]).size).toBe(7);
  });
});

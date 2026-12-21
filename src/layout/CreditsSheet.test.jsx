import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderToString } from 'react-dom/server';
import CreditsSheet from './CreditsSheet.jsx';
import { playScreen } from './playScreen.jsx';
import { viewModel } from './viewModel.js';
import { reducer, initialState } from '../game/engine.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { BIBLE, OFFLINE, PLAY, END } from '../content/copy.js';
import { TRANSLATION_IDS, NOTICES, CREDIT_LINKS, ESV_LINK } from '../content/translations.js';

// Render pins on the Bible credits sheet (BIB-03, D-07, D-21, D-22, D-23, T-07-21, T-07-22). renderToString shows a dialog
// closed, so these check the content, the order and the attributes; the translation e2e group checks the open state, the
// stacking over Settings, Escape, the scrim and the return of focus.

const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
const NOOP = () => {};
const credits = (props = {}) => decoded(renderToString(<CreditsSheet from="setup" onClose={NOOP} {...props} />));
const count = (hay, needle) => hay.split(needle).length - 1;
const anchors = (html) => [...html.matchAll(/<a [^>]*>[^<]*<\/a>/g)].map((m) => m[0]);
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const sections = (html) => [...html.matchAll(/<div data-credits-section="([a-z]+)"/g)].map((m) => ({ id: m[1], at: m.index }));

describe('the credits sheet content', () => {
  it('is a dialog named "credits" with the title and the close label from the copy module', () => {
    const html = credits();
    expect(html).toMatch(/^<dialog /);
    expect(html).toContain('data-sheet="credits"');
    expect(html).toContain(`>${BIBLE.credits.title}</h2>`);
    expect(html).toContain(`>${BIBLE.credits.close}</button>`);
    expect(html).toContain(`>${BIBLE.credits.intro}</p>`);
  });

  it('renders exactly three sections in the order bsb, kjv, net (Edge BIB-03 empty and ordering)', () => {
    const list = sections(credits());
    expect(list.map((s) => s.id)).toEqual(['bsb', 'kjv', 'net']);
    expect(list.map((s) => s.id)).toEqual(TRANSLATION_IDS);
  });

  it.each(TRANSLATION_IDS)('section %s holds its heading, its notice equal to the registry text and at least one link row', (id) => {
    const html = credits();
    const start = html.indexOf(`data-credits-section="${id}"`);
    const next = html.indexOf('data-credits-section="', start + 10);
    const esv = html.indexOf('data-esv-link');
    const section = html.slice(start, next === -1 ? esv : next);
    expect(section).toContain(`>${BIBLE.credits.headings[id]}</h3>`);
    expect(section).toContain(`>${NOTICES[id]}</p>`);
    expect(NOTICES[id].length).toBeGreaterThan(0);
    const links = anchors(section);
    expect(links.length).toBeGreaterThanOrEqual(1);
    expect(links.map((a) => attr(a, 'href'))).toEqual(CREDIT_LINKS[id].map((l) => l.href));
    expect(links.map((a) => a.replace(/<[^>]*>/g, ''))).toEqual(CREDIT_LINKS[id].map((l) => l.text));
  });

  it('prints the notices unchanged: the KJV patent sentence and the NET registered and copyright signs', () => {
    const html = credits();
    expect(html).toContain('In the United Kingdom the Authorized Version is under Crown letters patent administered by Cambridge University Press.');
    expect(html).toContain('NET Bible® copyright ©1996, 2019 by Biblical Studies Press, L.L.C. http://netbible.com All rights reserved');
    expect(html).toContain("This text of God's Word has been dedicated to the public domain.");
  });

  it('puts exactly one ESV link-out after the last section, to the esv.org home page, and no ESV notice or section', () => {
    const html = credits();
    expect(count(html, 'data-esv-link')).toBe(1);
    expect(count(html, 'data-credits-section="')).toBe(3);
    const lastSection = html.lastIndexOf('data-credits-section="');
    expect(html.indexOf('data-esv-link')).toBeGreaterThan(lastSection);
    expect(html.indexOf(BIBLE.credits.esvSentence)).toBeGreaterThan(lastSection);
    expect(html.indexOf(BIBLE.credits.esvSentence)).toBeLessThan(html.indexOf('data-esv-link'));
    const link = anchors(html).find((a) => a.includes('data-esv-link'));
    expect(attr(link, 'href')).toBe(ESV_LINK);
    expect(ESV_LINK).toBe('https://www.esv.org/');
    expect(link.replace(/<[^>]*>/g, '')).toBe(BIBLE.credits.esvLink);
    expect(attr(link, 'aria-label')).toBeNull();
    expect(count(html, 'esv.org')).toBe(count(html, ESV_LINK) + 1); // the link text "Read the ESV on esv.org" is the one other mention
    // The ESV line is not a section: no heading, no accent heading style, no data-credits-section on it.
    const tail = html.slice(lastSection);
    expect(tail.slice(tail.indexOf(BIBLE.credits.esvSentence) - 200, tail.indexOf('data-esv-link'))).not.toContain('<h3');
  });

  it('quotes no ESV words and claims no ESV copyright', () => {
    const html = credits();
    expect(html).not.toMatch(/Crossway|English Standard Version|Scripture quotations|\(ESV\)|ESV®/);
    expect(count(html.replace(/esv\.org/gi, ''), 'ESV')).toBe(2); // the sentence and the link text
  });

  it('opens every link in a new tab with noopener noreferrer, and every href is a registry constant (T-07-22)', () => {
    const links = anchors(credits());
    expect(links).toHaveLength(CREDIT_LINKS.bsb.length + CREDIT_LINKS.kjv.length + CREDIT_LINKS.net.length + 1);
    for (const a of links) {
      expect(attr(a, 'target'), a).toBe('_blank');
      expect(attr(a, 'rel'), a).toBe('noopener noreferrer');
    }
    const allowed = [...Object.values(CREDIT_LINKS).flat().map((l) => l.href), ESV_LINK];
    expect(links.map((a) => attr(a, 'href')).sort()).toEqual([...allowed].sort());
  });

  it('makes each link row a 44u row and lets every line wrap with no truncation', () => {
    const html = credits();
    const rows = [...html.matchAll(/<div style="([^"]*)"><a /g)].map((m) => m[1]);
    expect(rows).toHaveLength(5);
    rows.forEach((r) => expect(r).toContain('min-height:calc(44 * var(--u))'));
    const body = html.slice(html.indexOf('data-sheet-body'), html.indexOf(`>${BIBLE.credits.close}<`));
    expect(body).not.toMatch(/text-overflow|-webkit-line-clamp|line-clamp|white-space:nowrap/);
    expect(body).not.toContain('…');
    for (const m of body.matchAll(/<(p|h3) style="([^"]*)"/g)) expect(m[2], m[0]).toContain('overflow-wrap:break-word');
  });

  it('is a bottom sheet by default and a centered panel when the caller says so', () => {
    expect(credits()).toContain('data-variant="bottom"');
    expect(credits({ variant: 'center' })).toContain('data-variant="center"');
  });

  it('draws the extra Sound control the caller passes, after the frame', () => {
    const html = credits({ extra: <button id="extra-sound">s</button> });
    expect(html.indexOf('id="extra-sound"')).toBeGreaterThan(html.indexOf(`>${BIBLE.credits.close}<`));
  });
});

describe('the offline label beside each credits link (D-15, PWA-05)', () => {
  it('follows every anchor once while offline, and the notices stay', () => {
    const html = credits({ online: false });
    expect(count(html, 'data-needs-internet')).toBe(5);
    expect(count(html, `>${' ' + OFFLINE.needsInternet}<`)).toBe(5);
    for (const id of TRANSLATION_IDS) expect(html).toContain(`>${NOTICES[id]}</p>`);
    // Each label comes straight after its own anchor, outside it, so the link keeps its name.
    expect(count(html, '</a><span data-needs-internet')).toBe(5);
  });

  it('shows none while online, which is also the default', () => {
    expect(count(credits({ online: true }), 'data-needs-internet')).toBe(0);
    expect(count(credits(), 'data-needs-internet')).toBe(0);
  });
});

// The credits sheet is the one place the notices live (D-07): not on the end screen, not under each verse.
describe('where the credits sheet is built', () => {
  const POOL_SIZES = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
  const fresh = reducer(initialState(), { type: 'START', numP: 2, seed: 7, quiz: false, pool: POOL_SIZES });
  const LAYOUTS = ['phone', 'wide-compact', 'wide-full'];
  const NOOPS = { onDraw: NOOP, onNext: NOOP, onContinue: NOOP, onAnswer: NOOP, onPlayAgain: NOOP, onOpenSheet: NOOP, onCloseSheet: NOOP, onToggleQuiz: NOOP, onToggleLarge: NOOP, onSetTranslation: NOOP, onOpenCredits: NOOP, onCloseCredits: NOOP };
  const play = (layout, more = {}, g = fresh) =>
    decoded(renderToString(playScreen({ game: viewModel(g), ui: { layout, large: false, snapKey: `0:${g.cur}`, ...more }, actions: NOOPS, refs: { journal: { current: null } } })));

  it('puts a credits button in the Settings sheet, and none on the play board until Settings is open', () => {
    for (const layout of LAYOUTS) {
      expect(play(layout), layout).not.toContain('credits-link');
      const text = play(layout, { sheet: 'settings' });
      expect(text.slice(text.indexOf('data-sheet="settings"')), layout).toContain('id="settings-credits-link"');
      expect(text, layout).toContain(`>${BIBLE.credits.button}</button>`);
    }
  });

  it('renders the credits sheet after the Settings sheet when credits is "settings", so it stacks above it, in every layout', () => {
    for (const layout of LAYOUTS) {
      const text = play(layout, { sheet: 'settings', credits: 'settings' });
      expect(count(text, 'data-sheet="settings"'), layout).toBe(1);
      expect(count(text, 'data-sheet="credits"'), layout).toBe(1);
      expect(text.indexOf('data-sheet="credits"'), layout).toBeGreaterThan(text.indexOf('data-sheet="settings"'));
      expect(text, layout).toContain(`data-variant="${layout === 'phone' ? 'bottom' : 'center'}"`);
    }
  });

  it('returns focus to the settings button: the credits sheet names settings-credits-link as its opener', () => {
    // The opener is read by the Sheet from this id; the element it must find is the one in the Settings sheet.
    const src = readFileSync(fileURLToPath(new URL('./CreditsSheet.jsx', import.meta.url)), 'utf8');
    expect(src).toContain('openerId={`${from}-credits-link`}');
    const text = play('phone', { sheet: 'settings', credits: 'settings' });
    expect(count(text, 'id="settings-credits-link"')).toBe(1);
  });

  it('builds no credits sheet for credits "setup" on a play screen, and none when credits is null', () => {
    for (const layout of LAYOUTS) {
      expect(play(layout, { sheet: 'settings', credits: 'setup' }), layout).not.toContain('data-sheet="credits"');
      expect(play(layout, { sheet: 'settings', credits: null }), layout).not.toContain('data-sheet="credits"');
      expect(play(layout, { sheet: 'settings' }), layout).not.toContain('data-sheet="credits"');
    }
  });

  it('carries the Settings sheet Sound button into the credits sheet as its extra', () => {
    const text = play('phone', { sheet: 'settings', credits: 'settings', sound: 'on' });
    const credits = text.slice(text.indexOf('data-sheet="credits"'));
    expect(credits).toContain('role="switch"');
    expect(credits.indexOf('role="switch"')).toBeGreaterThan(credits.indexOf(`>${BIBLE.credits.close}<`));
  });

  it('keeps the notices off the end screen and out of the question card (D-07)', () => {
    let won = fresh;
    for (let n = 0; n < 4000 && won.phase === 'play'; n++) won = reducer(won, { type: won.ts === 'draw' ? 'DRAW' : won.ts === 'question' ? 'CONTINUE' : 'NEXT' });
    expect(won.phase).toBe('end');
    for (const layout of LAYOUTS) {
      const text = play(layout, {}, won);
      expect(text, layout).not.toContain('credits');
      for (const id of TRANSLATION_IDS) expect(text, `${layout} ${id}`).not.toContain(NOTICES[id].slice(0, 40));
    }
    expect(END.title.length).toBeGreaterThan(0);
    expect(PLAY.closeSheet.length).toBeGreaterThan(0);
    const card = readFileSync(fileURLToPath(new URL('../QuestionCard.jsx', import.meta.url)), 'utf8');
    expect(card).not.toMatch(/CreditsSheet|NOTICES|CREDIT_LINKS|ESV_LINK|data-esv-link/);
  });
});

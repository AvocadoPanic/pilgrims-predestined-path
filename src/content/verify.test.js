import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { CITES, QUESTIONS, SOURCES } from './questions.js';
import { SETUP } from './copy.js';
import { fold, matchQuote, loadSources, sectionOf } from '../test-utils/sources.js';
import {
  registryOffenders,
  sectionOffenders,
  quoteOffenders,
  rightsOffenders,
  editionOffenders,
  verseOffenders,
  segmentOffenders,
  epigraphOffenders,
} from '../test-utils/verify.js';

// ACC-01 to ACC-03 and QST-10: every quotation and citation that ships is proven against the pinned,
// public-domain edition it names. The evidence is under sources/ (never imported by the app); this test reads it
// with node:fs, the same way sourceScan.test.js reads the repo.
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const loaded = loadSources(ROOT);

const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const ctx = { cites: CITES, questions: QUESTIONS, sources: SOURCES, registry: loaded.registry, extracts: loaded.extracts, today: TODAY, setup: SETUP };

const CHECKS = {
  V1: registryOffenders,
  V2: sectionOffenders,
  V3: quoteOffenders,
  V4: rightsOffenders,
  V5: editionOffenders,
  V6: verseOffenders,
  V7: segmentOffenders,
  V10: epigraphOffenders,
};

describe('the evidence is real (Edge ACC-01 empty)', () => {
  it('the registry, the extracts and the cites are not empty', () => {
    expect(Object.keys(loaded.registry).length).toBeGreaterThan(0);
    expect(Object.keys(loaded.extracts).length).toBeGreaterThan(0);
    expect(Object.keys(CITES).length).toBeGreaterThan(0);
    expect(Object.keys(QUESTIONS).length).toBeGreaterThan(0);
  });

  it('every extract names the source it belongs to and holds sections', () => {
    for (const [id, ex] of Object.entries(loaded.extracts)) {
      expect(ex.source, id).toBe(id);
      expect(Object.keys(ex.sections).length, id).toBeGreaterThan(0);
    }
  });

  it('sectionOf finds a stored section and returns undefined for a missing one', () => {
    expect(sectionOf(loaded, 'wcf', '5.3')?.text).toContain('maketh use of means');
    expect(sectionOf(loaded, 'wcf', '99.9')).toBeUndefined();
    expect(sectionOf(loaded, 'nope', '1')).toBeUndefined();
    expect(sectionOf(loaded, 'wcf', 'constructor')).toBeUndefined();
  });
});

describe('every shipped quotation and citation is verified (ACC-01, ACC-02, ACC-03)', () => {
  for (const [name, check] of Object.entries(CHECKS)) {
    it(`${name} ${check.name} finds nothing wrong in the real content`, () => {
      expect(check(ctx)).toEqual([]);
    });
  }

  it('the real content has Westminster, Calvin and BSB cites, so V5 really checked something', () => {
    const srcs = new Set(Object.values(CITES).map((c) => c.src));
    expect([...srcs].sort()).toEqual(['bsb', 'inst', 'wcf']);
  });

  it('no cited Westminster section is an American alteration and WCF 25.6 is not cited', () => {
    for (const [id, c] of Object.entries(CITES)) {
      if (c.src !== 'wcf') continue;
      expect(c.loc, id).not.toBe('25.6');
      expect(sectionOf(loaded, 'wcf', c.loc).flags, id).not.toContain('americanAlteration');
    }
  });

  it('the known-answer runs from the research sit inside their stored sections', () => {
    const known = [
      ['wcf', '3.6', 'foreordained all the means thereunto'],
      ['wcf', '5.2', 'according to the nature of second causes, either necessarily, freely, or contingently'],
      ['wcf', '5.3', 'maketh use of means, yet is free to work without, above, and against them, at his pleasure'],
      ['inst', 'III.20.3', 'Those who argue thus attend not to the end for which the Lord taught us to pray. It was not so much for his sake as for ours.'],
      ['inst', 'III.24.5', 'Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election.'],
      ['bsb', 'Acts 27:22', 'But now I urge you to keep up your courage, because you will not experience any loss of life, but only of the ship.'],
    ];
    for (const [src, loc, run] of known) expect(matchQuote(run, sectionOf(loaded, src, loc).text).ok, `${src} ${loc}`).toBe(true);
  });

  it('every offender list is sorted, so two runs can be compared line by line', () => {
    const broken = {
      ...ctx,
      cites: { ...CITES, zzz: { src: 'wcf', loc: '99.9', quote: 'nothing' }, 'aaa-bad': { src: 'bsb', loc: 'Nope 1:1', quote: 'nothing' }, 'mmm-bad': { src: 'inst', loc: 'III.99.9', quote: 'x' } },
    };
    for (const [name, check] of Object.entries(CHECKS)) {
      const list = check(broken);
      expect(list, name).toEqual([...list].sort());
    }
    expect(quoteOffenders(broken).length).toBeGreaterThanOrEqual(3);
  });
});

describe('fold and matchQuote (fold-v1)', () => {
  const chars = (...codes) => String.fromCharCode(...codes);

  it('folds typography only', () => {
    expect(fold(`${chars(0x201c)}Hi${chars(0x201d)}, ${chars(0x2018)}you${chars(0x2019)} ${chars(0x2013)} ${chars(0x2014)} ${chars(0x2212)}`)).toBe('"Hi", \'you\' - - -');
    expect(fold(`a${chars(0x2026)}b`)).toBe('a...b');
    expect(fold(`a${chars(0x00ad)}b${chars(0x200b)}c${chars(0xfeff)}d`)).toBe('abcd');
    expect(fold(`a${chars(0x00a0)}b\r\n\tc   d`)).toBe('a b c d');
    expect(fold('  trimmed  ')).toBe('trimmed');
    expect(fold(`e${chars(0x0301)}`)).toBe(chars(0x00e9));
  });

  it('matches through typography but not through a changed word or a changed capital letter', () => {
    const text = 'God, in his ordinary providence, maketh use of means, yet is free to work without, above, and against them, at his pleasure.';
    expect(matchQuote('maketh use of means, yet is free to work without, above, and against them, at his pleasure', text).ok).toBe(true);
    expect(matchQuote('maketh use of the means', text).ok).toBe(false);
    expect(matchQuote('Maketh use of means', text).ok).toBe(false);
    expect(matchQuote('God ... at his pleasure', text)).toEqual({ ok: true, runs: 2 });
    expect(matchQuote('at his pleasure ... God', text).ok).toBe(false);
  });

  it('never counts an empty quote, an empty section or a quote with no words as verified (Edge ACC-02 empty)', () => {
    expect(matchQuote('', 'some text').ok).toBe(false);
    expect(matchQuote('   ', 'some text').ok).toBe(false);
    expect(matchQuote('...', 'some text. And more ...').ok).toBe(false);
    expect(matchQuote(`${chars(0x2026)}`, 'some text').ok).toBe(false);
    expect(matchQuote(',', 'some, text').ok).toBe(false);
    expect(matchQuote('text', '').ok).toBe(false);
    expect(matchQuote('text', undefined).ok).toBe(false);
  });
});

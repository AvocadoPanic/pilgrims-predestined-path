import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { meta as bsbMeta, verses as bsbVerses } from './verses/bsb.js';
import { meta as kjvMeta, verses as kjvVerses } from './verses/kjv.js';
import { meta as netMeta, verses as netVerses } from './verses/net.js';
import { TRANSLATION_IDS, TRANSLATIONS } from './translations.js';
import { CITES, QUESTIONS, POOL, SOURCES } from './questions.js';
import * as copy from './copy.js';
import { SETUP } from './copy.js';
import { fold, matchQuote, loadSources, parseAnchor, sectionOf } from '../test-utils/sources.js';
import {
  registryOffenders,
  sectionOffenders,
  quoteOffenders,
  rightsOffenders,
  editionOffenders,
  verseOffenders,
  segmentOffenders,
  lengthOffenders,
  misattributionOffenders,
  epigraphOffenders,
  anchorOffenders,
  tagOffenders,
  BANNED_QUOTES,
} from '../test-utils/verify.js';

// ACC-01 to ACC-03 and QST-10: every quotation and citation that ships is proven against the pinned,
// public-domain edition it names. The evidence is under sources/ (never imported by the app); this test reads it
// with node:fs, the same way sourceScan.test.js reads the repo.
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const loaded = loadSources(ROOT);

const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// A source that is cited by reference only (no quotation may be taken from it). Returns one line per cite that
// carries a quote.
function referenceOnlyOffenders(cites, src) {
  return Object.entries(cites)
    .filter(([, c]) => c.src === src && Object.hasOwn(c, 'quote'))
    .map(([id]) => `${id}: a "${src}" cite may not carry a quote`)
    .sort();
}

// Every string reachable from the copy module's data exports: objects and arrays are walked, functions are
// skipped (they build text from arguments and hold no saying of their own). SPACE_TEXT names and descriptions,
// SETUP, END, PLAY, QUESTION_UI and ANCHORS are all reached this way.
function collectStrings(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, out));
  return out;
}
const copyStrings = collectStrings(Object.fromEntries(Object.entries(copy).filter(([, v]) => typeof v !== 'function')));

const ctx = { cites: CITES, questions: QUESTIONS, pool: POOL, sources: SOURCES, registry: loaded.registry, extracts: loaded.extracts, today: TODAY, setup: SETUP };

const CHECKS = {
  V1: registryOffenders,
  V2: sectionOffenders,
  V3: quoteOffenders,
  V4: rightsOffenders,
  V5: editionOffenders,
  V6: verseOffenders,
  V7: segmentOffenders,
  V8: lengthOffenders,
  V9: misattributionOffenders,
  V10: epigraphOffenders,
  V12: tagOffenders,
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

  it('quotes stay short and no misattributed saying is on a card (V8, V9)', () => {
    expect(BANNED_QUOTES).toContain('here i stand');
    expect(lengthOffenders(ctx)).toEqual([]);
    expect(misattributionOffenders(ctx)).toEqual([]);
  });

  it('no misattributed saying is in any string of the copy module, board descriptions included (V9, Pitfall 7)', () => {
    // It must read a real amount of text and reach the strings that were once at fault.
    expect(copyStrings.length).toBeGreaterThan(60);
    expect(copyStrings).toContain(copy.SPACE_TEXT.named[42].desc);
    expect(copyStrings).toContain(copy.SETUP.epigraph.quote);
    expect(copyStrings).toContain(copy.ANCHORS['space.42.desc'].why);
    expect(misattributionOffenders(ctx, copyStrings)).toEqual([]);
  });

  it('the real content has Westminster, Heidelberg, Dort, Formula of Concord, Small Catechism, Calvin, Augustine, Trent, Carthage, the encyclopedia, the Catechism and BSB cites, so V5 really checked something', () => {
    const srcs = new Set(Object.values(CITES).map((c) => c.src));
    expect([...srcs].sort()).toEqual(['aug-conf', 'aug-pred', 'bsb', 'carthage', 'ccc', 'dort', 'fc', 'hc', 'inst', 'remon', 'sc', 'sh-encyc', 'trent', 'wcf']);
  });

  it('every doctrinal anchor in the shipped ANCHORS table resolves to an extracted section (V11, ACC-01)', () => {
    expect(anchorOffenders(copy.ANCHORS, loaded)).toEqual([]);
    // It read a real amount: the table names confession, Institutes and Remonstrance sections.
    const all = Object.values(copy.ANCHORS).flatMap((a) => a.anchors);
    expect(all.length).toBeGreaterThan(20);
    for (const want of ['WCF 17.1', 'Dort II.8', 'Dort III/IV.16', 'Remonstrance Art. I', 'Remonstrance Art. II', 'Remonstrance Art. III', 'Remonstrance Art. IV', 'Remonstrance Art. V']) {
      expect(all, want).toContain(want);
    }
  });

  it('the Remonstrant notes in ANCHORS say only what their article says (ACC-01)', () => {
    const art = (n) => sectionOf(loaded, 'remon', `Art. ${n}`).text;
    const note = (id) => copy.ANCHORS[id];
    // Each note on the five points names the Remonstrance article it rests on.
    expect(note('tulip.T').anchors).toContain('Remonstrance Art. III');
    expect(note('tulip.U').anchors).toContain('Remonstrance Art. I');
    expect(note('tulip.L').anchors).toContain('Remonstrance Art. II');
    expect(note('tulip.I').anchors).toContain('Remonstrance Art. IV');
    expect(note('tulip.P').anchors).toContain('Remonstrance Art. V');
    // Art. V leaves a fall from grace open, so the note must not say the Remonstrants held one.
    expect(art('V')).toContain('must be more particularly determined out of the Holy Scripture');
    expect(note('tulip.P').why).toContain('leaves that question open');
    expect(note('tulip.P').why).not.toMatch(/Others hold|Remonstrants (held|said) that a believer/);
    // Art. II says forgiveness was obtained for all and is enjoyed only by the believer.
    expect(art('II')).toContain('no one actually enjoys this forgiveness of sins except the believer');
    expect(note('tulip.L').why).not.toContain('effective for all who believe');
    // Art. IV: not irresistible, as to the mode of operation.
    expect(art('IV')).toContain('it is not irresistible');
    expect(note('tulip.I').why).toContain('not irresistible');
  });

  it('the Council of Trent is quoted from Waterworth (1848) on the Hanover page, with its known answers in place (ACC-03)', () => {
    const reg = loaded.registry.trent;
    expect(new URL(reg.url).hostname).toBe('history.hanover.edu');
    expect(reg.translator).toBe('J. Waterworth');
    expect(reg.edition).toContain('1848');
    expect(reg.rights).toBe('public-domain');
    const trent = Object.entries(CITES).filter(([, c]) => c.src === 'trent' && Object.hasOwn(c, 'quote'));
    expect(trent.length).toBeGreaterThan(0);
    for (const [id, c] of trent) expect(matchQuote(c.quote, sectionOf(loaded, 'trent', c.loc).text).ok, id).toBe(true);
    const known = [
      ['Session VI, ch. XII', 'except by special revelation, it cannot be known whom God hath chosen unto Himself'],
      ['Session VI, canon XVII', 'predestined unto evil'],
      ['Session VI, canon IV', 'moved and excited by God'],
    ];
    for (const [loc, run] of known) expect(matchQuote(run, sectionOf(loaded, 'trent', loc).text).ok, loc).toBe(true);
    // No page marker and no heading is left inside a section.
    for (const [, s] of Object.entries(loaded.extracts.trent.sections)) expect(s.text).not.toMatch(/\[Page \d+\]/);
  });

  it('the Remonstrance is quoted from Schaff English articles only, with its five articles and known answers in place (ACC-03)', () => {
    const reg = loaded.registry.remon;
    expect(new URL(reg.url).hostname).toBe('www.ccel.org');
    expect(reg.edition).toContain('Schaff');
    expect(reg.rights).toBe('public-domain');
    const remon = Object.entries(CITES).filter(([, c]) => c.src === 'remon' && Object.hasOwn(c, 'quote'));
    expect(remon.length).toBeGreaterThan(0);
    for (const [id, c] of remon) expect(matchQuote(c.quote, sectionOf(loaded, 'remon', c.loc).text).ok, id).toBe(true);
    const known = [
      ['Art. I', 'those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith'],
      ['Art. IV', 'it is not irresistible'],
    ];
    for (const [loc, run] of known) expect(matchQuote(run, sectionOf(loaded, 'remon', loc).text).ok, loc).toBe(true);
    // The English cell only: no Dutch or Latin word from the other two columns, and nothing after the closing dashes.
    for (const [loc, s] of Object.entries(loaded.extracts.remon.sections)) {
      expect(s.text, loc).not.toMatch(/\b(Dat|Deus|eeuwich|statuit|Gheest)\b/);
      expect(s.text, loc).not.toMatch(/Remonstrants deem/);
    }
    // Negative control: a changed word in a Remonstrance quote is reported by name.
    const doctored = structuredClone({ cites: CITES });
    doctored.cites['remon-4-resist'].quote = 'it is not resistible';
    expect(quoteOffenders({ ...ctx, cites: doctored.cites }).join(' ')).toContain('remon-4-resist');
  });

  it('the Catechism of the Catholic Church is copyrighted and cited by reference only: no quote, no stored text (Pitfall 8)', () => {
    expect(loaded.registry.ccc.rights).toBe('copyrighted');
    expect(referenceOnlyOffenders(CITES, 'ccc')).toEqual([]);
    expect(Object.values(CITES).filter((c) => c.src === 'ccc').length).toBeGreaterThan(0);
    const sections = Object.entries(loaded.extracts.ccc.sections);
    expect(sections.length).toBeGreaterThan(0);
    for (const [loc, s] of sections) {
      expect(s.referenceOnly, loc).toBe(true);
      expect(Object.hasOwn(s, 'text'), loc).toBe(false);
      expect(Object.keys(s).sort(), loc).toEqual(['checkedOn', 'flags', 'note', 'referenceOnly', 'url']);
    }
    // Negative control: a quote added to a Catechism cite is reported by name.
    const doctored = { ...CITES, 'ccc-1037': { ...CITES['ccc-1037'], quote: 'any words at all' } };
    expect(referenceOnlyOffenders(doctored, 'ccc')).toEqual(['ccc-1037: a "ccc" cite may not carry a quote']);
  });

  it('Luther is cited by reference only: no Small Catechism cite carries a quote (ACC-03, Pitfall 7)', () => {
    const sc = Object.entries(CITES).filter(([, c]) => c.src === 'sc');
    expect(sc.length).toBeGreaterThan(0);
    expect(referenceOnlyOffenders(CITES, 'sc')).toEqual([]);
    // Negative control: a quote added to a Small Catechism cite is reported by name.
    const doctored = { ...CITES, [sc[0][0]]: { ...sc[0][1], quote: 'my own reason or strength' } };
    expect(referenceOnlyOffenders(doctored, 'sc')).toEqual([`${sc[0][0]}: a "sc" cite may not carry a quote`]);
  });

  it('the Formula of Concord is quoted, and its quotation passes the verifier (V3)', () => {
    const quoted = Object.entries(CITES).filter(([, c]) => c.src === 'fc' && Object.hasOwn(c, 'quote'));
    expect(quoted.length).toBeGreaterThan(0);
    expect(quoteOffenders(ctx)).toEqual([]);
  });

  it('Augustine is quoted only from the NPNF text on CCEL, never an edited copy (QST-10, Pitfall 7)', () => {
    const reg = loaded.registry['aug-pred'];
    expect(new URL(reg.url).hostname).toBe('www.ccel.org');
    expect(reg.edition).toContain('Nicene and Post-Nicene Fathers');
    expect(reg.rights).toBe('public-domain');
    const augustine = Object.entries(CITES).filter(([, c]) => c.src === 'aug-pred' && Object.hasOwn(c, 'quote'));
    expect(augustine.length).toBeGreaterThan(0);
    for (const [id, c] of augustine) expect(matchQuote(c.quote, sectionOf(loaded, 'aug-pred', c.loc).text).ok, id).toBe(true);
    // The card that speaks of Augustine quotes only the NPNF text, the Confession and the Canons, never Aquinas or Calvin.
    const card = QUESTIONS[74];
    const quoted = card.deeper.body.flat().filter((s) => typeof s === 'object' && 'quote' in s).map((s) => CITES[s.quote].src);
    expect(quoted.length).toBeGreaterThan(0);
    for (const src of quoted) expect(['aug-pred', 'wcf', 'dort'], src).toContain(src);
    // Negative control: a changed word, or words from another edition, are reported by cite id.
    const doctored = structuredClone({ cites: CITES });
    doctored.cites['aug-pred-19'].quote = doctored.cites['aug-pred-19'].quote.replace('preparation for grace', 'preparation of grace');
    expect(quoteOffenders({ ...ctx, cites: doctored.cites }).join(' ')).toContain('aug-pred-19');
  });

  it('the Confessions are quoted only from the NPNF text on CCEL, never the edited New Advent wording (ACC-03, Pitfall 7)', () => {
    const reg = loaded.registry['aug-conf'];
    expect(new URL(reg.url).hostname).toBe('www.ccel.org');
    expect(reg.edition).toContain('Nicene and Post-Nicene Fathers');
    expect(reg.rights).toBe('public-domain');
    const conf = Object.entries(CITES).filter(([, c]) => c.src === 'aug-conf' && Object.hasOwn(c, 'quote'));
    expect(conf.length).toBeGreaterThan(0);
    for (const [id, c] of conf) expect(matchQuote(c.quote, sectionOf(loaded, 'aug-conf', c.loc).text).ok, id).toBe(true);
    // The known answer sits in Book X chapter XXIX in the 1886 wording.
    expect(sectionOf(loaded, 'aug-conf', 'X.29').text).toContain('Give what Thou commandest, and command what Thou wilt.');
    // Negative control: the edited New Advent wording is reported by cite id.
    const doctored = structuredClone({ cites: CITES });
    doctored.cites['aug-conf-x-29'].quote = 'Give what You command, and command what You will.';
    expect(quoteOffenders({ ...ctx, cites: doctored.cites }).join(' ')).toContain('aug-conf-x-29');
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

// A check that cannot fail certifies nothing. Each control deep-clones the real context, changes one thing,
// and expects the matching check to return an offender that names the doctored id.
describe('negative controls: every check fails on the mistake it exists to catch', () => {
  const doctor = (change) => {
    // SETUP holds functions, which structuredClone refuses; the checks read only its epigraph.
    const { setup, ...data } = ctx;
    const c = { ...structuredClone(data), setup: { epigraph: structuredClone(setup.epigraph) } };
    change(c);
    return c;
  };
  const names = (list, id) => list.some((line) => line.includes(id));
  const repeat = (word, n) => Array.from({ length: n }, () => word).join(' ');
  const chars = (...codes) => String.fromCharCode(...codes);

  it('V3 catches a one-word change in a quote', () => {
    const c = doctor((x) => (x.cites['wcf-5.3'].quote = x.cites['wcf-5.3'].quote.replace('maketh use of means', 'maketh use of the means')));
    expect(names(quoteOffenders(c), 'wcf-5.3')).toBe(true);
  });

  it('V3 catches a change of capital letters', () => {
    const c = doctor((x) => (x.cites['wcf-5.3'].quote = x.cites['wcf-5.3'].quote.replace('maketh', 'Maketh')));
    expect(names(quoteOffenders(c), 'wcf-5.3')).toBe(true);
  });

  it('V3 catches a quote that is empty or only punctuation (Edge ACC-02 empty)', () => {
    expect(names(quoteOffenders(doctor((x) => (x.cites['wcf-5.3'].quote = ''))), 'wcf-5.3')).toBe(true);
    expect(names(quoteOffenders(doctor((x) => (x.cites['wcf-5.3'].quote = ' ... '))), 'wcf-5.3')).toBe(true);
  });

  it('V3 passes a quote that differs from the source only in typography (Edge ACC-02 encoding)', () => {
    const c = doctor((x) => {
      x.cites['inst-III.20.3'].quote = `It was not so much for his sake as for ours${chars(0x2026)}`;
      x.cites['bsb-acts-27-31'].quote = x.cites['bsb-acts-27-31'].quote.replaceAll('"', chars(0x201c)).replace(/\s+/g, chars(0x00a0));
    });
    expect(quoteOffenders(c)).toEqual([]);
  });

  it('V3 checks two citations of one section each on their own (Edge ACC-01 adjacency)', () => {
    const c = doctor((x) => (x.cites['wcf-5.3-wrong'] = { src: 'wcf', loc: '5.3', quote: 'maketh use of the means' }));
    const list = quoteOffenders(c);
    expect(names(list, 'wcf-5.3-wrong')).toBe(true);
    expect(list.some((line) => line.startsWith('V3 wcf-5.3:'))).toBe(false);
  });

  it('V2 catches a locator that does not exist', () => {
    const c = doctor((x) => (x.cites['wcf-5.3'].loc = '5.99'));
    expect(names(sectionOffenders(c), 'wcf-5.3')).toBe(true);
  });

  it('V2 catches a section with no checkedOn, an empty section and a date in the future', () => {
    expect(names(sectionOffenders(doctor((x) => delete x.extracts.wcf.sections['5.3'].checkedOn)), 'wcf-5.3')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => (x.extracts.wcf.sections['5.3'].text = ''))), 'wcf-5.3')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => (x.extracts.wcf.sections['5.3'].checkedOn = '2099-01-01'))), 'wcf-5.3')).toBe(true);
  });

  it('V1 catches a registry entry with no url, an http url or a short hash', () => {
    expect(names(registryOffenders(doctor((x) => delete x.registry.wcf.url)), 'wcf')).toBe(true);
    expect(names(registryOffenders(doctor((x) => (x.registry.wcf.url = 'http://www.ccel.org/x'))), 'wcf')).toBe(true);
    expect(names(registryOffenders(doctor((x) => (x.registry.inst.rawSha256 = 'abc123'))), 'inst')).toBe(true);
  });

  it('V1 catches a label that no longer matches SOURCES, and a cite with no registry entry', () => {
    expect(names(registryOffenders(doctor((x) => (x.registry.wcf.label = 'Westminster'))), 'wcf')).toBe(true);
    expect(names(registryOffenders(doctor((x) => (x.cites['nosuch-1'] = { src: 'nosuch', loc: '1' }))), 'nosuch-1')).toBe(true);
  });

  it('V4 catches a quote on a source marked copyrighted', () => {
    const c = doctor((x) => (x.registry.inst.rights = 'copyrighted'));
    expect(names(rightsOffenders(c), 'inst-III.20.3')).toBe(true);
  });

  it('V2 refuses stored text on a copyrighted source and a reference-only record on a public-domain one (Pitfall 8)', () => {
    // The Catechism is copyrighted: a section that stores any text, or that is not marked reference only, is an offender.
    expect(names(sectionOffenders(doctor((x) => (x.extracts.ccc.sections['1037'].text = 'any words at all'))), 'ccc-1037')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => delete x.extracts.ccc.sections['1037'].referenceOnly)), 'ccc-1037')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => (x.extracts.ccc.sections['1037'].referenceOnly = 'yes'))), 'ccc-1037')).toBe(true);
    // A reference-only record needs an https address and a note.
    expect(names(sectionOffenders(doctor((x) => delete x.extracts.ccc.sections['1037'].url)), 'ccc-1037')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => (x.extracts.ccc.sections['1037'].url = 'http://example.org/'))), 'ccc-1037')).toBe(true);
    expect(names(sectionOffenders(doctor((x) => (x.extracts.ccc.sections['1037'].note = ' '))), 'ccc-1037')).toBe(true);
    // A public-domain source keeps its text: a reference-only record there is refused.
    const flipped = doctor((x) => {
      x.extracts.wcf.sections['5.3'] = { referenceOnly: true, url: 'https://example.org/', note: 'n', checkedOn: '2026-10-18', flags: [] };
    });
    expect(names(sectionOffenders(flipped), 'wcf-5.3')).toBe(true);
    // The real Catechism record passes.
    expect(sectionOffenders(ctx).filter((l) => l.includes('ccc'))).toEqual([]);
  });

  it('V4 catches a quotation from the Catechism, and V5 catches a Trent registry entry that names another edition', () => {
    expect(names(rightsOffenders(doctor((x) => (x.cites['ccc-1037'].quote = 'any words at all'))), 'ccc-1037')).toBe(true);
    expect(names(editionOffenders(doctor((x) => (x.registry.trent.edition = 'A modern paraphrase'))), 'trent')).toBe(true);
    expect(names(editionOffenders(doctor((x) => (x.registry.ccc.work = 'A study guide'))), 'ccc')).toBe(true);
  });

  it('V5 catches an American-alteration section and a cite of WCF 25.6', () => {
    expect(names(editionOffenders(doctor((x) => x.extracts.wcf.sections['5.3'].flags.push('americanAlteration'))), 'wcf-5.3')).toBe(true);
    expect(names(editionOffenders(doctor((x) => (x.cites['wcf-25.6'] = { src: 'wcf', loc: '25.6' }))), 'wcf-25.6')).toBe(true);
  });

  it('V5 catches a registry that names the wrong edition, and does not pass with no Westminster cite (Edge ACC-03)', () => {
    expect(names(editionOffenders(doctor((x) => (x.registry.wcf.edition = 'American revision of 1789'))), 'wcf')).toBe(true);
    const none = doctor((x) => {
      for (const id of Object.keys(x.cites)) if (x.cites[id].src === 'wcf') delete x.cites[id];
    });
    expect(editionOffenders(none).some((line) => line.includes('no Westminster citation'))).toBe(true);
  });

  it('V5 catches a Heidelberg or Dort registry entry that names another edition (ACC-03)', () => {
    expect(names(editionOffenders(doctor((x) => (x.registry.hc.edition = 'A standalone web page'))), 'hc')).toBe(true);
    expect(names(editionOffenders(doctor((x) => (x.registry.dort.edition = 'The full Latin text'))), 'dort')).toBe(true);
  });

  it('V6 catches a verse block that is only part of the verse', () => {
    const c = doctor((x) => (x.cites['bsb-acts-27-31'].quote = 'But Paul said to the centurion and the soldiers,'));
    expect(names(verseOffenders(c), 'bsb-acts-27-31')).toBe(true);
  });

  it('V7 catches an unknown id and an orphan cite', () => {
    expect(names(segmentOffenders(doctor((x) => x.questions[103].deeper.body[0].push({ cite: 'wcf-9.9' }))), 'wcf-9.9')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => (x.cites.orphan = { src: 'wcf', loc: '3.6' }))), 'orphan')).toBe(true);
  });

  it('V7 catches a quote segment on a cite with no quote, and a cite segment on a quoted cite', () => {
    expect(names(segmentOffenders(doctor((x) => x.questions[103].deeper.body[0].push({ quote: 'wcf-3.6' }))), 'wcf-3.6')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => x.questions[103].deeper.body[0].push({ cite: 'wcf-5.3' }))), 'wcf-5.3')).toBe(true);
  });

  it('V7 catches a double quote, straight or curly, in plain text (Edge QST-10 encoding)', () => {
    expect(names(segmentOffenders(doctor((x) => (x.questions[103].quip = 'He said "hello" once.'))), 'card 103')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => (x.questions[103].answer = `He said ${chars(0x201c)}hello${chars(0x201d)} once.`))), 'card 103')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => x.questions[103].deeper.body[0].push('A "plain" segment'))), 'card 103')).toBe(true);
  });

  it('V7 catches a citation typed into plain text', () => {
    expect(names(segmentOffenders(doctor((x) => (x.questions[103].answer = 'See WCF 5.3 for this.'))), 'card 103')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => (x.questions[103].deeper.discuss = 'Read Acts 27:31 aloud.'))), 'card 103')).toBe(true);
    expect(names(segmentOffenders(doctor((x) => (x.questions[103].quip = 'Calvin, Institutes III.20.3 says so.'))), 'card 103')).toBe(true);
  });

  it('V7 passes ordinary prose that only looks a little like a citation', () => {
    const c = doctor((x) => (x.questions[103].answer = 'The Institutes are long. I think the Confession is shorter. We met at 5:30 for tea.'));
    expect(segmentOffenders(c)).toEqual([]);
  });

  it('V10 catches a changed epigraph sentence and a changed attribution', () => {
    expect(epigraphOffenders(doctor((x) => (x.setup.epigraph.quote = x.setup.epigraph.quote.replace('mirror', 'window')))).length).toBeGreaterThan(0);
    expect(epigraphOffenders(doctor((x) => (x.setup.epigraph.attribution = 'Calvin, Institutes III.21.5'))).length).toBeGreaterThan(0);
    expect(epigraphOffenders(doctor((x) => delete x.cites.epigraph)).length).toBeGreaterThan(0);
  });

  // The one tagged option today: Brother Adam's "No grace needed" is a Named heresy (D-15, D-16).
  const heresy = (x) => x.questions[8].quiz.options[2];
  const tradition = (x) => x.questions[8].quiz.options[1];

  it('V12 reads the real tagged option: Pelagianism on Brother Adam, backed by the Dort quote', () => {
    const o = QUESTIONS[8].quiz.options[2];
    expect([o.tag, o.name, o.nameIn, o.cite]).toEqual(['heresy', 'Pelagianism', 'Pelagius', 'dort-III/IV.10-pelagius']);
    expect(SOURCES.dort.assembly).toBe('synod');
    expect(CITES[o.cite].quote).toBe('the proud heresy of Pelagius');
    expect(tagOffenders(ctx)).toEqual([]);
    // The quote itself is proved word for word against the stored Dort extract by V3.
    expect(matchQuote(CITES[o.cite].quote, sectionOf(loaded, 'dort', 'III/IV.10').text).ok).toBe(true);
    expect(names(quoteOffenders(doctor((x) => (x.cites[o.cite].quote = 'the proud heresy of Arius'))), o.cite)).toBe(true);
  });

  it('V12 reads every real tagged option (plan 06.1-08): six Named heresies on council or synod records, twelve Named errors, each quote proved by V3', () => {
    const tagged = [];
    for (const card of [...Object.values(QUESTIONS), ...POOL]) {
      for (const o of card.quiz?.options ?? []) if (o.tag) tagged.push({ id: card.id, ...o });
    }
    const heresies = tagged.filter((o) => o.tag === 'heresy');
    const errors = tagged.filter((o) => o.tag === 'error');
    expect([heresies.length, errors.length]).toEqual([6, 12]);
    // A Named heresy is only ever Pelagianism today, and every one cites a council or synod record.
    expect(new Set(heresies.map((o) => o.name))).toEqual(new Set(['Pelagianism']));
    for (const o of heresies) expect(['council', 'synod'], o.id).toContain(SOURCES[CITES[o.cite].src].assembly);
    // A Named error cites a source that is no church record, and names a thing its own quote names.
    expect(new Set(errors.map((o) => o.name))).toEqual(new Set(['Author of sin', 'Antinomianism', 'Hyper-Calvinism']));
    for (const o of errors) expect(SOURCES[CITES[o.cite].src].assembly, o.id).toBeUndefined();
    expect(tagOffenders(ctx)).toEqual([]);
    expect(quoteOffenders(ctx)).toEqual([]);
    // The two sources added for the tags are public domain and stored.
    for (const id of ['carthage', 'sh-encyc']) {
      expect(loaded.registry[id].rights).toBe('public-domain');
      expect(new URL(loaded.registry[id].url).hostname).toBe('www.ccel.org');
    }
    expect(SOURCES.carthage.label).not.toMatch(/\d{3}/);
  });

  it('V12 fails a Named heresy that cites anything but a council or synod record', () => {
    const c = doctor((x) => (heresy(x).cite = 'wcf-5.3'));
    expect(names(tagOffenders(c), 'a Named heresy must cite a council or synod record')).toBe(true);
    expect(names(tagOffenders(c), 'card 8 quiz.2')).toBe(true);
    // Dropping the assembly mark from the source fails the same way.
    expect(names(tagOffenders(doctor((x) => delete x.sources.dort.assembly)), 'a Named heresy must cite a council or synod record')).toBe(true);
    expect(tagOffenders(doctor((x) => (x.sources.dort.assembly = 'council')))).toEqual([]);
  });

  it('V12 fails a Named error whose cited quote does not contain the name it shows, and passes one that does', () => {
    const named = (name, nameIn) => doctor((x) => {
      const o = heresy(x);
      o.tag = 'error';
      o.name = name;
      o.cite = 'wcf-5.3';
      if (nameIn === undefined) delete o.nameIn;
      else o.nameIn = nameIn;
    });
    expect(names(tagOffenders(named('Fatalism')), 'does not contain "Fatalism"')).toBe(true);
    expect(names(tagOffenders(named('Fatalism', 'Means Not Needed')), 'does not contain "Means Not Needed"')).toBe(true);
    // The name the source uses decides: the shown name need not appear in the quote when nameIn does.
    expect(tagOffenders(named('Means not needed', 'MAKETH USE OF MEANS'))).toEqual([]);
    expect(tagOffenders(named('maketh use of means'))).toEqual([]);
  });

  it('V12 fails a tagged option with no name, no cite, an unknown cite, a cite without a quote, or a tag that is not heresy or error', () => {
    expect(names(tagOffenders(doctor((x) => delete heresy(x).name)), 'a Named heresy needs a name')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (heresy(x).name = '  '))), 'a Named heresy needs a name')).toBe(true);
    expect(names(tagOffenders(doctor((x) => delete heresy(x).cite)), 'a Named heresy needs a cite')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (heresy(x).cite = 'no-such-cite'))), 'cite "no-such-cite" does not exist')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (heresy(x).cite = 'dort-III/IV.10'))), 'has no quote')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (heresy(x).tag = 'schism'))), 'tag "schism" is not heresy or error')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (heresy(x).nameIn = ''))), 'nameIn must be a non-empty string')).toBe(true);
  });

  it('V12 fails a tag on a tradition option or on the right answer, and a name or cite with no tag', () => {
    expect(names(tagOffenders(doctor((x) => (tradition(x).tag = 'heresy'))), 'a tradition option may not carry tag')).toBe(true);
    expect(names(tagOffenders(doctor((x) => Object.assign(tradition(x), { tag: 'error', name: 'Arminianism', cite: 'remon-4-resist' }))), 'a tradition option may not carry tag, name, cite')).toBe(true);
    expect(names(tagOffenders(doctor((x) => (x.questions[8].quiz.options[0].tag = 'heresy'))), 'the right answer may not carry tag')).toBe(true);
    expect(names(tagOffenders(doctor((x) => delete heresy(x).tag)), 'name, nameIn, cite without a tag')).toBe(true);
  });

  it('V12 cannot pass by reading nothing', () => {
    const noCards = doctor((x) => {
      x.questions = {};
      x.pool = [];
    });
    expect(names(tagOffenders(noCards), 'there is no quiz option to read')).toBe(true);
    const noTags = doctor((x) => {
      for (const card of [...Object.values(x.questions), ...x.pool]) {
        for (const o of card.quiz?.options ?? []) for (const f of ['tag', 'name', 'nameIn', 'cite']) delete o[f];
      }
    });
    expect(names(tagOffenders(noTags), 'no tagged option was checked')).toBe(true);
  });

  it('V7 counts an option cite as a use, so the tag record is never an orphan', () => {
    expect(segmentOffenders(ctx)).toEqual([]);
    // sh-antinomianism-law is used by exactly one option (the plan 06.1-08 table), so removing that cite orphans it.
    const c = doctor((x) => {
      for (const card of [...Object.values(x.questions), ...x.pool]) {
        for (const o of card.quiz?.options ?? []) if (o.cite === 'sh-antinomianism-law') delete o.cite;
      }
    });
    expect(names(segmentOffenders(c), 'V7 sh-antinomianism-law: orphan cite')).toBe(true);
  });

  it('every check fails on empty input (Edge ACC-01 empty)', () => {
    expect(registryOffenders(doctor((x) => (x.registry = {}))).length).toBeGreaterThan(0);
    expect(sectionOffenders(doctor((x) => (x.extracts = {}))).length).toBeGreaterThan(0);
    const noCites = doctor((x) => (x.cites = {}));
    for (const check of [registryOffenders, sectionOffenders, quoteOffenders]) expect(check(noCites).length, check.name).toBeGreaterThan(0);
    const noCards = doctor((x) => {
      x.questions = {};
      x.pool = [];
    });
    expect(segmentOffenders(noCards).length).toBeGreaterThan(0);
    expect(verseOffenders(noCards).length).toBeGreaterThan(0);
    expect(tagOffenders(noCards).length).toBeGreaterThan(0);
  });

  it('V8 reports a quote longer than 40 words but exempts the verse block', () => {
    const long = repeat('word', 41);
    expect(names(lengthOffenders(doctor((x) => (x.cites['wcf-5.3'].quote = long))), 'wcf-5.3')).toBe(true);
    expect(lengthOffenders(doctor((x) => (x.cites['wcf-5.3'].quote = repeat('word', 40))))).toEqual([]);
    expect(lengthOffenders(doctor((x) => (x.cites['bsb-acts-27-31'].quote = repeat('word', 60))))).toEqual([]);
  });

  it('V9 reports a misattributed saying anywhere on a card or in a quote', () => {
    expect(BANNED_QUOTES.length).toBeGreaterThanOrEqual(11);
    expect(names(misattributionOffenders(doctor((x) => (x.questions[103].quip = 'Luther said: Here I stand!'))), 'card 103')).toBe(true);
    expect(names(misattributionOffenders(doctor((x) => x.questions[103].deeper.body[0].push('Sin boldly, he said.'))), 'card 103')).toBe(true);
    expect(names(misattributionOffenders(doctor((x) => (x.cites['wcf-5.3'].quote = 'Pray as if everything depended on God'))), 'wcf-5.3')).toBe(true);
    expect(misattributionOffenders(ctx, [`He said ${chars(0x201c)}I can do no other${chars(0x201d)}`]).length).toBeGreaterThan(0);
  });

  it('V9 reports a misattributed saying hidden in a nested copy string', () => {
    const nested = collectStrings({ named: { 42: { name: 'Martin Luther', desc: 'Here I stand. Sola fide.' } }, list: [['Plain.', ['I can do no other']]], fn: () => 'Sin boldly' });
    expect(nested).toEqual(['Martin Luther', 'Here I stand. Sola fide.', 'Plain.', 'I can do no other']);
    const list = misattributionOffenders(ctx, nested);
    expect(list.some((line) => line.includes('here i stand'))).toBe(true);
    expect(list.some((line) => line.includes('i can do no other'))).toBe(true);
  });

  it('V9 cannot pass by reading nothing (Edge QST-10 empty)', () => {
    const c = doctor((x) => (x.questions[999] = {}));
    expect(names(misattributionOffenders(c), 'card 999')).toBe(true);
    const noCards = doctor((x) => {
      x.questions = {};
      x.pool = [];
    });
    expect(misattributionOffenders(noCards).length).toBeGreaterThan(0);
  });
});

describe('negative controls: V6, V7 and V9 read a pool record, its quiz notes and its option strings', () => {
  // A test-local pool record built from card 103 with a quiz; no fake record is added to QUESTIONS or POOL.
  const quizClone = () => {
    const card = structuredClone(QUESTIONS[103]);
    card.id = 'pool.test-clone';
    card.quiz = {
      options: [
        { text: 'Yes. Prayer is one of the ways God carries out his plan.' },
        {
          text: 'No. If God has decided everything, praying changes nothing.',
          kind: 'error',
          label: 'Fatalism',
          note: ['Fatalism says what will be will be, whatever anyone does. The Confession teaches that God ordains the means as well as the end ', { cite: 'wcf-3.6' }, '.'],
        },
        {
          text: 'God answers prayer because he waits to see who will ask.',
          kind: 'tradition',
          tradition: 'arminian',
          note: ['This is the view of the Remonstrants, who set out their teaching on grace in ', { cite: 'remon-4' }, '.'],
        },
      ],
    };
    return card;
  };
  const withPool = (edit, cites = CITES) => {
    const card = quizClone();
    edit(card);
    return { ...ctx, cites, pool: [...POOL, card] };
  };
  const text = (list) => list.join('\n');

  it('the clean clone passes V6, V7 and V9', () => {
    const c = withPool(() => {});
    expect(verseOffenders(c)).toEqual([]);
    expect(segmentOffenders(c)).toEqual([]);
    expect(misattributionOffenders(c)).toEqual([]);
  });

  it('V7 reports a typed citation in an option text', () => {
    for (const typed of ['Yes, see WCF 3.1 for that.', 'Yes, as John 3:16 says.']) {
      const list = segmentOffenders(withPool((c) => (c.quiz.options[0].text = typed)));
      expect(text(list), typed).toContain('V7 card pool.test-clone: quiz.0.text holds a typed citation; use a { cite } segment');
    }
  });

  it('V7 reports a typed citation in an error label and in a note string', () => {
    expect(text(segmentOffenders(withPool((c) => (c.quiz.options[1].label = 'WCF 3.1'))))).toContain('V7 card pool.test-clone: quiz.1.label holds a typed citation');
    const list = segmentOffenders(withPool((c) => (c.quiz.options[2].note = ['See John 3:16 here ', { cite: 'remon-4' }, '.'])));
    expect(text(list)).toContain('V7 card pool.test-clone: quiz.2.note.0 holds a typed citation');
  });

  it('V7 reports a double quote in a note string and in an option text', () => {
    const note = segmentOffenders(withPool((c) => (c.quiz.options[1].note = ['They say "never" about this ', { cite: 'wcf-3.6' }, '.'])));
    expect(text(note)).toContain('V7 card pool.test-clone: quiz.1.note.0 holds a double quote');
    const option = segmentOffenders(withPool((c) => (c.quiz.options[0].text = 'Yes, "always" pray.')));
    expect(text(option)).toContain('V7 card pool.test-clone: quiz.0.text holds a double quote');
  });

  it('V7 reports a { quote } segment in a note whose cite has no quote', () => {
    const list = segmentOffenders(withPool((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { quote: 'wcf-3.6' }, '.'])));
    expect(text(list)).toContain('V7 wcf-3.6: card pool.test-clone quiz.1.note.1 is a quote segment but the cite has no quote');
  });

  it('V7 reports a cite segment in a note whose cite carries a quote, and a note cite that does not exist', () => {
    const quoted = segmentOffenders(withPool((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { cite: 'wcf-5.3' }, '.'])));
    expect(text(quoted)).toContain('V7 wcf-5.3: card pool.test-clone quiz.1.note.1 is a cite segment but the cite carries a quote');
    const missing = segmentOffenders(withPool((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { cite: 'wcf-9.9' }, '.'])));
    expect(text(missing)).toContain('V7 wcf-9.9: card pool.test-clone quiz.1.note.1 names a cite that does not exist');
  });

  it('V7 reads the pool record, so a typed citation in its question is reported with the pool id', () => {
    const list = segmentOffenders(withPool((c) => (c.question = 'What does WCF 3.1 say about prayer?')));
    expect(text(list)).toContain('V7 card pool.test-clone: question holds a typed citation');
  });

  it('a cite used only by a clone note is not reported as an orphan, and the same cite unused is', () => {
    const cites = { ...CITES, 'wcf-only-in-a-note': { src: 'wcf', loc: '3.6' } };
    const unused = segmentOffenders(withPool(() => {}, cites));
    expect(text(unused)).toContain('V7 wcf-only-in-a-note: orphan cite, no card uses it');
    const used = segmentOffenders(withPool((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { cite: 'wcf-only-in-a-note' }, '.']), cites));
    expect(text(used)).not.toContain('wcf-only-in-a-note');
    expect(used).toEqual([]);
  });

  it('V6 reads the verse block of a pool record', () => {
    expect(text(verseOffenders(withPool((c) => (c.deeper.verse = 'wcf-9.9'))))).toContain('V6 wcf-9.9: card pool.test-clone names a verse cite that does not exist');
    expect(text(verseOffenders(withPool((c) => (c.deeper.verse = 'wcf-5.3'))))).toContain('V6 wcf-5.3: the verse block must come from the BSB');
  });

  it('V9 reports a banned saying in an option text, an error label and a note string', () => {
    const option = misattributionOffenders(withPool((c) => (c.quiz.options[0].text = 'Here I stand, and I pray.')));
    expect(text(option)).toContain('V9 card pool.test-clone: quiz.0.text holds "here i stand"');
    const label = misattributionOffenders(withPool((c) => (c.quiz.options[1].label = 'Sin boldly')));
    expect(text(label)).toContain('V9 card pool.test-clone: quiz.1.label holds "sin boldly"');
    const note = misattributionOffenders(withPool((c) => (c.quiz.options[2].note = ['Some say whoever drinks beer prays well ', { cite: 'remon-4' }, '.'])));
    expect(text(note)).toContain('V9 card pool.test-clone: quiz.2.note.0 holds "whoever drinks beer"');
  });

  it('V9 cannot pass by reading nothing on a pool-only context', () => {
    const c = { ...ctx, questions: {}, pool: [{ id: 'pool.empty' }] };
    expect(text(misattributionOffenders(c))).toContain('V9 card pool.empty: no text was read from this card');
  });
});

describe('V11 anchorOffenders catches an anchor that points at nothing', () => {
  const entry = (...anchors) => ({ 'x.line': { anchors, why: 'test' } });

  it('passes each recognised shape when its section is extracted', () => {
    const anchors = entry('WCF 3.5', 'Dort III/IV.3', 'Dort II.8', 'Calvin, Institutes III.24.5 (Beveridge 1845)', 'Remonstrance Art. V', 'Dort, the five heads of doctrine');
    expect(anchorOffenders(anchors, loaded)).toEqual([]);
  });

  it('reports an anchor string it cannot read', () => {
    const list = anchorOffenders(entry('Westminster Confession, chapter 3'), loaded);
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('x.line');
    expect(list[0]).toContain('not a recognised source');
  });

  it('reports a recognised anchor whose section was never extracted', () => {
    const list = anchorOffenders(entry('WCF 99.9', 'Dort V.99', 'Remonstrance Art. VI'), loaded);
    expect(list.filter((l) => l.includes('not in the stored extracts'))).toHaveLength(2);
    expect(list.filter((l) => l.includes('not a recognised source'))).toHaveLength(1);
  });

  it('reports a work anchor with no registry entry or no extract', () => {
    const noRegistry = { registry: {}, extracts: loaded.extracts };
    expect(anchorOffenders(entry('Dort, the five heads of doctrine'), noRegistry).some((l) => l.includes('no registry entry'))).toBe(true);
    const noExtract = { registry: loaded.registry, extracts: {} };
    expect(anchorOffenders(entry('Dort, the five heads of doctrine'), noExtract).some((l) => l.includes('no stored extract'))).toBe(true);
  });

  it('reports a section that exists but holds no text', () => {
    const blank = structuredClone(loaded);
    blank.extracts.wcf.sections['3.5'].text = '';
    expect(anchorOffenders(entry('WCF 3.5'), blank).some((l) => l.includes('has no text'))).toBe(true);
  });

  it('cannot pass by reading nothing', () => {
    expect(anchorOffenders({}, loaded).length).toBeGreaterThan(0);
    expect(anchorOffenders(undefined, loaded).length).toBeGreaterThan(0);
    expect(anchorOffenders({ 'x.line': { anchors: [], why: 'plain: nothing' } }, loaded).length).toBeGreaterThan(0);
    expect(anchorOffenders({ 'x.line': { why: 'no list' } }, loaded).some((l) => l.includes('no anchors list'))).toBe(true);
  });

  it('the anchor parser reads the shapes the fetch script requests', () => {
    expect(parseAnchor('WCF 17.1')).toEqual({ src: 'wcf', loc: '17.1' });
    expect(parseAnchor('Dort III/IV.16')).toEqual({ src: 'dort', loc: 'III/IV.16' });
    expect(parseAnchor('Calvin, Institutes III.24.5 (Beveridge 1845)')).toEqual({ src: 'inst', loc: 'III.24.5' });
    expect(parseAnchor('Remonstrance Art. IV')).toEqual({ src: 'remon', loc: 'Art. IV' });
    expect(parseAnchor('Dort, the five heads of doctrine')).toEqual({ work: 'dort' });
    expect(parseAnchor('Remonstrance Art. VI')).toBeNull();
    expect(parseAnchor('WCF 3')).toBeNull();
    expect(parseAnchor(42)).toBeNull();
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

// ─── ACC-01 for the verse stores and the difference-note phrases (Phase 7, plan 07-13) ───
// Every verse a card can show, in each of the three translations, and every phrase a difference note quotes, has a
// verification record: the store's meta (edition, source URL, retrieved date) plus its scripts/verses/crosscheck.json
// entry (second source, checked date, and a hash for that reference). A missing piece fails this test, and so the CI
// build that runs npm test. Failure messages name the translation and the reference only, never verse text.

const VERSE_STORES = { bsb: { meta: bsbMeta, verses: bsbVerses }, kjv: { meta: kjvMeta, verses: kjvVerses }, net: { meta: netMeta, verses: netVerses } };
const CROSSCHECK = JSON.parse(readFileSync(ROOT + 'scripts/verses/crosscheck.json', 'utf8'));
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const filled = (v) => typeof v === 'string' && v.trim().length > 0;

// The scripture references the cards can show: every record whose source is the BSB reference list.
const SHOWN_REFS = [...new Set(Object.values(CITES).filter((c) => c.src === 'bsb').map((c) => c.loc))].sort();

// Reports, by translation and reference, each missing piece of a verification record. stores holds each translation's
// meta and verses, crosscheck is the parsed cross-check file, refs are the references to check, notes are the
// difference notes (ref, groups of phrase and abbreviations), today is a YYYY-MM-DD date.
function verificationOffenders({ stores, crosscheck, refs, notes, ids, abbrToId, today }) {
  const out = [];
  for (const id of ids) {
    const store = stores[id];
    const meta = store?.meta;
    for (const field of ['edition', 'url', 'source']) if (!filled(meta?.[field])) out.push(`${id}: meta ${field} is missing`);
    if (!DATE.test(meta?.retrievedAt ?? '')) out.push(`${id}: meta retrievedAt is missing or not a date`);
    else if (meta.retrievedAt > today) out.push(`${id}: meta retrievedAt is in the future`);
    const entry = crosscheck?.[id];
    for (const field of ['source', 'url']) if (!filled(entry?.[field])) out.push(`${id}: cross-check ${field} is missing`);
    if (!DATE.test(entry?.checkedOn ?? '')) out.push(`${id}: cross-check checkedOn is missing or not a date`);
    else if (entry.checkedOn > today) out.push(`${id}: cross-check checkedOn is in the future`);
  }
  const recordOf = (id, ref) => {
    const missing = [];
    if (!Object.hasOwn(stores[id]?.verses ?? {}, ref)) missing.push('stored text');
    if (!/^[0-9a-f]{64}$/.test(crosscheck?.[id]?.hashes?.[ref] ?? '')) missing.push('cross-check hash');
    return missing;
  };
  for (const id of ids) for (const ref of refs) for (const m of recordOf(id, ref)) out.push(`${id} ${ref}: ${m} is missing`);
  for (const n of notes) {
    for (const g of n.groups) {
      for (const abbr of g.abbrs) {
        const id = abbrToId[abbr];
        if (id === undefined) {
          out.push(`${n.ref}: ${abbr} is not a translation`);
          continue;
        }
        for (const m of recordOf(id, n.ref)) out.push(`${id} ${n.ref}: ${m} is missing for a difference-note phrase`);
        const text = stores[id]?.verses?.[n.ref];
        if (typeof text === 'string' && !text.toLowerCase().includes(g.phrase.toLowerCase())) out.push(`${id} ${n.ref}: a difference-note phrase is not in the stored verse`);
      }
    }
  }
  return out.sort();
}

describe('every verse the cards can show and every difference-note phrase has a verification record (ACC-01)', () => {
  const real = {
    stores: VERSE_STORES,
    crosscheck: CROSSCHECK,
    refs: SHOWN_REFS,
    notes: copy.DIFFERENCES.notes,
    ids: TRANSLATION_IDS,
    abbrToId: Object.fromEntries(TRANSLATION_IDS.map((id) => [TRANSLATIONS[id].abbr, id])),
    today: TODAY,
  };

  it('store meta plus cross-check entry: edition, source URL, retrieved date, second source, checked date and a hash for every reference', () => {
    expect(SHOWN_REFS.length).toBeGreaterThan(20);
    expect(copy.DIFFERENCES.notes).toHaveLength(3);
    expect(verificationOffenders(real)).toEqual([]);
  });

  it('a note whose reference is in no store is reported, by translation and reference only', () => {
    const notes = [{ ref: 'Jude 99:99', groups: [{ phrase: 'x', abbrs: ['BSB', 'KJV', 'NET'] }], why: 'x' }];
    expect(verificationOffenders({ ...real, notes })).toEqual([
      'bsb Jude 99:99: cross-check hash is missing for a difference-note phrase',
      'bsb Jude 99:99: stored text is missing for a difference-note phrase',
      'kjv Jude 99:99: cross-check hash is missing for a difference-note phrase',
      'kjv Jude 99:99: stored text is missing for a difference-note phrase',
      'net Jude 99:99: cross-check hash is missing for a difference-note phrase',
      'net Jude 99:99: stored text is missing for a difference-note phrase',
    ]);
  });

  it('a meta with an empty edition is reported, by translation only', () => {
    const stores = { ...VERSE_STORES, net: { ...VERSE_STORES.net, meta: { ...VERSE_STORES.net.meta, edition: '' } } };
    expect(verificationOffenders({ ...real, stores })).toEqual(['net: meta edition is missing']);
  });

  it('a missing cross-check entry, a future date and a dropped hash are each reported', () => {
    const noKjv = Object.fromEntries(Object.entries(CROSSCHECK).filter(([id]) => id !== 'kjv'));
    expect(verificationOffenders({ ...real, crosscheck: noKjv }).filter((m) => m.startsWith('kjv: '))).toEqual(['kjv: cross-check checkedOn is missing or not a date', 'kjv: cross-check source is missing', 'kjv: cross-check url is missing']);
    expect(verificationOffenders({ ...real, today: '2000-01-01' }).length).toBeGreaterThan(0);
    const hashes = { ...CROSSCHECK.bsb.hashes };
    delete hashes['Acts 13:48'];
    const dropped = { ...CROSSCHECK, bsb: { ...CROSSCHECK.bsb, hashes } };
    expect(verificationOffenders({ ...real, crosscheck: dropped })).toEqual(['bsb Acts 13:48: cross-check hash is missing', 'bsb Acts 13:48: cross-check hash is missing for a difference-note phrase']);
  });

  it('a phrase that is not in the stored verse is reported by translation and reference, never printing the verse', () => {
    const notes = [{ ref: 'Acts 13:48', groups: [{ phrase: 'foreordained', abbrs: ['KJV'] }], why: 'x' }];
    expect(verificationOffenders({ ...real, notes })).toEqual(['kjv Acts 13:48: a difference-note phrase is not in the stored verse']);
  });
});

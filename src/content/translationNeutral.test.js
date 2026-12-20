import { describe, it, expect } from 'vitest';
import { QUESTIONS, POOL, CITES } from './questions.js';
import { TRANSLATION_IDS, verseText } from './translations.js';

/* Translation-neutral card prose (Phase 7, BIB-06, D-12).
   A card's plain answers must mean the same thing whichever translation the player picked, so the authored prose of a
   card may not reuse a run of five words that exactly one translation (BSB, KJV or NET) uses for a verse the card
   cites or shows. A run that two or three translations share is ordinary English and is allowed, and so is a run made
   only of stop words. The check reads the stored verse text through verseText, the same words a player sees.
   The report names the card, the field, the run, the translation and the reference; it prints no verse. */

const N = 5;

// Words that carry no wording of their own. A run made only of these never counts.
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'nor', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'from', 'as', 'into',
  'is', 'are', 'was', 'were', 'be', 'been', 'it', 'its', 'that', 'this', 'these', 'those', 'he', 'she', 'they', 'we',
  'you', 'i', 'him', 'her', 'them', 'us', 'his', 'their', 'our', 'your', 'my', 'who', 'whom', 'which', 'not', 'so',
  'if', 'then', 'than', 'there', 'all', 'will', 'shall', 'have', 'has', 'had', 'do', 'does', 'did', 'also', 'no',
]);

// Each entry names a card, the run and a reason. Empty on purpose: every flagged sentence was rewritten instead.
// A stale entry (one that matches no offender) fails the test below.
const EXCEPTIONS = [];

// The prose fields of a card: leaf keys whose strings a player reads. Ids, tags, kinds and cite ids are never read.
const PROSE_KEYS = new Set(['question', 'quip', 'answer', 'body', 'discuss', 'text', 'note', 'label', 'name']);

function normalise(s) {
  return String(s)
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[^a-z0-9']+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function runsOf(wordList) {
  const runs = [];
  for (let i = 0; i + N <= wordList.length; i++) runs.push(wordList.slice(i, i + N));
  return runs;
}

// Every authored string of a card with its field path. Segments that are { cite } or { quote } objects carry ids, not prose.
function proseStrings(card) {
  const out = [];
  const walk = (value, path, inProse) => {
    if (typeof value === 'string') {
      if (inProse) out.push({ path, text: value });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}[${i}]`, inProse));
      return;
    }
    if (value && typeof value === 'object') {
      if ('cite' in value && Object.keys(value).length === 1) return;
      if ('quote' in value && Object.keys(value).length === 1) return;
      for (const [k, v] of Object.entries(value)) {
        walk(v, path ? `${path}.${k}` : k, inProse || PROSE_KEYS.has(k));
      }
    }
  };
  walk(card, '', false);
  return out;
}

// The scripture references a card cites or shows: segment ids, the verse block and any option cite whose record is a BSB reference.
function scriptureLocs(card, cites) {
  const ids = new Set();
  const walk = (value, key) => {
    if (typeof value === 'string') {
      if (key === 'verse' || key === 'cite') ids.add(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v) => walk(v, key));
      return;
    }
    if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        if ((k === 'cite' || k === 'quote') && typeof v === 'string') ids.add(v);
        else walk(v, k);
      }
    }
  };
  walk(card, '');
  return [...ids].map((id) => cites[id]).filter((rec) => rec && rec.src === 'bsb').map((rec) => rec.loc);
}

// Offenders of one card: [{ card, path, run, translation, loc }]. Runs made only of stop words are skipped.
function echoOffenders(card, cites) {
  const locs = [...new Set(scriptureLocs(card, cites))];
  const grams = locs.map((loc) => ({
    loc,
    sets: TRANSLATION_IDS.map((id) => {
      const text = verseText(id, loc);
      return { id, set: new Set(text ? runsOf(normalise(text)).map((r) => r.join(' ')) : []) };
    }),
  }));
  const found = [];
  const seen = new Set();
  for (const { path, text } of proseStrings(card)) {
    for (const run of runsOf(normalise(text))) {
      if (run.every((w) => STOP_WORDS.has(w))) continue;
      const key = run.join(' ');
      for (const { loc, sets } of grams) {
        const owners = sets.filter((s) => s.set.has(key));
        if (owners.length !== 1) continue;
        const tag = `${path}|${key}|${loc}`;
        if (seen.has(tag)) continue;
        seen.add(tag);
        found.push({ card: card.id, path, run: key, translation: owners[0].id, loc });
      }
    }
  }
  return found;
}

function unexcused(offenders) {
  return offenders.filter((o) => !EXCEPTIONS.some((e) => e.card === o.card && o.run.includes(e.run)));
}

const fixed = Object.values(QUESTIONS);

describe('fixed cards read the same in every translation (BIB-06, D-12)', () => {
  fixed.forEach((card) => {
    it(`${card.id} shares no five-word run with exactly one translation`, () => {
      const offenders = unexcused(echoOffenders(card, CITES));
      expect(offenders.map((o) => `${o.card} ${o.path}: "${o.run}" (${o.translation}, ${o.loc})`)).toEqual([]);
    });
  });

  it('every exception names a card, a run and a reason, and none is stale', () => {
    const all = [...fixed, ...POOL].flatMap((c) => echoOffenders(c, CITES));
    EXCEPTIONS.forEach((e) => {
      expect(typeof e.card).toBe('string');
      expect(typeof e.run).toBe('string');
      expect(typeof e.reason === 'string' && e.reason.length > 0, `${e.card} needs a reason`).toBe(true);
      expect(all.some((o) => o.card === e.card && o.run.includes(e.run)), `stale exception ${e.card}: ${e.run}`).toBe(true);
    });
    expect(EXCEPTIONS.length).toBeLessThanOrEqual(5);
  });
});

describe('pool cards read the same in every translation (BIB-06, D-12)', () => {
  POOL.forEach((card) => {
    it(`${card.id} shares no five-word run with exactly one translation`, () => {
      const offenders = unexcused(echoOffenders(card, CITES));
      expect(offenders.map((o) => `${o.card} ${o.path}: "${o.run}" (${o.translation}, ${o.loc})`)).toEqual([]);
    });
  });
});

describe('the echo check itself', () => {
  const cites = { acts: { src: 'bsb', loc: 'Acts 13:48' } };

  it('reports a doctored card whose prose copies one translation', () => {
    const card = {
      id: 'doctored.one',
      answer: 'Luke says that all who were appointed for eternal life believed.',
      deeper: { body: [['Plain words. ', { cite: 'acts' }, '.']], verse: 'acts' },
    };
    const found = echoOffenders(card, cites);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((o) => o.card === 'doctored.one' && o.path === 'answer' && o.loc === 'Acts 13:48')).toBe(true);
    expect(found.some((o) => o.translation === 'bsb')).toBe(true);
  });

  it('allows a run that two or more translations share and a run of stop words only', () => {
    const card = { id: 'doctored.two', answer: 'and the word of the Lord and all of it.', deeper: { verse: 'acts' } };
    expect(echoOffenders(card, cites)).toEqual([]);
  });

  it('reads no prose from ids, tags or cite segments', () => {
    const card = { id: 'doctored.three', tone: 'all who were appointed for eternal life', deeper: { body: [[{ cite: 'acts' }]], verse: 'acts' } };
    expect(echoOffenders(card, cites)).toEqual([]);
  });
});

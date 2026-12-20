import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { QuestionView } from '../QuestionCard.jsx';
import { QUESTIONS, POOL, CITES } from './questions.js';
import { DIFFERENCES } from './copy.js';
import { TRANSLATION_IDS, TRANSLATIONS, verseText } from './translations.js';
import { BANNED_PHRASES, STATUS_WORDS, normalize } from '../test-utils/bannedPhrases.js';
import { gradeRounded, READABILITY_MAX } from '../test-utils/readability.js';

/* "Where translations differ" (Phase 7, BIB-06, D-10, D-11, D-21).
   Each difference note names the phrase that BSB, KJV and NET use for one key word of a verse. The claim is checkable, so
   this test proves every phrase against the verse text that ships in the stores: a phrase that is not in the stored verse
   fails the build, and the fix is to correct the stored text or the note, never to relax this test.
   Failure messages name the reference, the translation id and the phrase only. They never print a verse. */

const ABBR_TO_ID = Object.fromEntries(TRANSLATION_IDS.map((id) => [TRANSLATIONS[id].abbr, id]));
const ABBRS = TRANSLATION_IDS.map((id) => TRANSLATIONS[id].abbr);

// Reports, by reference, translation id and phrase only, every group that cannot be proved against the stores.
function phraseOffenders(notes) {
  const out = [];
  for (const note of notes) {
    for (const g of note.groups) {
      for (const abbr of g.abbrs) {
        const id = ABBR_TO_ID[abbr];
        if (id === undefined) {
          out.push(`${note.ref}: "${abbr}" is not a translation in the registry`);
          continue;
        }
        const text = verseText(id, note.ref);
        if (text === null) out.push(`${note.ref}: ${id} has no stored text`);
        else if (!text.toLowerCase().includes(g.phrase.toLowerCase())) out.push(`${note.ref}: "${g.phrase}" is not in the ${id} text`);
      }
    }
  }
  return out;
}

describe('the Acts 13:48 note (BIB-06, D-10)', () => {
  const note = DIFFERENCES.notes.find((n) => n.ref === 'Acts 13:48');

  it('exists and reads exactly as approved, with the linked designation after the NET group', () => {
    expect(note).toBeDefined();
    expect(DIFFERENCES.line(note)).toBe('Acts 13:48: "appointed" in BSB and NET (NET); "ordained" in KJV.');
  });

  it('maps every abbreviation to a registry id and partitions the three ids', () => {
    const ids = note.groups.flatMap((g) => g.abbrs.map((a) => ABBR_TO_ID[a]));
    expect(ids.every((id) => id !== undefined)).toBe(true);
    expect([...ids].sort()).toEqual([...TRANSLATION_IDS].sort());
  });

  it('each phrase is in the stored verse of every member', () => {
    expect(phraseOffenders([note])).toEqual([]);
  });
});

describe('the phrase check can fail (doctored note)', () => {
  it('reports a phrase that is not in the stored verse, by reference, translation and phrase only', () => {
    const bad = { ref: 'Acts 13:48', groups: [{ phrase: 'foreordained', abbrs: ['BSB', 'KJV'] }, { phrase: 'ordained', abbrs: ['NET'] }] };
    expect(phraseOffenders([bad])).toEqual([
      'Acts 13:48: "foreordained" is not in the bsb text',
      'Acts 13:48: "foreordained" is not in the kjv text',
      'Acts 13:48: "ordained" is not in the net text',
    ]);
  });
});

// ─── Task 2: all three notes, on every card that uses their verse and nowhere else ───

const NOOP = () => {};
const REFS = ['Acts 13:48', 'Romans 9:22', '1 Timothy 2:4'];
const NOTES = DIFFERENCES.notes;

// Every real card, found from the content: fixed cards by space, pool cards by id.
const CARDS = [...Object.entries(QUESTIONS).map(([at, card]) => ({ name: 'space ' + at, at: Number(at), card, kind: 'fixed' })), ...POOL.map((card, i) => ({ name: card.id, at: i, card, kind: 'pool' }))];

// The scripture references a card's Go deeper cites or shows, read from the content and not from the component.
function deeperRefs(card) {
  const refs = new Set();
  const take = (id) => {
    if (CITES[id] && CITES[id].src === 'bsb') refs.add(CITES[id].loc);
  };
  const walk = (list) => list.forEach((para) => para.forEach((seg) => typeof seg === 'object' && take(seg.quote ?? seg.cite)));
  walk(card.deeper.body);
  if (card.compare) walk(card.compare.body);
  take(card.deeper.verse);
  return refs;
}

const render = (c, translation) =>
  renderToString(createElement(QuestionView, { at: c.at, card: c.card, kind: c.kind, translation, revealed: true, deeperOpen: true, again: false, shortcut: false, onReveal: NOOP, onToggleDeeper: NOOP, onContinue: NOOP }));

const diffRefsIn = (html) => [...html.matchAll(/data-diff-note="([^"]*)"/g)].map((m) => m[1].replace(/&#x27;|&#39;/g, "'"));

describe('every card that cites or shows one of the three verses renders exactly that note (BIB-06, E4 populated and empty)', () => {
  it('has the three notes in the order Acts 13:48, Romans 9:22, 1 Timothy 2:4', () => {
    expect(NOTES.map((n) => n.ref)).toEqual(REFS);
  });

  it.each(REFS)('%s: at least one card uses it, and each such card renders its note in every translation', (ref) => {
    const users = CARDS.filter((c) => deeperRefs(c.card).has(ref));
    expect(users.length).toBeGreaterThan(0);
    for (const c of users) {
      for (const id of TRANSLATION_IDS) expect(diffRefsIn(render(c, id)), `${c.name} in ${id}`).toContain(ref);
    }
  });

  it('a card renders one note per verse it uses, in the notes order, and the block is identical in every translation', () => {
    for (const c of CARDS) {
      const want = REFS.filter((r) => deeperRefs(c.card).has(r));
      const blocks = TRANSLATION_IDS.map((id) => {
        const html = render(c, id);
        expect(diffRefsIn(html), `${c.name} in ${id}`).toEqual(want);
        return want.map((r) => {
          const at = html.indexOf('data-diff-note="' + r + '"');
          return html.slice(at, html.indexOf('</div>', at));
        });
      });
      expect(blocks[1], c.name).toEqual(blocks[0]);
      expect(blocks[2], c.name).toEqual(blocks[0]);
    }
  });

  it('a card that uses none of the three verses renders no difference block, no heading and no border for it', () => {
    const none = CARDS.filter((c) => deeperRefs(c.card).size > 0 && REFS.every((r) => !deeperRefs(c.card).has(r)));
    expect(none.length).toBeGreaterThan(0);
    for (const c of none) {
      for (const id of TRANSLATION_IDS) {
        const html = render(c, id);
        expect(html, c.name).not.toContain('data-diff-note');
        expect(html, c.name).not.toContain(DIFFERENCES.heading);
      }
    }
  });
});

describe('the phrase line: grouping, join and designation rules (BIB-06, BIB-04, E4)', () => {
  const note = (groups) => ({ ref: 'Test 1:1', groups, why: 'x' });

  it('partial: a phrase all three word alike is one group "in BSB, KJV and NET (NET)"', () => {
    expect(DIFFERENCES.line(note([{ phrase: 'saved', abbrs: ['BSB', 'KJV', 'NET'] }]))).toBe('Test 1:1: "saved" in BSB, KJV and NET (NET).');
  });

  it('two members join with "and", one member stands alone, and a lone NET group still carries the designation', () => {
    expect(DIFFERENCES.line(note([{ phrase: 'a', abbrs: ['BSB', 'NET'] }]))).toBe('Test 1:1: "a" in BSB and NET (NET).');
    expect(DIFFERENCES.line(note([{ phrase: 'a', abbrs: ['BSB'] }]))).toBe('Test 1:1: "a" in BSB.');
    expect(DIFFERENCES.line(note([{ phrase: 'a', abbrs: ['NET'] }]))).toBe('Test 1:1: "a" in NET (NET).');
  });

  it('one to three groups join with a semicolon and a space and end with one period', () => {
    const one = DIFFERENCES.line(note([{ phrase: 'a', abbrs: ['KJV'] }]));
    const three = DIFFERENCES.line(note([{ phrase: 'a', abbrs: ['BSB'] }, { phrase: 'b', abbrs: ['KJV'] }, { phrase: 'c', abbrs: ['NET'] }]));
    expect(one).toBe('Test 1:1: "a" in KJV.');
    expect(three).toBe('Test 1:1: "a" in BSB; "b" in KJV; "c" in NET (NET).');
  });

  it('every shipped note has one to three groups that partition BSB, KJV and NET', () => {
    for (const n of NOTES) {
      expect(n.groups.length, n.ref).toBeGreaterThanOrEqual(1);
      expect(n.groups.length, n.ref).toBeLessThanOrEqual(3);
      expect(n.groups.flatMap((g) => g.abbrs).sort(), n.ref).toEqual([...ABBRS].sort());
    }
  });

  it('holds the three shipped lines exactly', () => {
    expect(NOTES.map((n) => DIFFERENCES.line(n))).toEqual([
      'Acts 13:48: "appointed" in BSB and NET (NET); "ordained" in KJV.',
      'Romans 9:22: "prepared for destruction" in BSB and NET (NET); "fitted to destruction" in KJV.',
      '1 Timothy 2:4: "everyone" in BSB; "all men" in KJV; "all people" in NET (NET).',
    ]);
  });
});

// Reports, by reference and phrase only, a NET group that is not followed by exactly one marker before the next group's
// phrase, and a marker after a group without NET. parts is a parameter so a doctored builder can be tried. The pieces are
// laid out as text with a sentinel for each marker, then cut at the semicolons that separate the groups.
function designationOffenders(notes, parts = DIFFERENCES.parts) {
  const out = [];
  for (const n of notes) {
    const text = parts(n)
      .map((p) => (typeof p === 'string' ? p : '\u0001'))
      .join('');
    const segments = text.slice(n.ref.length + 2).split('; ');
    n.groups.forEach((g, i) => {
      const seg = segments[i] ?? '';
      const markers = seg.split('\u0001').length - 1;
      const want = g.abbrs.includes('NET') ? 1 : 0;
      if (!seg.startsWith('"' + g.phrase + '"')) out.push(`${n.ref}: "${g.phrase}" is not at its place in the line`);
      else if (markers !== want) out.push(`${n.ref}: "${g.phrase}" has ${markers} NET designations, wants ${want}`);
    });
    if (segments.length !== n.groups.length) out.push(`${n.ref}: the line has ${segments.length} groups, wants ${n.groups.length}`);
  }
  return out;
}

describe('the NET designation after each NET group (BIB-04)', () => {
  it('every shipped note has one marker after each NET group and none elsewhere', () => {
    expect(designationOffenders(NOTES)).toEqual([]);
    for (const n of NOTES) expect(DIFFERENCES.parts(n).filter((p) => typeof p !== 'string').every((p) => p.net === true)).toBe(true);
  });

  it('the line text carries "(NET)" exactly as often as there is a NET group', () => {
    for (const n of NOTES) {
      const want = n.groups.filter((g) => g.abbrs.includes('NET')).length;
      expect(DIFFERENCES.line(n).split('(NET)').length - 1, n.ref).toBe(want);
    }
  });

  it('reports a NET group whose designation was dropped, by reference and phrase only', () => {
    const noMarkers = (n) => DIFFERENCES.parts(n).filter((p) => typeof p === 'string');
    const found = designationOffenders(NOTES, noMarkers);
    expect(found).toContain('Acts 13:48: "appointed" has 0 NET designations, wants 1');
    expect(found).toContain('1 Timothy 2:4: "all people" has 0 NET designations, wants 1');
    expect(found.every((f) => REFS.some((r) => f.startsWith(r + ': ')))).toBe(true);
  });

  it('reports a designation after a group that has no NET', () => {
    const extra = (n) => [...DIFFERENCES.parts(n), { net: true }];
    const found = designationOffenders(NOTES, extra);
    expect(found).toContain('Acts 13:48: "ordained" has 1 NET designations, wants 0');
    expect(found).toContain('1 Timothy 2:4: "all people" has 2 NET designations, wants 1');
  });
});

// Groups are ordered by their first member in picker order, and members within a group are in picker order.
function orderOffenders(notes) {
  const rank = (abbr) => ABBRS.indexOf(abbr);
  const out = [];
  for (const n of notes) {
    n.groups.forEach((g) => {
      const ranks = g.abbrs.map(rank);
      if (ranks.some((r, i) => i > 0 && r <= ranks[i - 1])) out.push(`${n.ref}: "${g.phrase}" members are out of picker order`);
    });
    const firsts = n.groups.map((g) => rank(g.abbrs[0]));
    if (firsts.some((r, i) => i > 0 && r <= firsts[i - 1])) out.push(`${n.ref}: groups are out of picker order`);
  }
  return out;
}

describe('group order follows the picker (BSB, KJV, NET)', () => {
  it('the shipped notes are in order', () => {
    expect(orderOffenders(NOTES)).toEqual([]);
  });

  it('a doctored out-of-order note is reported, and so are out-of-order members', () => {
    const backwards = { ref: 'Test 1:1', groups: [{ phrase: 'a', abbrs: ['KJV'] }, { phrase: 'b', abbrs: ['BSB'] }] };
    const members = { ref: 'Test 1:1', groups: [{ phrase: 'a', abbrs: ['NET', 'BSB'] }] };
    expect(orderOffenders([backwards])).toEqual(['Test 1:1: groups are out of picker order']);
    expect(orderOffenders([members])).toEqual(['Test 1:1: "a" members are out of picker order']);
  });
});

describe('the note copy rules (D-10, D-11, ACC-05, ACC-06, ACC-08)', () => {
  const lines = NOTES.map((n) => DIFFERENCES.line(n));
  const whys = NOTES.map((n) => n.why);
  const all = [DIFFERENCES.heading, ...lines, ...whys];

  it('is plain ASCII with no em-dash, curly quote, ellipsis or exclamation mark', () => {
    expect(all.filter((s) => /[^\x20-\x7e]|!/.test(s))).toEqual([]);
  });

  it('holds no retired phrase and no status word that labels a player', () => {
    const hits = [];
    for (const s of all) for (const p of BANNED_PHRASES) if (normalize(s).includes(p)) hits.push(p);
    expect(hits).toEqual([]);
    expect([...whys, DIFFERENCES.heading].filter((s) => STATUS_WORDS.test(s))).toEqual([]);
  });

  it('holds each why sentence to the reading level, in one sentence', () => {
    for (const w of whys) {
      expect(gradeRounded(w), w).toBeLessThanOrEqual(READABILITY_MAX);
      expect(w.match(/[.?]/g), w).toHaveLength(1);
      expect(w.endsWith('.'), w).toBe(true);
    }
  });

  it('names no translation but BSB, KJV and NET, ranks none, and uses no Greek or Hebrew term', () => {
    const text = all.join(' ');
    expect(text).not.toMatch(/\b(ESV|NIV|NASB|NKJV|CSB|NLT)\b/);
    expect(text).not.toMatch(/\b(better|worse|best|worst|more accurate|less accurate|faithful translation|mistranslat\w*|wrong)\b/i);
    expect(text).not.toMatch(/\b(greek|hebrew|original language)\b/i);
  });

  it('shows phrases only: no line holds a whole verse', () => {
    for (const n of NOTES) {
      for (const g of n.groups) {
        for (const abbr of g.abbrs) {
          const verse = verseText(ABBR_TO_ID[abbr], n.ref);
          expect(g.phrase.length, n.ref).toBeLessThan(verse.length / 2);
        }
      }
    }
  });
});

// The translation-neutral rule (BIB-06, D-12) applies to the note too: no run of five words that exactly one translation
// uses for the verse. The check mirrors translationNeutral.test.js, without its stop-word exemption for a run of function words.
describe('the note text does not echo one translation five-word run (D-12)', () => {
  const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9']+/g, ' ').trim().split(/\s+/).filter(Boolean);
  const runs = (list) => {
    const out = new Set();
    for (let i = 0; i + 5 <= list.length; i++) out.add(list.slice(i, i + 5).join(' '));
    return out;
  };

  it('no why sentence and no phrase line repeats five words from a stored verse', () => {
    const hits = [];
    for (const n of NOTES) {
      const mine = runs(words(DIFFERENCES.line(n).replace(n.ref, '') + ' ' + n.why));
      for (const id of TRANSLATION_IDS) {
        const theirs = runs(words(verseText(id, n.ref)));
        for (const r of mine) if (theirs.has(r)) hits.push(`${n.ref}: a five-word run matches ${id}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

describe('the phrase check covers all three notes (D-10)', () => {
  it('every phrase of every note is in the stored verse of every member, case-insensitively', () => {
    expect(phraseOffenders(NOTES)).toEqual([]);
  });
});

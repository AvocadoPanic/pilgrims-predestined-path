import { describe, it, expect } from 'vitest';
import { CITES, QUESTIONS, POOL } from './questions.js';
import * as copy from './copy.js';
import * as net from './verses/net.js';
import * as kjv from './verses/kjv.js';
import { BOOK_VERSES, BOOK_BYTES } from './verses/books.js';
import { capOffenders, measureCaps, wordsIn, CAPS } from '../test-utils/verseCaps.js';

// BIB-04 under D-21: NET and KJV are held to the policy caps (there is no ESV store to cap). The caps are the
// ones Crossway publishes for the ESV, applied to the two stores that exist: at most 500 distinct verses; each
// book under half of its verses and under half of its bytes; verse words under 25 percent of the work, with a
// self-imposed 15 percent margin. Every failure message names the translation and the reference or book only,
// never verse text.
const STORES = { net, kjv };

// Authored words: every string reachable from QUESTIONS, POOL and the copy.js data exports (functions are
// skipped), plus the non-scripture quotations in CITES. All 99 scripture references count as verse words, so
// the share of the work is an upper bound.
const authored = wordsIn(QUESTIONS) + wordsIn(POOL) + wordsIn(Object.values(copy).filter((v) => typeof v !== 'function'))
  + wordsIn(Object.values(CITES).filter((c) => c.src !== 'bsb' && c.quote).map((c) => c.quote));

describe('verse caps on the committed NET and KJV stores (BIB-04, D-21)', () => {
  it('the authored word count is a real figure, not zero', () => {
    expect(authored).toBeGreaterThan(20000);
  });

  for (const [id, store] of Object.entries(STORES)) {
    it(`${id} is within every cap`, () => {
      const args = { store: id, books: BOOK_VERSES, verses: store.verses, bytes: BOOK_BYTES[id], authoredWords: authored };
      expect(capOffenders(args)).toEqual([]);
      const m = measureCaps(args);
      // Printed so the SUMMARY can quote the measured maxima.
      console.log(
        `${id}: ${m.distinct} distinct verses; largest book share by verses ${(m.maxVerseShare * 100).toFixed(1)}% (${m.maxVerseBook}), `
        + `by bytes ${(m.maxByteShare * 100).toFixed(1)}% (${m.maxByteBook}); verse words ${m.verseWords} of ${m.verseWords + authored}, share of the work ${(m.workShare * 100).toFixed(1)}%`,
      );
      expect(m.distinct).toBe(99);
    });
  }

  it('the policy numbers are the ones the plan names', () => {
    expect(CAPS).toEqual({ maxVerses: 500, maxBookShare: 0.5, maxWorkShare: 0.25, workMargin: 0.15 });
  });

  it('no ESV store, host or key reaches the caps or the cross-check (D-21)', () => {
    expect(Object.keys(STORES)).toEqual(['net', 'kjv']);
    expect(Object.keys(BOOK_BYTES).sort()).toEqual(['bsb', 'kjv', 'net']);
  });
});

describe('verse caps: each rule can fail (doctored stores)', () => {
  const seq = (book, n, text = 'a b') => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${book} 1:${i + 1}`, text]));

  it('a clean small store reports nothing', () => {
    const verses = seq('Genesis', 10);
    expect(capOffenders({ store: 'x', books: { Genesis: 1533 }, verses, bytes: { Genesis: 190000 }, authoredWords: 100000 })).toEqual([]);
  });

  it('501 distinct references trip the verse-count cap, named by translation only', () => {
    const verses = seq('Genesis', 501);
    const out = capOffenders({ store: 'x', books: { Genesis: 100000 }, verses, bytes: { Genesis: 1e9 }, authoredWords: 1e6 });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^x /);
    expect(out[0]).toMatch(/501/);
  });

  it('half of Titus trips the book cap by verses, named by translation and book only', () => {
    const verses = seq('Titus', 23, 'secret verse words');
    const out = capOffenders({ store: 'x', books: { Titus: 46 }, verses, bytes: { Titus: 1e6 }, authoredWords: 1e6 });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^x Titus/);
    expect(out[0]).not.toMatch(/secret/);
  });

  it('under half of a book by verses but over half by bytes trips the byte cap', () => {
    const verses = seq('Titus', 10, 'x'.repeat(1000));
    const out = capOffenders({ store: 'x', books: { Titus: 46 }, verses, bytes: { Titus: 12000 }, authoredWords: 1e6 });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^x Titus.*bytes/);
  });

  it('a tiny authored-word count trips the share of the work, named by translation only', () => {
    const verses = seq('Genesis', 99);
    const out = capOffenders({ store: 'x', books: { Genesis: 100000 }, verses, bytes: { Genesis: 1e9 }, authoredWords: 10 });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^x .*work/);
  });

  it('a share between 15 and 25 percent trips only the self-imposed margin', () => {
    const verses = seq('Genesis', 20); // 40 words
    const out = capOffenders({ store: 'x', books: { Genesis: 100000 }, verses, bytes: { Genesis: 1e9 }, authoredWords: 200 }); // 40 / 240 = 16.7%
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/margin/);
  });

  it('a reference outside the book table is reported by translation and reference', () => {
    const out = capOffenders({ store: 'x', books: { Genesis: 1533 }, verses: { 'Foo 1:1': 'a b' }, bytes: { Genesis: 190000 }, authoredWords: 1e6 });
    expect(out).toEqual(['x Foo unknown book']);
  });
});

// Policy caps for a stored translation (BIB-04 as amended by D-21: NET and KJV, no ESV store).
//
// These are the limits Crossway publishes for the ESV, applied as policy to the two stores that exist, because
// NET publishes no numeric cap and the KJV (UK) print terms speak of 500 verses:
//   - at most 500 distinct verses;
//   - each book: stored verses under half of the book's verses, and stored UTF-8 bytes under half of the book's bytes;
//   - verse words under 25 percent of the whole work, with a self-imposed margin of 15 percent.
// Every message names the translation and the book (or nothing more) and never carries verse text, so a failing
// run prints no scripture. Pure: no file access, no network.
export const CAPS = { maxVerses: 500, maxBookShare: 0.5, maxWorkShare: 0.25, workMargin: 0.15 };

// Whitespace-separated words in every string reachable from a value (arrays and plain objects are walked,
// functions and other types are skipped).
export function wordsIn(value) {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(value)) return value.reduce((n, v) => n + wordsIn(v), 0);
  if (value && typeof value === 'object') return Object.values(value).reduce((n, v) => n + wordsIn(v), 0);
  return 0;
}

const bookOf = (ref) => {
  const m = /^(.+) \d+:\d+$/.exec(ref);
  return m ? m[1] : null;
};

// The raw figures behind the verdict, so a test can print them.
//   verses: { '<Book> <c>:<v>': text }   books: { '<Book>': verses in the whole book }   bytes: { '<Book>': UTF-8 bytes of the whole book }
export function measureCaps({ verses, books, bytes, authoredWords }) {
  const refs = Object.keys(verses);
  const perBook = new Map();
  let verseWords = 0;
  for (const ref of refs) {
    const book = bookOf(ref);
    const b = perBook.get(book) || { count: 0, bytes: 0 };
    b.count += 1;
    b.bytes += Buffer.byteLength(verses[ref], 'utf8');
    perBook.set(book, b);
    verseWords += wordsIn(verses[ref]);
  }
  const rows = [...perBook.entries()].map(([book, b]) => ({
    book,
    count: b.count,
    bytes: b.bytes,
    verseShare: books[book] ? b.count / books[book] : Infinity,
    byteShare: bytes[book] ? b.bytes / bytes[book] : Infinity,
  }));
  const top = (key) => rows.reduce((best, r) => (r[key] > best[key] ? r : best), { book: '', verseShare: 0, byteShare: 0 });
  const topV = top('verseShare');
  const topB = top('byteShare');
  return {
    distinct: new Set(refs).size,
    rows,
    maxVerseShare: topV.verseShare,
    maxVerseBook: topV.book,
    maxByteShare: topB.byteShare,
    maxByteBook: topB.book,
    verseWords,
    workShare: verseWords / (verseWords + authoredWords),
  };
}

// Returns reference-only offender strings: an empty array means every cap holds.
export function capOffenders({ store, books, verses, bytes, authoredWords }) {
  const m = measureCaps({ verses, books, bytes, authoredWords });
  const out = [];
  if (m.distinct > CAPS.maxVerses) out.push(`${store} holds ${m.distinct} distinct verses, over the ${CAPS.maxVerses} cap`);
  for (const r of m.rows) {
    if (!books[r.book] || !bytes[r.book]) {
      out.push(`${store} ${r.book} unknown book`);
      continue;
    }
    if (r.verseShare >= CAPS.maxBookShare) out.push(`${store} ${r.book} verses are ${(r.verseShare * 100).toFixed(1)}% of the book, not under ${CAPS.maxBookShare * 100}%`);
    if (r.byteShare >= CAPS.maxBookShare) out.push(`${store} ${r.book} bytes are ${(r.byteShare * 100).toFixed(1)}% of the book, not under ${CAPS.maxBookShare * 100}%`);
  }
  if (m.workShare >= CAPS.maxWorkShare) {
    out.push(`${store} verse words are ${(m.workShare * 100).toFixed(1)}% of the work, not under the ${CAPS.maxWorkShare * 100}% work cap`);
  } else if (m.workShare >= CAPS.workMargin) {
    out.push(`${store} verse words are ${(m.workShare * 100).toFixed(1)}% of the work, not under the self-imposed ${CAPS.workMargin * 100}% margin`);
  }
  return out;
}

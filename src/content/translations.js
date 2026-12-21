import { verses as bsb } from './verses/bsb.js';
import { verses as kjv } from './verses/kjv.js';
import { verses as net } from './verses/net.js';
import { BOOKS } from './verses/books.js';

/* The Bible translations a card can quote (Phase 7, BIB-02).
   The translation is presentation state (D-09): the App holds it beside Large text and Graphics, and it never reaches
   the reducer, the deck, the seed or the start handoff, so switching it is a re-render and never a game event.
   The three stores are imported statically, so the production build ships them in the entry chunk and the precache
   holds them (research Item 7). Only the `verses` export of each store is read; its `meta` stays out of the bundle.
   CITES records with src 'bsb' are the card's scripture references, verified against the BSB in Phase 4. Their words on
   screen now come from the store of the current translation, and the record's own quote field is no longer shown.
   There is no ESV entry (D-21). */

// The order the picker lists them in (plan 07-08).
export const TRANSLATION_IDS = ['bsb', 'kjv', 'net'];

// What a player with no stored choice sees (D-06).
export const DEFAULT_TRANSLATION = 'net';

// The NET label links here wherever it follows quoted words (BIB-04). A constant, never data.
export const NET_LINK = 'https://netbible.org';

// netbible.com asks that the NET not be called the "New English Translation".
export const TRANSLATIONS = {
  bsb: { id: 'bsb', abbr: 'BSB', name: 'Berean Standard Bible' },
  kjv: { id: 'kjv', abbr: 'KJV', name: 'King James Version' },
  net: { id: 'net', abbr: 'NET', name: 'NET Bible' },
};

const STORES = { bsb, kjv, net };

// True only for one of the three ids; an own-property check, so 'toString' and '__proto__' are refused.
export function isTranslation(v) {
  return typeof v === 'string' && Object.hasOwn(TRANSLATIONS, v);
}

// The stored words of one reference in one translation, exactly as published, or null when either is unknown.
export function verseText(id, loc) {
  if (!isTranslation(id) || typeof loc !== 'string') return null;
  const store = STORES[id];
  return Object.hasOwn(store, loc) ? store[loc] : null;
}

/* Read in context (Phase 7, D-08, D-22, BIB-02). Every href comes from this closed table, keyed by translation id and by
   the book name of a card reference; no stored or typed text ever becomes a link. The reader for each translation:
   BSB on Bible Hub (D-22, because the Berean sites have no chapter pages), KJV on eBible, NET on netbible.org. There is
   no ESV entry (D-21). READERS gives each book its BSB slug and its NET name; the KJV code is the book's USFM code. */
export const READER_HOSTS = { bsb: 'biblehub.com', kjv: 'ebible.org', net: 'netbible.org' };

export const READERS = {
  '1 Corinthians': { bsb: '1_corinthians', net: '1+Corinthians' },
  '1 John': { bsb: '1_john', net: '1+John' },
  '1 Peter': { bsb: '1_peter', net: '1+Peter' },
  '1 Samuel': { bsb: '1_samuel', net: '1+Samuel' },
  '1 Timothy': { bsb: '1_timothy', net: '1+Timothy' },
  '2 Peter': { bsb: '2_peter', net: '2+Peter' },
  '2 Samuel': { bsb: '2_samuel', net: '2+Samuel' },
  '2 Timothy': { bsb: '2_timothy', net: '2+Timothy' },
  Acts: { bsb: 'acts', net: 'Acts' },
  Deuteronomy: { bsb: 'deuteronomy', net: 'Deuteronomy' },
  Ephesians: { bsb: 'ephesians', net: 'Ephesians' },
  Exodus: { bsb: 'exodus', net: 'Exodus' },
  Ezekiel: { bsb: 'ezekiel', net: 'Ezekiel' },
  Galatians: { bsb: 'galatians', net: 'Galatians' },
  Genesis: { bsb: 'genesis', net: 'Genesis' },
  Hebrews: { bsb: 'hebrews', net: 'Hebrews' },
  Isaiah: { bsb: 'isaiah', net: 'Isaiah' },
  James: { bsb: 'james', net: 'James' },
  John: { bsb: 'john', net: 'John' },
  Luke: { bsb: 'luke', net: 'Luke' },
  Matthew: { bsb: 'matthew', net: 'Matthew' },
  Numbers: { bsb: 'numbers', net: 'Numbers' },
  Philippians: { bsb: 'philippians', net: 'Philippians' },
  Proverbs: { bsb: 'proverbs', net: 'Proverbs' },
  Psalm: { bsb: 'psalms', net: 'Psalms' },
  Revelation: { bsb: 'revelation', net: 'Revelation' },
  Romans: { bsb: 'romans', net: 'Romans' },
  Titus: { bsb: 'titus', net: 'Titus' },
};

/* The notices the Bible credits panel prints (Phase 7, D-07 as amended by D-21, BIB-03). This is legal text kept verbatim
   from the publishers' own pages (07-RESEARCH Item 2), not authored copy, so it is exempt from the copy rules: the NET
   mark keeps its registered and copyright signs, and the strings are never reworded. The BSB asks only for attribution,
   the KJV is in the public domain outside the United Kingdom, and the NET asks for its acknowledgment and the netbible.org
   link. Three notices and no more: no ESV text is quoted, so no ESV notice is owed (D-21). */
export const NOTICES = {
  bsb: "The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.",
  kjv: 'King James Version (1769 text). Public domain in the United States and most of the world. In the United Kingdom the Authorized Version is under Crown letters patent administered by Cambridge University Press. Text courtesy of the Crosswire Bible Society and eBible.org.',
  net: 'Scripture quoted by permission. Quotations designated (NET) are from the NET Bible® copyright ©1996, 2019 by Biblical Studies Press, L.L.C. http://netbible.com All rights reserved',
};

/* The links under each notice, in the order the panel lists them. A closed table of constants, so no stored or typed text
   ever becomes an href. The BSB credit keeps berean.bible (D-22) even though its chapter links go to Bible Hub. */
export const CREDIT_LINKS = {
  bsb: [{ text: 'berean.bible', href: 'https://berean.bible' }],
  kjv: [{ text: 'ebible.org', href: 'https://ebible.org/kjv/' }],
  net: [
    { text: 'netbible.org', href: 'https://netbible.org' },
    { text: 'netbible.com', href: 'https://netbible.com' },
  ],
};

// The one ESV mention in the app (D-23): the credits panel's link-out to the publisher's home page. Never a per-verse link.
export const ESV_LINK = 'https://www.esv.org/';

// A reference such as "Romans 9:22" or "1 Timothy 2:4": the book name, then the chapter, then an optional verse part.
const REF_PARTS = /^(.+) ([1-9]\d*)(?::\d+(?:-\d+)?)?$/;

// The chapter page of a reference on the reader for a translation, or null for an unknown id, book or chapter.
export function readLink(id, loc) {
  if (!isTranslation(id) || typeof loc !== 'string') return null;
  const m = REF_PARTS.exec(loc);
  if (m === null) return null;
  const book = m[1];
  const chapter = m[2];
  if (!Object.hasOwn(READERS, book) || !Object.hasOwn(BOOKS, book)) return null;
  if (id === 'bsb') return 'https://biblehub.com/bsb/' + READERS[book].bsb + '/' + chapter + '.htm';
  if (id === 'kjv') {
    const code = BOOKS[book].usfm;
    return 'https://ebible.org/kjv/' + code + chapter.padStart(code === 'PSA' ? 3 : 2, '0') + '.htm';
  }
  return 'https://netbible.org/bible/' + READERS[book].net + '+' + chapter;
}

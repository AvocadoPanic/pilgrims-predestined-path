import { verses as bsb } from './verses/bsb.js';
import { verses as kjv } from './verses/kjv.js';
import { verses as net } from './verses/net.js';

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

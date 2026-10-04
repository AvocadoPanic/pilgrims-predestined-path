// Test support, not app source. The source scan skips src/test-utils, so this file may hold the retired
// phrases it exists to catch. Every guard layer (copy module, source files, built bundle, rendered HTML)
// reads this one list. Phrases are lower case and are compared after normalize().

export const BANNED_PHRASES = [
  'there are no decisions',
  'the outcome is fixed',
  'as if you had a choice',
  'never going to arrive',
  'determined before the first card',
  'the decree is sealed',
  'decree awaits',
  'merely discover',
  'always ordained',
  'book of life',
  'the deck chose you',
  'you cannot choose your path',
  'not every pilgrim reaches glory',
  'the elect cannot fall away',
  'when drawn forward, you must go',
  'those providence favors',
  "calvin's five points",
  'iii.21.5',
  'god preordained',
  'a part of the human race',
];

// The player names the game shipped with. No name in the copy module may return to one of these.
export const OLD_PLAYER_NAMES = ['The Elect', 'The Pilgrim', 'The Saint', 'The Vessel'];

// Status words that must not label a real player. Word boundaries keep "election" legal.
export const STATUS_WORDS = /\b(elect|elected|reprobate|reprobates|saint|saints|vessel|vessels|passed over|saved|damned|chosen)\b/i;

// Lower case, curly quotes to straight ones, backslash-quote to a plain quote, whitespace runs to one space.
export function normalize(s) {
  return String(s)
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\\(['"`])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// Rendered HTML: drop the empty comment markers React puts between text nodes, replace tags with a space,
// decode the entities React emits, then normalize. &amp; is decoded last so &amp;quot; stays literal.
export function normalizeHtml(s) {
  const text = String(s)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
  return normalize(text);
}

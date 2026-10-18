// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The reading-level rule behind ACC-07 and D-17. A quip or plain answer that scores above grade 8.0 on the
// Flesch-Kincaid grade formula fails npm test, unless the card records an exception the user approved.
//
// The syllable counter is written here, not installed: a dictionary package scored only a little better on
// the research gold list, and this keeps the dependency footprint unchanged. Counting is approximate, so
// readability.test.js checks it against a gold word list, and OVERRIDES holds the words it gets wrong.

export const READABILITY_MAX = 8.0;

// The words of a text: runs of letters that may hold an apostrophe or a hyphen.
export function words(text) {
  return String(text).match(/[A-Za-z][A-Za-z'-]*/g) || [];
}

// The sentences of a text: split after . ! or ? when whitespace and then a capital letter, quote or parenthesis follow.
export function sentences(text) {
  return String(text)
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z"'(])/)
    .filter((s) => s.trim().length > 0);
}

// Lower-case word to syllable count, for words the heuristic below gets wrong. Domain words first, then
// ordinary words the gold test showed it missing. Add a word here only with its dictionary count.
export const OVERRIDES = {
  predestined: 4,
  celestial: 4,
  sinai: 2,
  slough: 1,
  prayer: 1,
  forest: 2,
  everything: 3,
  christian: 3,
  christiana: 4,
  catechism: 4,
  atonement: 3,
  creation: 3,
  idea: 3,
};

// Vowel groups, less a silent final e, less the e of a pronounced-as-one -ed or -es ending. Never below one
// for a word that has letters. Ignores OVERRIDES, so the gold test can measure the rules alone.
export function heuristicSyllables(word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  let n = (w.match(/[aeiouy]+/g) || []).length;
  if (/[^aeiouy]e$/.test(w) && !/[^aeiouy]le$/.test(w)) n -= 1; // made, promise; not table, people
  else if (/[^aeiouy]ed$/.test(w) && !/[td]ed$/.test(w)) n -= 1; // named; not wanted, decided
  else if (/[^aeiouy]es$/.test(w) && !/(?:[sxzcgh])es$/.test(w)) n -= 1; // makes; not places, boxes, teaches
  if (/[aeiouy]ing$/.test(w)) n += 1; // praying, seeing: the vowel before -ing is its own syllable
  return Math.max(1, n);
}

// OVERRIDES first, then the heuristic. A string with no letters has no syllables.
export function syllables(word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  return Object.hasOwn(OVERRIDES, w) ? OVERRIDES[w] : heuristicSyllables(w);
}

// 0.39 * words / sentences + 11.8 * syllables / words - 15.59, or 0 for text with no words or no sentences.
// `syl` is injectable so the formula can be tested with known answers apart from the counter.
export function fkGrade(text, syl = syllables) {
  const ss = sentences(text);
  const ws = words(text);
  if (ss.length === 0 || ws.length === 0) return 0;
  const total = ws.reduce((sum, w) => sum + syl(w), 0);
  return 0.39 * (ws.length / ss.length) + 11.8 * (total / ws.length) - 15.59;
}

// The score the build gates on and the sign-off sheet prints: one decimal, never negative zero.
export function gradeRounded(text) {
  const r = Math.round(fkGrade(text) * 10) / 10;
  return r === 0 ? 0 : r;
}

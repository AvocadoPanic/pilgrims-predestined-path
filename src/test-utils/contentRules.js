// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The record-shape rule for question cards (QST-02, QST-05). shapeOffenders reads QUESTIONS and CITES and returns
// a sorted list of messages, each naming the space and the field, or an empty list when every record is well
// formed. Like the citation checks in verify.js it never passes by checking nothing: no cards is an offender.
//
// Phase 5 widens every rule from the 18 fixed cards to a record: a fixed card (keyed by space index in QUESTIONS)
// or a pool card (an entry of the ordered POOL array, id pool.some-name). recordsOf lists both, and each rule
// reads the list, so one set of gates covers both kinds. A record may carry a quiz of three options; quizOffenders
// owns the quiz shape and the citations in option notes, and the gated reading fields include the option text and
// the notes of the two wrong options (RESEARCH Pitfall 8).
//
// The words and sentences of a text are counted in readability.js, which the reading-level rule below also
// uses; they are re-exported here so the shape rule and its tests keep one import path.
import { words, sentences, gradeRounded, READABILITY_MAX } from './readability.js';
import { BANNED_PHRASES, normalize } from './bannedPhrases.js';
export { words, sentences };

const VOICE_NAMES = ['plain', 'first-person', 'narrated'];
const TONES = ['wry', 'warm'];
const TRADITIONS = ['catholic', 'lutheran', 'arminian'];
const MAX_LINE_WORDS = 30;
export const FIXED_ID_PATTERN = /^fixed\.[a-z-]+$/;
export const POOL_ID_PATTERN = /^pool\.[a-z-]+$/;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const sameKeys = (o, keys) => {
  const have = Object.keys(o).sort();
  const want = [...keys].sort();
  return have.length === want.length && have.every((k, i) => k === want[i]);
};

// One line: not empty, no line break, no more than MAX_LINE_WORDS words. Returns a reason or null.
function oneLineProblem(v) {
  if (!nonEmptyString(v)) return 'is empty';
  if (/[\r\n]/.test(v)) return 'is not one line';
  const n = words(v).length;
  if (n > MAX_LINE_WORDS) return `is ${n} words, over the limit of ${MAX_LINE_WORDS}`;
  return null;
}

// The problems of one paragraph of segments, as { at, why } where at is the segment index. A segment is a string,
// { cite: id } or { quote: id }, and the id must resolve in cites (a quote segment needs a quote).
function segmentProblems(para, cites) {
  const out = [];
  para.forEach((seg, j) => {
    if (typeof seg === 'string') return;
    const keys = isObject(seg) ? Object.keys(seg) : [];
    if (keys.length !== 1 || (keys[0] !== 'cite' && keys[0] !== 'quote')) {
      out.push({ at: j, why: 'is not a string, { cite } or { quote }' });
      return;
    }
    const id = seg[keys[0]];
    if (typeof id !== 'string' || !Object.hasOwn(cites, id)) {
      out.push({ at: j, why: `names a ${keys[0]} id that does not resolve (${JSON.stringify(id)})` });
      return;
    }
    if (keys[0] === 'quote' && !Object.hasOwn(cites[id], 'quote')) out.push({ at: j, why: `is a quote segment but cite ${id} has no quote` });
  });
  return out;
}

// A body is a non-empty array of paragraphs; a paragraph is a non-empty array of segments.
function bodyProblems(body, cites) {
  const out = [];
  if (!Array.isArray(body) || body.length === 0) return ['is not a non-empty list of paragraphs'];
  body.forEach((para, i) => {
    if (!Array.isArray(para) || para.length === 0) {
      out.push(`[${i}] is not a non-empty paragraph`);
      return;
    }
    for (const p of segmentProblems(para, cites)) out.push(`[${i}].${p.at} ${p.why}`);
  });
  return out;
}

/* ═══════════════════ records: fixed cards and pool cards ═══════════════════ */

const cardKeysOf = (questions) => Object.keys(questions).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));

// Every question record as { key, label, kind, card }: the fixed cards in numeric key order (label "space 103"),
// then the pool cards in array order (label "pool pool.some-name", or "pool #2" when the id is not a string).
export function recordsOf(questions, pool = []) {
  const out = [];
  if (isObject(questions)) {
    for (const k of cardKeysOf(questions)) out.push({ key: k, label: `space ${k}`, kind: 'fixed', card: questions[k] });
  }
  if (Array.isArray(pool)) {
    pool.forEach((card, i) => {
      const named = isObject(card) && typeof card.id === 'string';
      out.push({ key: named ? card.id : `#${i}`, label: `pool ${named ? card.id : `#${i}`}`, kind: 'pool', card });
    });
  }
  return out;
}

// The pool argument of a rule: tone, fairness and voice may be called as (questions, cites, pool) like the others,
// or as (questions, pool).
const poolFrom = (...args) => args.find(Array.isArray) ?? [];

export function shapeOffenders(questions, cites, pool = []) {
  const out = [];
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  if (!isObject(cites)) return ['questions: CITES is not an object'];
  if (!Array.isArray(pool)) return ['pool: POOL is not an array'];
  const records = recordsOf(questions, pool);
  if (records.length === 0) out.push('questions: there are no cards to check');

  const owners = new Map();
  for (const { key: k, label, kind, card } of records) {
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    if (kind === 'fixed' && !/^\d+$/.test(k)) bad('key', 'a card is keyed by its space index, a whole number');
    if (!isObject(card)) {
      bad('record', 'is not an object');
      continue;
    }

    const pattern = kind === 'fixed' ? FIXED_ID_PATTERN : POOL_ID_PATTERN;
    const example = kind === 'fixed' ? 'fixed.some-name' : 'pool.some-name';
    if (typeof card.id !== 'string' || !pattern.test(card.id)) bad('id', `must look like ${example} (${JSON.stringify(card.id)})`);
    else if (owners.has(card.id)) bad('id', `${card.id} is already used by ${owners.get(card.id)}`);
    else owners.set(card.id, label);

    if (!VOICE_NAMES.includes(card.voice)) bad('voice', `must be one of ${VOICE_NAMES.join(', ')} (${JSON.stringify(card.voice)})`);
    else if (kind === 'pool' && card.voice !== 'plain') bad('voice', `a pool card speaks in the plain voice (${JSON.stringify(card.voice)})`);
    if (!TONES.includes(card.tone)) bad('tone', `must be one of ${TONES.join(', ')} (${JSON.stringify(card.tone)})`);

    if (!nonEmptyString(card.question)) bad('question', 'is empty');

    const quip = oneLineProblem(card.quip);
    if (quip) bad('quip', quip);

    if (!nonEmptyString(card.answer)) bad('answer', 'is empty');
    else {
      const n = sentences(card.answer).length;
      if (n < 2 || n > 3) bad('answer', `has ${n} sentence${n === 1 ? '' : 's'}, it needs two or three`);
    }

    if (!isObject(card.deeper)) {
      bad('deeper', 'is missing');
    } else {
      for (const p of bodyProblems(card.deeper.body, cites)) bad('deeper.body', p);

      const verse = card.deeper.verse;
      if (typeof verse !== 'string' || !verse) bad('deeper.verse', 'is missing');
      else if (!Object.hasOwn(cites, verse)) bad('deeper.verse', `${verse} does not resolve in CITES`);
      else if (cites[verse].src !== 'bsb' || !nonEmptyString(cites[verse].quote)) bad('deeper.verse', `${verse} must be a BSB cite with a quote`);

      const discuss = oneLineProblem(card.deeper.discuss);
      if (discuss) bad('deeper.discuss', discuss);
    }

    if (kind === 'pool') {
      // The line-up (Q3) keeps comparison blocks off pool cards: other traditions appear in option notes instead.
      if (card.compare !== null) bad('compare', 'a pool card carries no comparison block (compare must be null)');
      if (card.quiz === undefined) bad('quiz', 'is missing; every pool card has a quiz');
    } else if (card.compare !== null) {
      if (!isObject(card.compare)) bad('compare', 'must be null or { tradition, body }');
      else {
        if (!TRADITIONS.includes(card.compare.tradition)) bad('compare.tradition', `must be one of ${TRADITIONS.join(', ')} (${JSON.stringify(card.compare.tradition)})`);
        for (const p of bodyProblems(card.compare.body, cites)) bad('compare.body', p);
      }
    }
  }
  return out.sort();
}

/* ═══════════════════ reading level (ACC-07, D-17) ═══════════════════ */

function isIsoDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

const GATED_FIELDS = ['quip', 'answer'];
// The reading text of a quiz: the text of all three options, and the note of each wrong option.
export const QUIZ_GATED_FIELDS = ['quiz.0.text', 'quiz.1.text', 'quiz.1.note', 'quiz.2.text', 'quiz.2.note'];
export const ALL_GATED_FIELDS = [...GATED_FIELDS, ...QUIZ_GATED_FIELDS];

// A note scored as text: its string segments joined. The cite and quote segments add no words of their own here.
export const noteText = (note) => (Array.isArray(note) ? note.filter((s) => typeof s === 'string').join('') : undefined);

// The text of one gated field of a card, or undefined when the card has no such text (no quiz, a malformed option).
export function gatedText(card, field) {
  if (GATED_FIELDS.includes(field)) return card[field];
  const m = /^quiz\.(\d)\.(text|note)$/.exec(field);
  if (!m) return undefined;
  const option = Array.isArray(card.quiz?.options) ? card.quiz.options[Number(m[1])] : undefined;
  if (!isObject(option)) return undefined;
  return m[2] === 'text' ? option.text : noteText(option.note);
}

// A quip, plain answer or quiz option text or note must score at most READABILITY_MAX, rounded to one decimal,
// unless the record has exceptions.readability.<field> = { allow, why, approvedOn }. An exception needs a number,
// a reason and an ISO approval date (written only at sign-off); it must be in use (a stale one fails) and must
// cover the score. The quiz fields are scored only when the record has a quiz; quizOffenders reports a malformed one.
export function readabilityOffenders(questions, pool = []) {
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  const records = recordsOf(questions, pool);
  if (records.length === 0) return ['questions: there are no cards to check'];
  const out = [];
  for (const { label, card } of records) {
    if (!isObject(card)) continue; // shapeOffenders reports a card that is not a record
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    const table = card.exceptions?.readability;
    if (table !== undefined && !isObject(table)) {
      bad('exceptions.readability', 'must be an object keyed by a gated field');
      continue;
    }
    for (const name of Object.keys(table ?? {})) {
      if (!ALL_GATED_FIELDS.includes(name)) bad(`exceptions.readability.${name}`, `is not a gated field; use quip, answer or a quiz field (${QUIZ_GATED_FIELDS.join(', ')})`);
    }
    for (const field of ALL_GATED_FIELDS) {
      const isQuiz = field.startsWith('quiz.');
      if (isQuiz && card.quiz === undefined) continue;
      const text = gatedText(card, field);
      if (isQuiz && !nonEmptyString(text)) continue; // quizOffenders reports a missing or empty option
      if (typeof text !== 'string') {
        bad(field, 'is not text, so its reading level cannot be scored');
        continue;
      }
      const score = gradeRounded(text);
      const ex = table?.[field];
      if (ex === undefined) {
        if (score > READABILITY_MAX) bad(field, `grade ${score.toFixed(1)} is above ${READABILITY_MAX.toFixed(1)} and has no approved exception`);
        continue;
      }
      if (!isObject(ex)) {
        bad(field, 'exception must be { allow, why, approvedOn }');
        continue;
      }
      let valid = true;
      if (typeof ex.allow !== 'number' || !Number.isFinite(ex.allow)) {
        bad(field, 'exception allow must be a number');
        valid = false;
      }
      if (!nonEmptyString(ex.why)) {
        bad(field, 'exception needs a why');
        valid = false;
      }
      if (!isIsoDate(ex.approvedOn)) {
        bad(field, `exception approvedOn must be the ISO date the user approved it (${JSON.stringify(ex.approvedOn)})`);
        valid = false;
      }
      if (!valid) continue;
      if (score <= READABILITY_MAX) bad(field, `exception is stale: grade ${score.toFixed(1)} is at or below ${READABILITY_MAX.toFixed(1)}, so remove it`);
      else if (score > ex.allow) bad(field, `grade ${score.toFixed(1)} is above the allowed ${ex.allow.toFixed(1)}`);
    }
  }
  return out.sort();
}

/* ═══════════════════ tone, voice, fairness and comparison ═══════════════════ */

// All of these are cheap lexical checks. They make the human review at each sign-off short and focused; they do
// not replace it. A word list proves only that those words are absent (RESEARCH assumption A2).

// Who speaks on each special space (QST-10, D-12). A space that is not listed is plain.
export const VOICES = { 8: 'first-person', 90: 'first-person', 108: 'first-person', 24: 'narrated', 42: 'narrated', 74: 'narrated' };
// The three trap spaces, which must read warm (ACC-07, Pitfall 17).
export const WARM = [35, 65, 98];
// The only spaces that carry a comparison block, and the tradition each one states (QST-06, D-13). No pool card
// carries one (line-up Q3).
export const COMPARE_HOMES = { 118: 'catholic', 42: 'lutheran', 85: 'arminian' };
// Each tradition's own sources, by registry id. trent-canons is listed now so the Trent chapters and canons can
// be split across two registry ids later without editing this file; an unused id is harmless.
export const TRADITION_SOURCES = { catholic: ['trent', 'trent-canons', 'ccc'], lutheran: ['fc', 'sc'], arminian: ['remon'] };

export const SATIRE_WORDS = /\b(cage\w*|smug\w*|lecture\w*|stoic\w*|surprise part(?:y|ies))\b/gi;
export const HEAVY_WORDS = /\b(hell|damn\w*|doom\w*|burn\w*|torment\w*|perish\w*|kill\w*|suicid\w*|abus\w*)\b/gi;
export const CATHOLIC_DENY = /\b(mass|masses|eucharist\w*|mary|marian|pope\w*|papa\w*|papist\w*|romanist\w*|antichrist\w*|idolat\w*|whore\w*|inquisition\w*)\b/gi;
export const CASTLE_EXTRA = /\b(purgator\w*|indulgence\w*)\b/gi;

const CASTLE = 118;
const ALL_TRADITION_SOURCES = new Set(Object.values(TRADITION_SOURCES).flat());
// An opening single quote: one that follows a space, an opening bracket, a double quote or a dash, or the curly form.
const OPENING_SINGLE_QUOTE = new RegExp('(^|[\\s([{"-])\'(?=[A-Za-z0-9])|' + String.fromCharCode(0x2018));

const hitsOf = (re, text) => [...String(text).matchAll(re)].map((m) => m[0].toLowerCase());
const unique = (list) => [...new Set(list)];

// null when there is something to check, else the list to return.
function noCards(questions, pool = []) {
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  if (recordsOf(questions, pool).length === 0) return ['questions: there are no cards to check'];
  return null;
}

// The paragraphs of one body of a card, as { where, segs }. A body that is not a list has none.
function paragraphsOf(card, name) {
  const body = name === 'compare' ? card.compare?.body : card.deeper?.body;
  if (!Array.isArray(body)) return [];
  return body.map((para, i) => ({ where: `${name === 'compare' ? 'compare' : 'deeper'}.body[${i}]`, segs: Array.isArray(para) ? para : [para] }));
}

// The options of a card's quiz that are records, as { i, option }. A card with no quiz, or a malformed one, has none.
function optionsOf(card) {
  if (!Array.isArray(card.quiz?.options)) return [];
  return card.quiz.options.map((option, i) => ({ i, option })).filter((o) => isObject(o.option));
}

// Every plain string a card shows, as { where, text }: question, quip, answer, discussion prompt, plain segments,
// and for a quiz each option text, each error label and each plain segment of each note.
function plainStrings(card) {
  const out = [];
  const add = (where, v) => {
    if (typeof v === 'string') out.push({ where, text: v });
  };
  add('question', card.question);
  add('quip', card.quip);
  add('answer', card.answer);
  add('deeper.discuss', card.deeper?.discuss);
  for (const name of ['deeper', 'compare']) for (const p of paragraphsOf(card, name)) p.segs.forEach((s, j) => add(`${p.where}.${j}`, s));
  for (const { i, option } of optionsOf(card)) {
    add(`quiz.${i}.text`, option.text);
    add(`quiz.${i}.label`, option.label);
    add(`quiz.${i}.name`, option.name);
    if (Array.isArray(option.note)) option.note.forEach((s, j) => add(`quiz.${i}.note.${j}`, s));
  }
  return out;
}

// The cite id and kind of a { cite } or { quote } segment, or null.
function refOf(seg) {
  if (!isObject(seg)) return null;
  if (typeof seg.quote === 'string') return { kind: 'quote', id: seg.quote };
  if (typeof seg.cite === 'string') return { kind: 'cite', id: seg.cite };
  return null;
}

/* tone ------------------------------------------------------------ */

// The valid entries of exceptions.tone.allow as a set of "field:word", reporting the invalid ones through bad().
function allowedWords(card, bad) {
  const list = card.exceptions?.tone?.allow;
  const allowed = new Set();
  if (list === undefined) return allowed;
  if (!Array.isArray(list)) {
    bad('exceptions.tone.allow', 'must be a list of { word, field, why, approvedOn }');
    return allowed;
  }
  list.forEach((a, i) => {
    const where = `exceptions.tone.allow[${i}]`;
    if (!isObject(a)) return bad(where, 'must be { word, field, why, approvedOn }');
    const word = typeof a.word === 'string' ? a.word.trim().toLowerCase() : '';
    let valid = true;
    if (!word) {
      bad(where, 'needs a word');
      valid = false;
    }
    if (!ALL_GATED_FIELDS.includes(a.field)) {
      bad(where, `field must be quip, answer or a quiz field (${JSON.stringify(a.field)})`);
      valid = false;
    }
    if (!nonEmptyString(a.why)) {
      bad(where, `allowance for "${word}" needs a why`);
      valid = false;
    }
    if (!isIsoDate(a.approvedOn)) {
      bad(where, `allowance for "${word}" needs approvedOn, the ISO date the user approved it (${JSON.stringify(a.approvedOn)})`);
      valid = false;
    }
    if (valid) allowed.add(`${a.field}:${word}`);
  });
  return allowed;
}

// Trap cards read warm; a warm quip has no exclamation mark and no satire word, and neither does a warm card's
// option text or note; a heavy-topic word in any quip, plain answer, option text or note needs an allowance the
// user approved at sign-off (ACC-07, Pitfall 17).
export function toneOffenders(questions, ...rest) {
  const pool = poolFrom(...rest);
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  for (const { key: k, label, kind, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    const trap = kind === 'fixed' && WARM.includes(Number(k));
    if (trap && card.tone !== 'warm') bad('tone', `a trap card must be warm (found ${JSON.stringify(card.tone)})`);
    const warm = trap || card.tone === 'warm';
    if (warm && typeof card.quip === 'string') {
      if (card.quip.includes('!')) bad('quip', 'a warm quip may not use an exclamation mark');
      for (const w of unique(hitsOf(SATIRE_WORDS, card.quip))) bad('quip', `a warm quip may not use the satire word "${w}"`);
    }
    if (warm) {
      for (const field of QUIZ_GATED_FIELDS) {
        const text = gatedText(card, field);
        if (typeof text !== 'string') continue;
        if (text.includes('!')) bad(field, 'a warm option may not use an exclamation mark');
        for (const w of unique(hitsOf(SATIRE_WORDS, text))) bad(field, `a warm option may not use the satire word "${w}"`);
      }
    }
    const allowed = allowedWords(card, bad);
    for (const field of ALL_GATED_FIELDS) {
      const text = gatedText(card, field);
      if (typeof text !== 'string') continue;
      for (const w of unique(hitsOf(HEAVY_WORDS, text))) {
        if (!allowed.has(`${field}:${w}`)) bad(field, `heavy-topic word "${w}" needs a tone allowance the user approved`);
      }
    }
  }
  return out.sort();
}

/* fairness -------------------------------------------------------- */

// No card string, in any layer or option, uses a word on the Catholic denylist; the Castle of Rome quip and answer
// also avoid purgatory and indulgences (ACC-08, D-14).
export function fairnessOffenders(questions, ...rest) {
  const pool = poolFrom(...rest);
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  for (const { key: k, label, kind, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    for (const s of plainStrings(card)) {
      for (const w of unique(hitsOf(CATHOLIC_DENY, s.text))) bad(s.where, `"${w}" is on the Catholic denylist (ACC-08)`);
    }
    if ((kind === 'fixed' && Number(k) === CASTLE) || card.compare?.tradition === 'catholic') {
      for (const field of GATED_FIELDS) {
        if (typeof card[field] !== 'string') continue;
        for (const w of unique(hitsOf(CASTLE_EXTRA, card[field]))) bad(field, `"${w}" may not appear in the Castle of Rome quip or answer`);
      }
    }
  }
  return out.sort();
}

/* voice ----------------------------------------------------------- */

// Each card speaks in its fixed voice (a pool card is always plain), and a narrated card carries no single-quoted
// span, in any layer or option: any words in quotation marks on it must be a verified { quote } segment (QST-10,
// D-12).
export function voiceOffenders(questions, ...rest) {
  const pool = poolFrom(...rest);
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  for (const { key: k, label, kind, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    const expected = kind === 'fixed' && Object.hasOwn(VOICES, k) ? VOICES[k] : 'plain';
    if (card.voice !== expected) bad('voice', `expected ${expected}, found ${JSON.stringify(card.voice)}`);
    if (card.voice === 'narrated' || expected === 'narrated') {
      for (const s of plainStrings(card)) {
        if (OPENING_SINGLE_QUOTE.test(s.text)) bad(s.where, 'a narrated card may not hold an opening single quote; real words go in a { quote } segment');
      }
    }
  }
  return out.sort();
}

/* comparison blocks ------------------------------------------------ */

// A comparison block sits only on its home space, states that home's tradition, uses only that tradition's own
// sources plus Scripture, and carries one or two quotations from them. Those sources are cited nowhere else
// in the Reformed layers (QST-06, D-13). A pool card carries no comparison block. cites is CITES.
export function compareOffenders(questions, cites = {}, pool = []) {
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  const srcOf = (id) => (isObject(cites) && isObject(cites[id]) ? cites[id].src : undefined);
  const homes = Object.keys(COMPARE_HOMES).sort((a, b) => Number(a) - Number(b)).join(', ');
  for (const { key: k, label, kind, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);

    // A tradition's source cited in the Reformed layers, including the full-verse block.
    for (const p of paragraphsOf(card, 'deeper')) {
      p.segs.forEach((seg, j) => {
        const ref = refOf(seg);
        const src = ref && srcOf(ref.id);
        if (src && ALL_TRADITION_SOURCES.has(src)) bad(`${p.where}.${j}`, `${ref.id} is from "${src}", a source for a comparison block; it may be cited only there`);
      });
    }
    const verseSrc = srcOf(card.deeper?.verse);
    if (verseSrc && ALL_TRADITION_SOURCES.has(verseSrc)) bad('deeper.verse', `the verse block is from "${verseSrc}", a source for a comparison block`);

    const cmp = card.compare;
    if (cmp === null || cmp === undefined) continue;
    if (kind === 'pool') {
      bad('compare', 'a pool card carries no comparison block');
      continue;
    }
    if (!Object.hasOwn(COMPARE_HOMES, k)) {
      bad('compare', `no comparison block belongs on this space; the homes are ${homes}`);
      continue;
    }
    if (!isObject(cmp)) {
      bad('compare', 'must be null or { tradition, body }');
      continue;
    }
    const home = COMPARE_HOMES[k];
    if (cmp.tradition !== home) bad('compare.tradition', `this space is the home of the ${home} block (found ${JSON.stringify(cmp.tradition)})`);
    const tradition = Object.hasOwn(TRADITION_SOURCES, cmp.tradition) ? cmp.tradition : home;
    const own = TRADITION_SOURCES[tradition];
    if (!Array.isArray(cmp.body)) {
      bad('compare.body', 'is not a list of paragraphs');
      continue;
    }
    let quotations = 0;
    for (const p of paragraphsOf(card, 'compare')) {
      p.segs.forEach((seg, j) => {
        const ref = refOf(seg);
        if (!ref) return; // a string, or a malformed segment, which the shape rule reports
        const src = srcOf(ref.id);
        if (src === undefined || src === 'bsb') return; // Scripture is allowed as a reference and is not a tradition quotation
        if (!own.includes(src)) {
          bad(`${p.where}.${j}`, `${ref.id} is from "${src}", which is neither a ${tradition} source nor Scripture`);
          return;
        }
        if (ref.kind === 'quote' && typeof cites[ref.id].quote === 'string') quotations += 1;
      });
    }
    if (quotations < 1 || quotations > 2) bad('compare.body', `${quotations} quotation${quotations === 1 ? '' : 's'} from the ${tradition} sources, it needs one or two`);
  }
  return out.sort();
}

/* quotation count in the Reformed layer ----------------------------- */

// Go deeper quotes one or two short phrases from a confession or theologian. The full Bible verse is separate
// (card.deeper.verse), and a Scripture quotation inside the body is not counted (D-07, D-08). Option notes are
// not counted here: quizOffenders owns their citations.
export function quoteCountOffenders(questions, cites = {}, pool = []) {
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  for (const { label, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    let n = 0;
    for (const p of paragraphsOf(card, 'deeper')) {
      for (const seg of p.segs) {
        const ref = refOf(seg);
        const rec = ref && ref.kind === 'quote' && isObject(cites) ? cites[ref.id] : null;
        if (isObject(rec) && typeof rec.quote === 'string' && rec.src !== 'bsb') n += 1;
      }
    }
    if (n < 1 || n > 2) out.push(`${label} deeper.body: ${n} quotation${n === 1 ? '' : 's'} from a confession or theologian, it needs one or two`);
  }
  return out.sort();
}

/* retired phrases --------------------------------------------------- */

// Card text (every layer and every quiz option) and cite quotes pass the same retired-phrase list as the copy
// module, the source files and the bundle (RESEARCH Pitfall 4). Both sides are normalized first, so case, curly
// quotes and spacing do not hide a phrase.
export function retiredPhraseOffenders(questions, cites = {}, pool = []) {
  const stop = noCards(questions, pool);
  if (stop) return stop;
  const out = [];
  const found = (text) => {
    const n = normalize(text);
    return BANNED_PHRASES.filter((p) => n.includes(p));
  };
  for (const { label, card } of recordsOf(questions, pool)) {
    if (!isObject(card)) continue;
    for (const s of plainStrings(card)) for (const p of found(s.text)) out.push(`${label} ${s.where}: holds the retired phrase "${p}"`);
  }
  if (isObject(cites)) {
    for (const id of Object.keys(cites).sort()) {
      const q = cites[id]?.quote;
      if (typeof q === 'string') for (const p of found(q)) out.push(`cite ${id}: the quote holds the retired phrase "${p}"`);
    }
  }
  return out.sort();
}

/* ═══════════════════ the quiz (QUIZ-03, D-11) ═══════════════════ */

const ERROR_KEYS = ['text', 'kind', 'label', 'note'];
// An error option may also carry an answer tag (Phase 6.1, D-15): the four fields come together, and check V12 in
// src/test-utils/verify.js proves them. A tradition option and the right answer never carry them.
const ERROR_TAG_KEYS = ['tag', 'name', 'nameIn', 'cite'];
const TRADITION_KEYS = ['text', 'kind', 'tradition', 'note'];
const keysFit = (o, required, optional) => {
  const have = Object.keys(o);
  return required.every((k) => have.includes(k)) && have.every((k) => required.includes(k) || optional.includes(k));
};

// A quiz is exactly three options. The first authored option is the right answer and holds only its text. Each
// wrong option is either kind error (a named label of one to four words and a one-line note) or kind tradition (a
// tradition and a note that cites at least one of that tradition's own sources and nothing but those and
// Scripture). An error note may not cite any tradition's own source. A pool record must have a quiz; a fixed
// record needs one only when its space is in fixedRequired. Returns a sorted list of messages.
export function quizOffenders(questions, cites, pool = [], { fixedRequired = [] } = {}) {
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  if (!isObject(cites)) return ['questions: CITES is not an object'];
  if (!Array.isArray(pool)) return ['pool: POOL is not an array'];
  const records = recordsOf(questions, pool);
  if (records.length === 0) return ['questions: there are no cards to check'];
  const out = [];
  const required = new Set((Array.isArray(fixedRequired) ? fixedRequired : []).map(String));
  for (const k of [...required].sort((a, b) => Number(a) - Number(b))) {
    if (!Object.hasOwn(questions, k)) out.push(`space ${k} quiz: is missing`);
  }

  for (const { key, label, kind, card } of records) {
    if (!isObject(card)) continue; // shapeOffenders reports a card that is not a record
    const bad = (field, why) => out.push(`${label} ${field}: ${why}`);
    if (card.quiz === undefined) {
      if (kind === 'pool' || required.has(key)) bad('quiz', 'is missing');
      continue;
    }
    const quiz = card.quiz;
    if (!isObject(quiz) || !sameKeys(quiz, ['options']) || !Array.isArray(quiz.options)) {
      bad('quiz', 'must be { options: [right, wrong, wrong] }');
      continue;
    }
    const options = quiz.options;
    if (options.length !== 3) {
      bad('quiz', `has ${options.length} option${options.length === 1 ? '' : 's'}, it needs exactly 3`);
      continue;
    }

    const texts = [];
    options.forEach((option, i) => {
      const at = `quiz.${i}`;
      if (!isObject(option)) {
        bad(at, 'is not an option record');
        texts.push(null);
        return;
      }
      const textProblem = oneLineProblem(option.text);
      if (textProblem) bad(`${at}.text`, textProblem);
      texts.push(typeof option.text === 'string' ? normalize(option.text) : null);
      if (typeof option.text === 'string' && typeof card.question === 'string' && normalize(option.text) === normalize(card.question) && option.text.trim()) {
        bad(`${at}.text`, "repeats the card's question");
      }

      if (i === 0) {
        if (!sameKeys(option, ['text'])) bad(at, 'the right answer is { text } only');
        return;
      }

      if (option.kind !== 'error' && option.kind !== 'tradition') {
        bad(`${at}.kind`, `kind must be error or tradition (${JSON.stringify(option.kind)})`);
        return;
      }
      if (!(option.kind === 'error' ? keysFit(option, ERROR_KEYS, ERROR_TAG_KEYS) : sameKeys(option, TRADITION_KEYS))) {
        bad(at, option.kind === 'error' ? 'an error option is { text, kind, label, note } only' : 'a tradition option is { text, kind, tradition, note } only');
      }

      if (option.kind === 'error') {
        const n = typeof option.label === 'string' ? words(option.label).length : 0;
        if (!nonEmptyString(option.label)) bad(`${at}.label`, 'is empty; an error option is named');
        else if (/[\r\n]/.test(option.label)) bad(`${at}.label`, 'is not one line');
        else if (n < 1 || n > 4) bad(`${at}.label`, `is ${n} words, a label is one to four words`);
        else if (/[.:]\s*$/.test(option.label)) bad(`${at}.label`, 'may not end with a period or a colon');
      } else if (!TRADITIONS.includes(option.tradition)) {
        bad(`${at}.tradition`, `must be one of ${TRADITIONS.join(', ')} (${JSON.stringify(option.tradition)})`);
      }

      // The note: one non-empty paragraph of segments.
      if (!Array.isArray(option.note) || option.note.length === 0) {
        bad(`${at}.note`, 'is not a non-empty paragraph');
        return;
      }
      for (const p of segmentProblems(option.note, cites)) bad(`${at}.note.${p.at}`, p.why);
      const refs = option.note.map(refOf).filter(Boolean).filter((r) => Object.hasOwn(cites, r.id));
      const srcOf = (r) => cites[r.id]?.src;
      if (option.kind === 'error') {
        for (const r of refs) {
          if (ALL_TRADITION_SOURCES.has(srcOf(r))) bad(`${at}.note`, `${r.id} is from "${srcOf(r)}", a tradition's own source; an error note may not cite it (D-11)`);
        }
      } else if (TRADITIONS.includes(option.tradition)) {
        const own = TRADITION_SOURCES[option.tradition];
        if (!refs.some((r) => own.includes(srcOf(r)))) bad(`${at}.note`, `a tradition note (${option.tradition}) must cite at least one of its own sources (${own.join(', ')})`);
        for (const r of refs) {
          if (!own.includes(srcOf(r)) && srcOf(r) !== 'bsb') bad(`${at}.note`, `${r.id} is from "${srcOf(r)}", which is neither a ${option.tradition} source nor Scripture`);
        }
      }
    });

    for (let a = 0; a < texts.length; a += 1) {
      for (let b = a + 1; b < texts.length; b += 1) {
        if (texts[a] !== null && texts[a] !== '' && texts[a] === texts[b]) bad('quiz', `two options have the same text (options ${a} and ${b})`);
      }
    }
  }
  return out.sort();
}

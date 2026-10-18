// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The record-shape rule for question cards (QST-02, QST-05). shapeOffenders reads QUESTIONS and CITES and returns
// a sorted list of messages, each naming the space and the field, or an empty list when every record is well
// formed. Like the citation checks in verify.js it never passes by checking nothing: no cards is an offender.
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
const ID_PATTERN = /^fixed\.[a-z-]+$/;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

// One line: not empty, no line break, no more than MAX_LINE_WORDS words. Returns a reason or null.
function oneLineProblem(v) {
  if (!nonEmptyString(v)) return 'is empty';
  if (/[\r\n]/.test(v)) return 'is not one line';
  const n = words(v).length;
  if (n > MAX_LINE_WORDS) return `is ${n} words, over the limit of ${MAX_LINE_WORDS}`;
  return null;
}

// A body is a non-empty array of paragraphs; a paragraph is a non-empty array of segments. A segment is a
// string, { cite: id } or { quote: id }, and the id must resolve in cites (a quote segment needs a quote).
function bodyProblems(body, cites) {
  const out = [];
  if (!Array.isArray(body) || body.length === 0) return ['is not a non-empty list of paragraphs'];
  body.forEach((para, i) => {
    if (!Array.isArray(para) || para.length === 0) {
      out.push(`[${i}] is not a non-empty paragraph`);
      return;
    }
    para.forEach((seg, j) => {
      const where = `[${i}].${j}`;
      if (typeof seg === 'string') return;
      const keys = isObject(seg) ? Object.keys(seg) : [];
      if (keys.length !== 1 || (keys[0] !== 'cite' && keys[0] !== 'quote')) {
        out.push(`${where} is not a string, { cite } or { quote }`);
        return;
      }
      const id = seg[keys[0]];
      if (typeof id !== 'string' || !Object.hasOwn(cites, id)) {
        out.push(`${where} names a ${keys[0]} id that does not resolve (${JSON.stringify(id)})`);
        return;
      }
      if (keys[0] === 'quote' && !Object.hasOwn(cites[id], 'quote')) out.push(`${where} is a quote segment but cite ${id} has no quote`);
    });
  });
  return out;
}

export function shapeOffenders(questions, cites) {
  const out = [];
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  if (!isObject(cites)) return ['questions: CITES is not an object'];
  const keys = Object.keys(questions);
  if (keys.length === 0) out.push('questions: there are no cards to check');

  const owners = new Map();
  for (const k of keys) {
    const card = questions[k];
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);
    if (!/^\d+$/.test(k)) bad('key', 'a card is keyed by its space index, a whole number');
    if (!isObject(card)) {
      bad('record', 'is not an object');
      continue;
    }

    if (typeof card.id !== 'string' || !ID_PATTERN.test(card.id)) bad('id', `must look like fixed.some-name (${JSON.stringify(card.id)})`);
    else if (owners.has(card.id)) bad('id', `${card.id} is already used by space ${owners.get(card.id)}`);
    else owners.set(card.id, k);

    if (!VOICE_NAMES.includes(card.voice)) bad('voice', `must be one of ${VOICE_NAMES.join(', ')} (${JSON.stringify(card.voice)})`);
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

    if (card.compare !== null) {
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
const cardKeysOf = (questions) => Object.keys(questions).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));

// A quip or plain answer must score at most READABILITY_MAX, rounded to one decimal, unless the card records
// exceptions.readability.<field> = { allow, why, approvedOn }. An exception needs a number, a reason and an ISO
// approval date (written only at sign-off); it must be in use (a stale one fails) and must cover the score.
export function readabilityOffenders(questions) {
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  const keys = cardKeysOf(questions);
  if (keys.length === 0) return ['questions: there are no cards to check'];
  const out = [];
  for (const k of keys) {
    const card = questions[k];
    if (!isObject(card)) continue; // shapeOffenders reports a card that is not a record
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);
    const table = card.exceptions?.readability;
    if (table !== undefined && !isObject(table)) {
      bad('exceptions.readability', 'must be an object keyed by quip or answer');
      continue;
    }
    for (const name of Object.keys(table ?? {})) {
      if (!GATED_FIELDS.includes(name)) bad(`exceptions.readability.${name}`, 'is not a gated field; use quip or answer');
    }
    for (const field of GATED_FIELDS) {
      const text = card[field];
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
// The only spaces that carry a comparison block, and the tradition each one states (QST-06, D-13).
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
function noCards(questions) {
  if (!isObject(questions)) return ['questions: QUESTIONS is not an object'];
  if (Object.keys(questions).length === 0) return ['questions: there are no cards to check'];
  return null;
}

// The paragraphs of one body of a card, as { where, segs }. A body that is not a list has none.
function paragraphsOf(card, name) {
  const body = name === 'compare' ? card.compare?.body : card.deeper?.body;
  if (!Array.isArray(body)) return [];
  return body.map((para, i) => ({ where: `${name === 'compare' ? 'compare' : 'deeper'}.body[${i}]`, segs: Array.isArray(para) ? para : [para] }));
}

// Every plain string a card shows, as { where, text }: question, quip, answer, discussion prompt, plain segments.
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
    if (!GATED_FIELDS.includes(a.field)) {
      bad(where, `field must be quip or answer (${JSON.stringify(a.field)})`);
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

// Trap cards read warm; a warm quip has no exclamation mark and no satire word; a heavy-topic word in any quip or
// plain answer needs an allowance the user approved at sign-off (ACC-07, Pitfall 17).
export function toneOffenders(questions) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);
    const trap = WARM.includes(Number(k));
    if (trap && card.tone !== 'warm') bad('tone', `a trap card must be warm (found ${JSON.stringify(card.tone)})`);
    if ((trap || card.tone === 'warm') && typeof card.quip === 'string') {
      if (card.quip.includes('!')) bad('quip', 'a warm quip may not use an exclamation mark');
      for (const w of unique(hitsOf(SATIRE_WORDS, card.quip))) bad('quip', `a warm quip may not use the satire word "${w}"`);
    }
    const allowed = allowedWords(card, bad);
    for (const field of GATED_FIELDS) {
      if (typeof card[field] !== 'string') continue;
      for (const w of unique(hitsOf(HEAVY_WORDS, card[field]))) {
        if (!allowed.has(`${field}:${w}`)) bad(field, `heavy-topic word "${w}" needs a tone allowance the user approved`);
      }
    }
  }
  return out.sort();
}

/* fairness -------------------------------------------------------- */

// No card string, in any layer, uses a word on the Catholic denylist; the Castle of Rome quip and answer also avoid
// purgatory and indulgences (ACC-08, D-14).
export function fairnessOffenders(questions) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);
    for (const s of plainStrings(card)) {
      for (const w of unique(hitsOf(CATHOLIC_DENY, s.text))) bad(s.where, `"${w}" is on the Catholic denylist (ACC-08)`);
    }
    if (Number(k) === CASTLE || card.compare?.tradition === 'catholic') {
      for (const field of GATED_FIELDS) {
        if (typeof card[field] !== 'string') continue;
        for (const w of unique(hitsOf(CASTLE_EXTRA, card[field]))) bad(field, `"${w}" may not appear in the Castle of Rome quip or answer`);
      }
    }
  }
  return out.sort();
}

/* voice ----------------------------------------------------------- */

// Each card speaks in its fixed voice, and a narrated card carries no single-quoted span: any words in quotation
// marks on it must be a verified { quote } segment (QST-10, D-12).
export function voiceOffenders(questions) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);
    const expected = Object.hasOwn(VOICES, k) ? VOICES[k] : 'plain';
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
// (QST-06, D-13). cites is CITES.
export function compareOffenders(questions, cites = {}) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  const srcOf = (id) => (isObject(cites) && isObject(cites[id]) ? cites[id].src : undefined);
  const homes = Object.keys(COMPARE_HOMES).sort((a, b) => Number(a) - Number(b)).join(', ');
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    const bad = (field, why) => out.push(`space ${k} ${field}: ${why}`);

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
// (card.deeper.verse), and a Scripture quotation inside the body is not counted (D-07, D-08).
export function quoteCountOffenders(questions, cites = {}) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    let n = 0;
    for (const p of paragraphsOf(card, 'deeper')) {
      for (const seg of p.segs) {
        const ref = refOf(seg);
        const rec = ref && ref.kind === 'quote' && isObject(cites) ? cites[ref.id] : null;
        if (isObject(rec) && typeof rec.quote === 'string' && rec.src !== 'bsb') n += 1;
      }
    }
    if (n < 1 || n > 2) out.push(`space ${k} deeper.body: ${n} quotation${n === 1 ? '' : 's'} from a confession or theologian, it needs one or two`);
  }
  return out.sort();
}

/* retired phrases --------------------------------------------------- */

// Card text and cite quotes pass the same retired-phrase list as the copy module, the source files and the bundle
// (RESEARCH Pitfall 4). Both sides are normalized first, so case, curly quotes and spacing do not hide a phrase.
export function retiredPhraseOffenders(questions, cites = {}) {
  const stop = noCards(questions);
  if (stop) return stop;
  const out = [];
  const found = (text) => {
    const n = normalize(text);
    return BANNED_PHRASES.filter((p) => n.includes(p));
  };
  for (const k of cardKeysOf(questions)) {
    const card = questions[k];
    if (!isObject(card)) continue;
    for (const s of plainStrings(card)) for (const p of found(s.text)) out.push(`space ${k} ${s.where}: holds the retired phrase "${p}"`);
  }
  if (isObject(cites)) {
    for (const id of Object.keys(cites).sort()) {
      const q = cites[id]?.quote;
      if (typeof q === 'string') for (const p of found(q)) out.push(`cite ${id}: the quote holds the retired phrase "${p}"`);
    }
  }
  return out.sort();
}

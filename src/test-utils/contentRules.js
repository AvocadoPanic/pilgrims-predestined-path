// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The record-shape rule for question cards (QST-02, QST-05). shapeOffenders reads QUESTIONS and CITES and returns
// a sorted list of messages, each naming the space and the field, or an empty list when every record is well
// formed. Like the citation checks in verify.js it never passes by checking nothing: no cards is an offender.
//
// The words and sentences of a text are counted in readability.js, which the reading-level rule below also
// uses; they are re-exported here so the shape rule and its tests keep one import path.
import { words, sentences, gradeRounded, READABILITY_MAX } from './readability.js';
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

/* ═══════════════════ tone, voice, fairness and comparison (placeholders for the RED commit) ═══════════════════ */

export const VOICES = {};
export const WARM = [];
export const COMPARE_HOMES = {};
export const SATIRE_WORDS = /(?!)/;
export const HEAVY_WORDS = /(?!)/;
export const CATHOLIC_DENY = /(?!)/;
export const CASTLE_EXTRA = /(?!)/;
export const TRADITION_SOURCES = {};

export function toneOffenders() {
  return [];
}
export function fairnessOffenders() {
  return [];
}
export function voiceOffenders() {
  return [];
}
export function compareOffenders() {
  return [];
}
export function quoteCountOffenders() {
  return [];
}
export function retiredPhraseOffenders() {
  return [];
}

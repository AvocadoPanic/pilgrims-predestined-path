// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The record-shape rule for question cards (QST-02, QST-05). shapeOffenders reads QUESTIONS and CITES and returns
// a sorted list of messages, each naming the space and the field, or an empty list when every record is well
// formed. Like the citation checks in verify.js it never passes by checking nothing: no cards is an offender.

const VOICES = ['plain', 'first-person', 'narrated'];
const TONES = ['wry', 'warm'];
const TRADITIONS = ['catholic', 'lutheran', 'arminian'];
const MAX_LINE_WORDS = 30;
const ID_PATTERN = /^fixed\.[a-z-]+$/;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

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

    if (!VOICES.includes(card.voice)) bad('voice', `must be one of ${VOICES.join(', ')} (${JSON.stringify(card.voice)})`);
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

// Placeholder for the RED commit of plan 04-04 Task 1; the real rule arrives in the next commit.
export function readabilityOffenders() {
  return [];
}

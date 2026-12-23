import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, POOL } from './questions.js';
import * as copy from './copy.js';
import { NOTICES } from './translations.js';

/* The D-13 wording sheet (Phase 7, plan 07-14). The sheet lives at docs/WORDING-SIGNOFF.md, outside .planning/phases/, so archiving a phase folder cannot
   break this deploy-gating test (Phase 8 D-26). What the user approves must be what ships (T-07-25).
   The sheet's "After: " lines are checked against the strings the app ships: a line must equal a string from copy.js, a
   notice from translations.js or a difference-note line, or sit word for word inside one string of a question card. The
   sheet's "Before: " lines must no longer ship, so a rewrite that is undone is reported too. The sheet ends with one
   status line, and a status other than "awaiting sign-off" needs the user's reply with a date under "Reply". */

const SHEET = fileURLToPath(new URL('../../docs/WORDING-SIGNOFF.md', import.meta.url));
const STATUSES = ['awaiting sign-off', 'approved', 'approved with edits'];

function lines(text, label) {
  const re = new RegExp(`^${label}: (.*)$`, 'gm');
  return [...text.matchAll(re)].map((m) => m[1].replace(/\r$/, ''));
}

// Every string a value holds, objects and arrays walked; functions are skipped.
function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

const CARD_STRINGS = strings([...Object.values(QUESTIONS), ...POOL]);
// The copy.js exports and the notices, plus the difference-note lines (the line builder is a function, so its output
// is not a string reachable by walking).
const EXACT_STRINGS = [
  ...strings(Object.values(copy)),
  ...strings(NOTICES),
  ...copy.DIFFERENCES.notes.map((note) => copy.DIFFERENCES.line(note)),
];

// After lines that no shipped string holds.
function notShipped(afterLines, cardStrings = CARD_STRINGS, exactStrings = EXACT_STRINGS) {
  const exact = new Set(exactStrings);
  return afterLines.filter((line) => !exact.has(line) && !cardStrings.some((s) => s.includes(line)));
}

// Before lines that a card still ships.
function stillShipped(beforeLines, cardStrings = CARD_STRINGS) {
  return beforeLines.filter((line) => cardStrings.some((s) => s.includes(line)));
}

function statusOf(text) {
  return [...text.matchAll(/^Status: (.*)$/gm)].map((m) => m[1].trim());
}

// A closed sheet holds the reply as a quotation and a date.
function replyOffenders(text) {
  const status = statusOf(text);
  if (status.length !== 1 || !STATUSES.includes(status[0])) return ['the sheet needs exactly one valid Status line'];
  if (status[0] === 'awaiting sign-off') return [];
  const m = text.match(/^## Reply\s*$([\s\S]*?)^Status: /m);
  const body = m ? m[1] : '';
  const out = [];
  if (!/\d{4}-\d{2}-\d{2}/.test(body)) out.push('the Reply section has no date');
  if (!/^> \S/m.test(body)) out.push('the Reply section has no quoted reply');
  return out;
}

const sheet = readFileSync(SHEET, 'utf8');
const afters = lines(sheet, 'After');
const befores = lines(sheet, 'Before');

describe('the D-13 wording sheet matches what ships (T-07-25)', () => {
  it('lists every rewrite, the three notes with their why sentences, the offline note, the KJV notice and the ESV line', () => {
    expect(befores.length).toBeGreaterThanOrEqual(55);
    // 55 rewrites + 3 notes + 3 why sentences + offline note + KJV notice + 2 ESV lines.
    expect(afters.length).toBeGreaterThanOrEqual(65);
  });

  it('names each shipped difference note line and why sentence, the offline note and the credits wording', () => {
    const expected = [
      ...copy.DIFFERENCES.notes.flatMap((note) => [copy.DIFFERENCES.line(note), note.why]),
      copy.OFFLINE.note,
      NOTICES.kjv,
      copy.BIBLE.credits.esvSentence,
      copy.BIBLE.credits.esvLink,
    ];
    expect(expected.filter((line) => !afters.includes(line))).toEqual([]);
  });

  it('every After line is, verbatim, a string the app ships', () => {
    expect(notShipped(afters)).toEqual([]);
  });

  it('no Before line is still shipped on a card', () => {
    expect(stillShipped(befores)).toEqual([]);
  });

  it('a doctored After line is reported', () => {
    const doctored = afters[0].replace(/\b(\w+)\b/, '$1 indeed');
    expect(doctored).not.toBe(afters[0]);
    expect(notShipped([doctored, afters[1]])).toEqual([doctored]);
    expect(notShipped(['Ready to play offline. The road depends on the Wi-Fi.'])).toHaveLength(1);
  });

  it('a Before line that a card still ships is reported', () => {
    expect(stillShipped([afters[0]])).toEqual([afters[0]]);
  });

  it('has one Status line, and a closed sheet holds the reply with its date', () => {
    expect(replyOffenders(sheet)).toEqual([]);
  });

  it('a closed sheet without a dated, quoted reply is reported; a doubled or invalid status is reported', () => {
    expect(replyOffenders('## Reply\n\n(none)\n\nStatus: approved\n')).toEqual(['the Reply section has no date', 'the Reply section has no quoted reply']);
    expect(replyOffenders('## Reply\n\nReceived 2026-12-19, verbatim:\n\n> approve\n\nStatus: approved\n')).toEqual([]);
    expect(replyOffenders('Status: approved\n\nStatus: approved\n')).toHaveLength(1);
    expect(replyOffenders('Status: maybe\n')).toHaveLength(1);
    expect(replyOffenders('## Reply\n\n(awaiting)\n\nStatus: awaiting sign-off\n')).toEqual([]);
  });

  it('the sheet uses no em-dashes or curly quotes', () => {
    expect(sheet).not.toMatch(/[—‘’“”]/);
  });

  // Phase 8 D-26 (Phase 7 review WR-04): /gsd-cleanup archives phase folders, and this test gates every deploy, so it must not read inside one.
  it('reads the sheet from outside .planning/ (Phase 8 D-26)', () => {
    expect(SHEET.replaceAll('\\', '/')).not.toContain('/.planning/');
  });
});

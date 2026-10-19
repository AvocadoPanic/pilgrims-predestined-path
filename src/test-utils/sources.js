// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// scripts/fetch-sources.mjs imports it too, so the script and the tests fold text the same way.
//
// fold-v1 is the one rule that makes a quotation comparable with the pinned edition it names. Both sides are
// folded before they are compared. Only typography changes: the words and their capital letters stay exact.
// Every non-ASCII code point is built with String.fromCharCode so this file stays pure ASCII.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const FOLD_NAME = 'fold-v1';

const chars = (...codes) => new RegExp('[' + codes.map((c) => String.fromCharCode(c)).join('') + ']', 'g');

const MAP = [
  [chars(0x2018, 0x2019, 0x02bc), "'"], // curly single quotes, modifier apostrophe
  [chars(0x201c, 0x201d), '"'], // curly double quotes
  [chars(0x2013, 0x2014, 0x2212), '-'], // en dash, em dash, minus sign
  [chars(0x2026), '...'], // ellipsis character
  [chars(0x00ad, 0x200b, 0xfeff), ''], // soft hyphen, zero-width space, byte order mark
  [chars(0x00a0), ' '], // no-break space
];

// Unicode NFC, the typography map above, whitespace runs (including line breaks) to one space, trimmed.
export function fold(s) {
  let t = String(s).normalize('NFC');
  for (const [re, to] of MAP) t = t.replace(re, to);
  return t.replace(/\s+/g, ' ').trim();
}

const hasWord = (s) => /[\p{L}\p{N}]/u.test(s);

// A quote is verbatim runs joined by " ... ". Each run must be an exact, case-sensitive substring of the
// folded section text, found in order. Never counts as verified when there is nothing real to match.
//   { ok: true, runs }  or  { ok: false, reason } or { ok: false, failedRun }
export function matchQuote(quote, sectionText) {
  const hay = fold(sectionText ?? '');
  if (!hay) return { ok: false, reason: 'empty section text' };
  const folded = fold(quote ?? '');
  if (!folded) return { ok: false, reason: 'empty quote' };
  const runs = folded.split(/\s*\.\.\.\s*/).filter(Boolean);
  if (runs.length === 0) return { ok: false, reason: 'quote holds only ellipses' };
  if (runs.some((r) => !hasWord(r))) return { ok: false, reason: 'quote holds a run with no words' };
  let from = 0;
  for (const run of runs) {
    const at = hay.indexOf(run, from);
    if (at < 0) return { ok: false, failedRun: run };
    from = at + run.length;
  }
  return { ok: true, runs: runs.length };
}

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/\r/g, ''));

// { registry, extracts } from <root>/sources. A missing folder gives empty objects, so the checks fail on
// "nothing to check" instead of the build crashing before it says why.
export function loadSources(root) {
  const dir = join(root, 'sources');
  const regFile = join(dir, 'registry.json');
  const registry = existsSync(regFile) ? readJson(regFile) : {};
  const exDir = join(dir, 'extracts');
  const extracts = {};
  if (existsSync(exDir)) {
    for (const name of readdirSync(exDir).filter((n) => n.endsWith('.json')).sort()) {
      extracts[name.slice(0, -'.json'.length)] = readJson(join(exDir, name));
    }
  }
  return { registry, extracts };
}

// The stored record of one cited section, or undefined.
export function sectionOf(loaded, src, loc) {
  const sections = loaded?.extracts?.[src]?.sections;
  return sections && Object.hasOwn(sections, loc) ? sections[loc] : undefined;
}

// One anchor string from the copy module's ANCHORS table, read as a source and a section locator. Returns
//   { src, loc }   a section of a registered source (wcf, dort, inst, remon)
//   { work }       a registered work as a whole ('Dort, the five heads of doctrine')
//   null           anything else, which is an offender
// scripts/fetch-sources.mjs uses this to request the sections the anchors name, and anchorOffenders in
// verify.js uses it to check that they were extracted.
export function parseAnchor(anchor) {
  if (typeof anchor !== 'string') return null;
  let m = /^WCF (\d+\.\d+)$/.exec(anchor);
  if (m) return { src: 'wcf', loc: m[1] };
  m = /^Dort (I|II|III\/IV|V)\.(\d+)$/.exec(anchor);
  if (m) return { src: 'dort', loc: `${m[1]}.${m[2]}` };
  m = /^Calvin, Institutes (III\.\d+\.\d+) \(Beveridge 1845\)$/.exec(anchor);
  if (m) return { src: 'inst', loc: m[1] };
  m = /^Remonstrance Art\. (I|II|III|IV|V)$/.exec(anchor);
  if (m) return { src: 'remon', loc: `Art. ${m[1]}` };
  if (anchor === 'Dort, the five heads of doctrine') return { work: 'dort' };
  return null;
}

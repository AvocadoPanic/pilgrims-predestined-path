import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';
import { ORNAMENTS, RETIRED_TEXT_COLORS } from './tokens.js';

// LAY-04 at the source (D-17, UI-SPEC "Verification Hooks" tests 2 and 3): no .jsx file under src brings back a
// retired text color, sets a text color or a text fill to a literal in place of a token, sets an HTML font size to a
// literal in place of one of the four text-unit sizes, or uses a font weight other than 400 or 700. Tests, the test
// support folder and the recorded fixture are skipped. QuestionMarker.jsx is exempt by name from the literal color
// rules: its gold "?" over a dark halo is a Phase 5 graphic mark, held by its own test.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(ROOT, 'src');
const SKIPPED = [`${sep}test-utils${sep}`, `${sep}__fixtures__${sep}`];
const LITERAL_COLOR_EXEMPT = ['src/QuestionMarker.jsx'];

const sourceFiles = () =>
  readdirSync(SRC, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.jsx') && !e.name.includes('.test.'))
    .map((e) => join(e.parentPath, e.name))
    .filter((p) => !SKIPPED.some((s) => p.includes(s)));
const rel = (f) => f.slice(ROOT.length).replace(/\\/g, '/');
const read = (f) => readFileSync(f, 'utf8').replace(/\r/g, '');

/* The rules, each a function from source text to a list of offending snippets. */
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 1. A retired text color anywhere, as a whole hex literal in either letter case.
export const retiredColors = (src) =>
  RETIRED_TEXT_COLORS.flatMap((c) => [...src.matchAll(new RegExp(`${escape(c)}(?![0-9a-f])`, 'gi'))].map((m) => m[0]));

// 2. A style color set to a quoted color literal (hex or rgb) in place of a token. backgroundColor and borderColor
//    are not text colors, and the word boundary keeps them out.
export const literalColors = (src) => [...src.matchAll(/\bcolor\s*:\s*["'`](?:#|rgba?\()[^"'`]*["'`]/gi)].map((m) => m[0]);

// 3. An svg text fill set to a quoted color literal, unless the text is one of the two ornament glyphs.
export const literalTextFills = (src) =>
  [...src.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)]
    .filter((m) => /\bfill\s*=\s*(?:["'`]|\{\s*["'`])(?:#|rgba?\()/i.test(m[1]) && !ORNAMENTS.includes(m[2].trim()))
    .map((m) => m[0].replace(/\s+/g, ' ').slice(0, 80));

// 4. An HTML style font size given as a quoted or numeric literal (sizes come from SIZE in the tokens module).
//    Svg attributes are written fontSize="..." with an equals sign and are not matched.
export const literalFontSizes = (src) => [...src.matchAll(/\bfontSize\s*:\s*["'`\d][^,}\n]*/g)].map((m) => m[0]);

// 5. A style font weight that is not 400 or 700: the value may be 400, 700 or a condition choosing between them.
export const offWeights = (src) =>
  [...src.matchAll(/\bfontWeight\s*:\s*([^,}\n]+)/g)]
    .filter((m) => {
      const v = m[1].trim();
      const plain = /^(?:\d+|[\w.!]+\s*\?\s*\d+\s*:\s*\d+)$/.test(v);
      return !plain || (v.match(/\d{3,}/g) || []).some((n) => n !== '400' && n !== '700');
    })
    .map((m) => m[0]);

describe('style source scan (LAY-04)', () => {
  const files = sourceFiles();

  it('scans a real set of .jsx files (Edge LAY-04 empty)', () => {
    expect(files.length).toBeGreaterThanOrEqual(8);
    const names = files.map(rel);
    for (const n of ['src/App.jsx', 'src/layout/playScreen.jsx', 'src/layout/setupScreen.jsx', 'src/QuestionCard.jsx', 'src/layout/SVGBoard.jsx']) expect(names).toContain(n);
    expect(names.some((n) => n.includes('.test.') || n.includes('test-utils') || n.includes('__fixtures__'))).toBe(false);
  });

  it('finds no retired text color in any file', () => {
    expect(files.flatMap((f) => retiredColors(read(f)).map((s) => `${rel(f)}: ${s}`))).toEqual([]);
  });

  it('finds no literal text color or text fill outside QuestionMarker.jsx', () => {
    const scanned = files.filter((f) => !LITERAL_COLOR_EXEMPT.includes(rel(f)));
    expect(scanned.length).toBe(files.length - LITERAL_COLOR_EXEMPT.length);
    expect(scanned.flatMap((f) => [...literalColors(read(f)), ...literalTextFills(read(f))].map((s) => `${rel(f)}: ${s}`))).toEqual([]);
  });

  it('finds no literal HTML font size and no weight other than 400 or 700', () => {
    expect(files.flatMap((f) => [...literalFontSizes(read(f)), ...offWeights(read(f))].map((s) => `${rel(f)}: ${s}`))).toEqual([]);
  });
});

describe('each scan rule bites on a made-up source string', () => {
  it('rule 1: a retired color in either case, and not a longer hex that starts the same', () => {
    expect(retiredColors('fill="#C0392B"')).toEqual(['#C0392B']);
    expect(retiredColors('color:"#6a5a4a"')).toEqual(['#6a5a4a']);
    expect(retiredColors('border:"1px solid #bbbbbb"')).toEqual([]);
  });

  it('rule 2: a quoted hex or rgb color, but not a token or a background color', () => {
    expect(literalColors('style={{color:"#123456"}}')).toHaveLength(1);
    expect(literalColors("style={{ color: 'rgba(240,230,211,0.5)' }}")).toHaveLength(1);
    expect(literalColors('style={{color:TEXT,backgroundColor:"#000"}}')).toEqual([]);
  });

  it('rule 3: a literal fill on svg text, but not on an ornament glyph', () => {
    expect(literalTextFills('<text x="1" fill="#daa520">START</text>')).toHaveLength(1);
    expect(literalTextFills('<text x="1" fill={"#fff"}>{n}</text>')).toHaveLength(1);
    expect(literalTextFills(`<text x="1" fill="#daa520">${ORNAMENTS[0]}</text>`)).toEqual([]);
    expect(literalTextFills('<text x="1" fill={ACCENT}>{name}</text>')).toEqual([]);
  });

  it('rule 4: a quoted or numeric HTML font size, but not a token or an svg attribute', () => {
    expect(literalFontSizes('style={{fontSize:"15px"}}')).toHaveLength(1);
    expect(literalFontSizes('style={{ fontSize: 14 }}')).toHaveLength(1);
    expect(literalFontSizes('style={{fontSize:SIZE.body}}')).toEqual([]);
    expect(literalFontSizes('<text fontSize="7">x</text>')).toEqual([]);
  });

  it('rule 5: a weight other than 400 or 700, including a word', () => {
    expect(offWeights('style={{fontWeight:600}}')).toHaveLength(1);
    expect(offWeights("style={{fontWeight:'bold'}}")).toHaveLength(1);
    expect(offWeights('style={{fontWeight:on?700:600}}')).toHaveLength(1);
    expect(offWeights('style={{fontWeight:on?700:400,fontWeight: 400}}')).toEqual([]);
  });
});

import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITES } from './questions.js';
import { fold } from '../test-utils/sources.js';
import { BANNED_PHRASES, normalize } from '../test-utils/bannedPhrases.js';
import * as bsb from './verses/bsb.js';
import * as kjv from './verses/kjv.js';
import * as net from './verses/net.js';

// BIB-04 coverage gate (D-02, D-04 as amended by D-21): the committed verse stores hold exactly the references
// the cards use, as whole verses. Failure messages name the translation and the reference only, never the verse
// text, so a failing run prints no scripture.
const STORES = { bsb, kjv, net };
const REFS = [...new Set(Object.values(CITES).filter((c) => c.src === 'bsb').map((c) => c.loc))].sort();

describe('verse stores: coverage of the card references (BIB-04)', () => {
  it('the cards cite 99 distinct scripture references', () => {
    expect(REFS.length).toBe(99);
  });

  for (const [id, store] of Object.entries(STORES)) {
    it(`${id} holds exactly the card references, no more and no fewer`, () => {
      const keys = Object.keys(store.verses);
      const missing = REFS.filter((r) => !keys.includes(r)).map((r) => `${id} ${r}`);
      const extra = keys.filter((k) => !REFS.includes(k)).map((k) => `${id} ${k}`);
      expect({ missing, extra }).toEqual({ missing: [], extra: [] });
    });

    it(`${id} holds a non-empty string for every reference`, () => {
      const bad = REFS.filter((r) => typeof store.verses[r] !== 'string' || store.verses[r].length === 0).map((r) => `${id} ${r}`);
      expect(bad).toEqual([]);
    });

    it(`${id} carries provenance meta`, () => {
      const m = store.meta;
      expect(m.id).toBe(id);
      for (const field of ['source', 'url', 'retrievedAt', 'method', 'edition']) {
        expect(typeof m[field] === 'string' && m[field].length > 0, `${id} meta.${field}`).toBe(true);
      }
      expect(m.retrievedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  }

  it('there is no fourth verse store (D-21)', () => {
    const dir = fileURLToPath(new URL('./verses/', import.meta.url));
    expect(existsSync(dir + 'esv.js')).toBe(false);
  });
});

// The defect checks. Each returns "<id> <loc>" strings only, so a failure names the translation and the
// reference and never prints a verse.
const MARKERS = [
  /\\/, // USFM backslash codes
  /\|\s*strong/i, // strong-number attribute bars
  /\|/, // any leftover attribute bar
  /¶/, // pilcrow
  /<\/?[a-zA-Z][^>]*>/, // HTML tags
  /\{\{|\}\}|\$\{/, // template braces
  /\[TODO/i,
];

const emptyDefects = (id, verses) =>
  Object.keys(verses).filter((loc) => typeof verses[loc] !== 'string' || verses[loc].trim() === '').map((loc) => `${id} ${loc}`);
const paddingDefects = (id, verses) =>
  Object.keys(verses).filter((loc) => typeof verses[loc] === 'string' && verses[loc].trim() !== '' && verses[loc] !== verses[loc].trim()).map((loc) => `${id} ${loc}`);
const markerDefects = (id, verses) =>
  Object.keys(verses).filter((loc) => typeof verses[loc] === 'string' && MARKERS.some((re) => re.test(verses[loc]))).map((loc) => `${id} ${loc}`);
const phraseDefects = (id, verses) =>
  Object.keys(verses)
    .filter((loc) => typeof verses[loc] === 'string' && BANNED_PHRASES.some((p) => normalize(verses[loc]).includes(p)))
    .map((loc) => `${id} ${loc}`);

describe('verse stores: the defect checks catch a doctored store (BIB-04 edge: empty)', () => {
  const clean = { 'Romans 9:22': 'A plain verse.' };
  it('a clean store has no defect', () => {
    expect(emptyDefects('x', clean)).toEqual([]);
    expect(paddingDefects('x', clean)).toEqual([]);
    expect(markerDefects('x', clean)).toEqual([]);
  });
  it('an empty or whitespace-only verse is reported by id and reference only', () => {
    expect(emptyDefects('x', { 'Romans 9:22': '', 'John 3:16': '   ', 'Acts 2:1': 'ok' })).toEqual(['x Romans 9:22', 'x John 3:16']);
    expect(emptyDefects('x', { 'Romans 9:22': undefined })).toEqual(['x Romans 9:22']);
  });
  it('leading or trailing whitespace is reported by id and reference only', () => {
    expect(paddingDefects('x', { 'Romans 9:22': ' text', 'John 3:16': 'text ', 'Acts 2:1': 'text\n', 'Acts 2:2': 'text' })).toEqual([
      'x Romans 9:22',
      'x John 3:16',
      'x Acts 2:1',
    ]);
  });
  it('each parse marker is reported by id and reference only', () => {
    const marked = {
      'Romans 1:1': 'word \\add more',
      'Romans 1:2': 'word|strong="G1"',
      'Romans 1:3': '¶ word',
      'Romans 1:4': 'a <b>word</b>',
      'Romans 1:5': 'a {{word}}',
      'Romans 1:6': 'a [TODO fix] word',
      'Romans 1:7': 'a clean word',
    };
    expect(markerDefects('x', marked)).toEqual(['x Romans 1:1', 'x Romans 1:2', 'x Romans 1:3', 'x Romans 1:4', 'x Romans 1:5', 'x Romans 1:6']);
  });
  it('a retired phrase in a verse is reported by id and reference only', () => {
    expect(phraseDefects('x', { 'Romans 9:22': 'The Decree Is Sealed here', 'John 3:16': 'fine' })).toEqual(['x Romans 9:22']);
  });
});

describe('verse stores: gates on the committed stores', () => {
  for (const [id, store] of Object.entries(STORES)) {
    it(`${id}: no empty verse`, () => expect(emptyDefects(id, store.verses)).toEqual([]));
    it(`${id}: no padded verse`, () => expect(paddingDefects(id, store.verses)).toEqual([]));
    it(`${id}: no parse marker left in a verse`, () => expect(markerDefects(id, store.verses)).toEqual([]));
    it(`${id}: no retired phrase in a verse`, () => expect(phraseDefects(id, store.verses)).toEqual([]));
  }
});

describe('BSB store is tied to the verified extract (D-02, D-03)', () => {
  const extract = JSON.parse(readFileSync(fileURLToPath(new URL('../../sources/extracts/bsb.json', import.meta.url)), 'utf8')).sections;

  it('the pinned extract holds the same 99 references', () => {
    expect(Object.keys(extract).sort()).toEqual(REFS);
  });

  it('for all 99 references the folded store text equals the pinned extract', () => {
    const bad = REFS.filter((r) => fold(bsb.verses[r]) !== fold(extract[r].text)).map((r) => `bsb ${r}`);
    expect(bad).toEqual([]);
  });

  it('for the 57 quoted records the folded store text equals the card quote', () => {
    const quoted = Object.entries(CITES).filter(([, c]) => c.src === 'bsb' && c.quote);
    expect(quoted.length).toBe(57);
    const bad = quoted.filter(([, c]) => fold(bsb.verses[c.loc]) !== fold(c.quote)).map(([id, c]) => `bsb ${c.loc} (${id})`);
    expect(bad).toEqual([]);
  });

  it('the store keeps the curly marks the source prints (D-03: no re-punctuation)', () => {
    const curly = REFS.filter((r) => /[‘’“”]/.test(bsb.verses[r]));
    expect(curly.length).toBeGreaterThan(0);
    const bad = curly.filter((r) => bsb.verses[r] === fold(bsb.verses[r]));
    expect(bad).toEqual([]);
  });
});

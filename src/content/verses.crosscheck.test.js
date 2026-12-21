import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITES } from './questions.js';
import * as bsb from './verses/bsb.js';
import * as kjv from './verses/kjv.js';
import * as net from './verses/net.js';

// BIB-04 second-source cross-check (D-01, D-04): every stored verse is proved against an independent second
// source without a second copy of any text. scripts/verses/crosscheck.json holds the SHA-256 of the second
// source's lowercase letters-and-digits skeleton per reference; this test recomputes the skeleton of each stored
// verse and compares. It needs no network. Failure messages name the translation and the reference only, never
// verse text, so a failing run prints no scripture.
const STORES = { bsb, kjv, net };
const REFS = [...new Set(Object.values(CITES).filter((c) => c.src === 'bsb').map((c) => c.loc))].sort();
const CHECK = JSON.parse(readFileSync(fileURLToPath(new URL('../../scripts/verses/crosscheck.json', import.meta.url)), 'utf8'));

const skeletonHash = (text) => createHash('sha256').update(text.toLowerCase().replace(/[^a-z0-9]/g, '')).digest('hex');

// References whose stored verse does not match the second-source hash.
const mismatches = (verses, entry) => Object.keys(entry.hashes).filter((ref) => skeletonHash(verses[ref]) !== entry.hashes[ref]).sort();

// Reports, by translation and reference only: a mismatch outside the named drift list, and a drift entry that no
// longer mismatches (stale), so the list can neither hide a new problem nor outlive its cause.
function driftReport(id, verses, entry) {
  const bad = mismatches(verses, entry);
  const unexpected = bad.filter((ref) => !entry.editionDrift.includes(ref)).map((ref) => `${id} ${ref} mismatch`);
  const stale = entry.editionDrift.filter((ref) => !bad.includes(ref)).map((ref) => `${id} ${ref} stale drift entry`);
  return [...unexpected, ...stale];
}

describe('verse stores: second-source cross-check (D-01, BIB-04)', () => {
  it('the hash file has exactly the bsb, kjv and net records', () => {
    expect(Object.keys(CHECK).sort()).toEqual(['bsb', 'kjv', 'net']);
  });

  for (const [id, store] of Object.entries(STORES)) {
    const entry = CHECK[id];

    it(`${id}: the record carries source, url and a checkedOn date`, () => {
      expect(typeof entry.source === 'string' && entry.source.length > 0, `${id} source`).toBe(true);
      expect(typeof entry.url === 'string' && /^https:\/\//.test(entry.url), `${id} url`).toBe(true);
      expect(entry.checkedOn, `${id} checkedOn`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it(`${id}: the record holds a hash for every card reference and nothing else`, () => {
      const keys = Object.keys(entry.hashes).sort();
      const missing = REFS.filter((r) => !keys.includes(r)).map((r) => `${id} ${r}`);
      const extra = keys.filter((k) => !REFS.includes(k)).map((k) => `${id} ${k}`);
      expect({ missing, extra }).toEqual({ missing: [], extra: [] });
    });

    it(`${id}: the record holds hashes only, no verse text`, () => {
      const notHash = Object.keys(entry.hashes).filter((r) => !/^[0-9a-f]{64}$/.test(entry.hashes[r])).map((r) => `${id} ${r}`);
      expect(notHash).toEqual([]);
    });

    it(`${id}: every stored verse matches the second source, apart from the named drift list`, () => {
      expect(driftReport(id, store.verses, entry)).toEqual([]);
    });
  }

  it('bsb and kjv have no exceptions', () => {
    expect(CHECK.bsb.editionDrift).toEqual([]);
    expect(CHECK.kjv.editionDrift).toEqual([]);
  });

  it('net edition drift is a short, named list that is a subset of the card references', () => {
    expect(CHECK.net.editionDrift.length).toBeLessThanOrEqual(10);
    const unknown = CHECK.net.editionDrift.filter((r) => !REFS.includes(r)).map((r) => `net ${r}`);
    expect(unknown).toEqual([]);
  });
});

describe('verse stores: the cross-check can fail (doctored cases)', () => {
  const verses = { 'Romans 9:22': 'What if God, willing to shew his wrath', 'John 3:16': 'For God so loved the world' };
  const hashes = { 'Romans 9:22': skeletonHash(verses['Romans 9:22']), 'John 3:16': skeletonHash(verses['John 3:16']) };

  it('a clean store with an empty drift list reports nothing', () => {
    expect(driftReport('x', verses, { hashes, editionDrift: [] })).toEqual([]);
  });

  it('punctuation and spacing alone never raise a mismatch', () => {
    const spaced = { ...verses, 'John 3:16': '  For God so loved, the world!  ' };
    expect(driftReport('x', spaced, { hashes, editionDrift: [] })).toEqual([]);
  });

  it('a new mismatch is reported by translation and reference only', () => {
    const doctored = { ...verses, 'John 3:16': 'For God so hated the world' };
    const report = driftReport('x', doctored, { hashes, editionDrift: [] });
    expect(report).toEqual(['x John 3:16 mismatch']);
    expect(report.join(' ')).not.toMatch(/hated/);
  });

  it('a stale drift entry is reported by translation and reference only', () => {
    expect(driftReport('x', verses, { hashes, editionDrift: ['Romans 9:22'] })).toEqual(['x Romans 9:22 stale drift entry']);
  });

  it('a listed drift entry that still mismatches is accepted, while a second mismatch is not', () => {
    const doctored = { 'Romans 9:22': 'What if God, willing to hide his wrath', 'John 3:16': 'For God so hated the world' };
    expect(driftReport('x', doctored, { hashes, editionDrift: ['Romans 9:22'] })).toEqual(['x John 3:16 mismatch']);
  });
});

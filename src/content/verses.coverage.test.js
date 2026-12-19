import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITES } from './questions.js';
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

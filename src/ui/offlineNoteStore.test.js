import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createOfflineNoteStore, OFFLINE_NOTE_KEY } from './offlineNoteStore.js';

const memoryStorage = (initial = {}) => {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => {
      m.set(k, String(v));
    },
    removeItem: (k) => {
      m.delete(k);
    },
    raw: m,
  };
};

const throwingStorage = () => ({
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
});

describe('offline note store: the shown-once flag (D-14)', () => {
  it('keeps the flag under ppp:offline-note, a key in the project namespace', () => {
    expect(OFFLINE_NOTE_KEY).toBe('ppp:offline-note');
  });

  it('reads not shown when nothing is stored', () => {
    expect(createOfflineNoteStore({ storage: memoryStorage() }).readShown()).toBe(false);
  });

  it("reads shown only for the exact stored string 'shown'", () => {
    expect(createOfflineNoteStore({ storage: memoryStorage({ [OFFLINE_NOTE_KEY]: 'shown' }) }).readShown()).toBe(true);
  });

  it.each(['Shown', 'SHOWN', 'true', '1', '', ' shown', 'shown ', 'yes', 'off', '{"shown":true}'])('reads a foreign value %j as not shown', (value) => {
    expect(createOfflineNoteStore({ storage: memoryStorage({ [OFFLINE_NOTE_KEY]: value }) }).readShown()).toBe(false);
  });

  it("writes the exact string 'shown' and reads it back", () => {
    const storage = memoryStorage();
    const store = createOfflineNoteStore({ storage });
    store.writeShown();
    expect(storage.raw.get(OFFLINE_NOTE_KEY)).toBe('shown');
    expect(store.readShown()).toBe(true);
    expect(createOfflineNoteStore({ storage }).readShown()).toBe(true);
  });

  it('never throws on a blocked storage and keeps the write for the visit', () => {
    const store = createOfflineNoteStore({ storage: throwingStorage() });
    expect(() => store.readShown()).not.toThrow();
    expect(store.readShown()).toBe(false);
    expect(() => store.writeShown()).not.toThrow();
    expect(store.readShown()).toBe(true);
  });

  it('keeps the write in memory when storage refuses it, as a full quota would', () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new DOMException('quota', 'QuotaExceededError');
    };
    const store = createOfflineNoteStore({ storage });
    expect(() => store.writeShown()).not.toThrow();
    expect(store.readShown()).toBe(true);
  });

  it('works with no storage at all', () => {
    const store = createOfflineNoteStore({ storage: null });
    expect(store.readShown()).toBe(false);
    store.writeShown();
    expect(store.readShown()).toBe(true);
  });

  it('imports nothing', () => {
    const src = readFileSync(fileURLToPath(new URL('./offlineNoteStore.js', import.meta.url)), 'utf8');
    expect(/^\s*import\b/m.test(src)).toBe(false);
  });
});

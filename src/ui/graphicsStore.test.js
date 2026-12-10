import { describe, it, expect } from 'vitest';
import { createGraphicsStore, GRAPHICS_KEY, GRAPHICS_CHOICES } from './graphicsStore.js';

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

// A storage that reads but refuses writes, as a full quota would.
const fullStorage = (initial = {}) => {
  const s = memoryStorage(initial);
  s.setItem = () => {
    throw new DOMException('quota', 'QuotaExceededError');
  };
  return s;
};

describe('graphics store: the remembered Graphics choice (D-02)', () => {
  it('keeps the choice under ppp:graphics, a key in the project namespace, and offers the four choices', () => {
    expect(GRAPHICS_KEY).toBe('ppp:graphics');
    expect(GRAPHICS_CHOICES).toEqual(['auto', 'high', 'low', 'classic']);
  });

  it('reads auto when nothing is stored', () => {
    expect(createGraphicsStore({ storage: memoryStorage() }).readGraphics()).toBe('auto');
  });

  it.each(['auto', 'high', 'low', 'classic'])('reads the exact stored string %j back', (v) => {
    expect(createGraphicsStore({ storage: memoryStorage({ [GRAPHICS_KEY]: v }) }).readGraphics()).toBe(v);
  });

  it.each(['auto', 'high', 'low', 'classic'])('writes %j under ppp:graphics and a later store reads it (a reload)', (v) => {
    const storage = memoryStorage();
    createGraphicsStore({ storage }).writeGraphics(v);
    expect(storage.raw.get(GRAPHICS_KEY)).toBe(v);
    expect(createGraphicsStore({ storage }).readGraphics()).toBe(v);
  });

  // Another project on the same origin may write this key: only the four exact strings mean anything.
  it.each(['HIGH', 'High', ' high', 'high ', 'true', '{"tier":"high"}', '1', 'ultra', ''])(
    'reads auto for the stored value %j',
    (v) => {
      expect(createGraphicsStore({ storage: memoryStorage({ [GRAPHICS_KEY]: v }) }).readGraphics()).toBe('auto');
    },
  );

  it('stores nothing for a write outside the four values', () => {
    const storage = memoryStorage();
    const s = createGraphicsStore({ storage });
    for (const bad of ['ultra', 'HIGH', '', null, undefined, 7, true, { tier: 'high' }]) s.writeGraphics(bad);
    expect(storage.raw.size).toBe(0);
    expect(s.readGraphics()).toBe('auto');
  });

  it('a rejected write leaves the earlier choice in place', () => {
    const storage = memoryStorage();
    const s = createGraphicsStore({ storage });
    s.writeGraphics('low');
    s.writeGraphics('ultra');
    expect(storage.raw.get(GRAPHICS_KEY)).toBe('low');
    expect(s.readGraphics()).toBe('low');
  });

  it('writes nothing but the one key', () => {
    const storage = memoryStorage();
    const s = createGraphicsStore({ storage });
    s.writeGraphics('high');
    s.writeGraphics('classic');
    expect([...storage.raw.keys()]).toEqual([GRAPHICS_KEY]);
  });

  it('never throws when every storage call throws, reads auto, and keeps the choice for the visit', () => {
    const s = createGraphicsStore({ storage: throwingStorage() });
    expect(() => s.readGraphics()).not.toThrow();
    expect(s.readGraphics()).toBe('auto');
    expect(() => s.writeGraphics('low')).not.toThrow();
    expect(s.readGraphics()).toBe('low');
    s.writeGraphics('classic');
    expect(s.readGraphics()).toBe('classic');
  });

  it('keeps the choice for the visit when a write fails on a full storage', () => {
    const s = createGraphicsStore({ storage: fullStorage() });
    expect(() => s.writeGraphics('high')).not.toThrow();
    expect(s.readGraphics()).toBe('high');
  });

  it('works in memory when there is no storage at all', () => {
    const s = createGraphicsStore({ storage: null });
    expect(s.readGraphics()).toBe('auto');
    s.writeGraphics('classic');
    expect(s.readGraphics()).toBe('classic');
  });

  it('loads in Node, where the default storage is absent, and works in memory', () => {
    const s = createGraphicsStore();
    expect(s.readGraphics()).toBe('auto');
    s.writeGraphics('low');
    expect(s.readGraphics()).toBe('low');
  });
});

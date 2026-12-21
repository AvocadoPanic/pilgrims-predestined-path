import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createLargeTextStore, LARGE_KEY } from './largeTextStore.js';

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

describe('large text store: the remembered big-type setting (D-09, BIB-05)', () => {
  it('keeps the setting under ppp:large, a key in the project namespace', () => {
    expect(LARGE_KEY).toBe('ppp:large');
  });

  it('reads off when nothing is stored', () => {
    expect(createLargeTextStore({ storage: memoryStorage() }).readLarge()).toBe(false);
  });

  it("reads on only for the exact stored string 'on'", () => {
    expect(createLargeTextStore({ storage: memoryStorage({ [LARGE_KEY]: 'on' }) }).readLarge()).toBe(true);
  });

  it("reads off for the stored string 'off'", () => {
    expect(createLargeTextStore({ storage: memoryStorage({ [LARGE_KEY]: 'off' }) }).readLarge()).toBe(false);
  });

  // Another project on the same origin may write this key: anything but the exact 'on' means off.
  it.each(['On', 'ON', ' on', 'on ', 'true', 'TRUE', '1', 'yes', '', '{"large":true}', '[]', 'null', 'undefined', 'toString', '__proto__', '\u0000on', 'o\u00f1'])('reads off for the stored value %j', (v) => {
    expect(createLargeTextStore({ storage: memoryStorage({ [LARGE_KEY]: v }) }).readLarge()).toBe(false);
  });

  it("writes 'on' and 'off' under ppp:large and a later store reads the setting back (a reload)", () => {
    const storage = memoryStorage();
    const s = createLargeTextStore({ storage });
    s.writeLarge(true);
    expect(storage.raw.get(LARGE_KEY)).toBe('on');
    expect(s.readLarge()).toBe(true);
    expect(createLargeTextStore({ storage }).readLarge()).toBe(true);
    s.writeLarge(false);
    expect(storage.raw.get(LARGE_KEY)).toBe('off');
    expect(s.readLarge()).toBe(false);
    expect(createLargeTextStore({ storage }).readLarge()).toBe(false);
  });

  it('writes nothing but the one key', () => {
    const storage = memoryStorage();
    const s = createLargeTextStore({ storage });
    s.writeLarge(true);
    s.writeLarge(false);
    expect([...storage.raw.keys()]).toEqual([LARGE_KEY]);
  });

  it('writes only the two exact strings, whatever it is handed', () => {
    for (const v of ['on', 1, {}, null, undefined, 'true', 0, '']) {
      const storage = memoryStorage();
      createLargeTextStore({ storage }).writeLarge(v);
      expect(['off', 'on']).toContain(storage.raw.get(LARGE_KEY));
    }
    const storage = memoryStorage();
    createLargeTextStore({ storage }).writeLarge('true');
    expect(storage.raw.get(LARGE_KEY)).toBe('off');
  });

  it('a stored foreign value is left alone until a write replaces it', () => {
    const storage = memoryStorage({ [LARGE_KEY]: 'banana' });
    const s = createLargeTextStore({ storage });
    expect(s.readLarge()).toBe(false);
    expect(storage.raw.get(LARGE_KEY)).toBe('banana');
    s.writeLarge(true);
    expect(storage.raw.get(LARGE_KEY)).toBe('on');
  });

  it('never throws when storage is blocked: a read is off and a write holds for the visit', () => {
    const s = createLargeTextStore({ storage: throwingStorage() });
    expect(() => s.readLarge()).not.toThrow();
    expect(s.readLarge()).toBe(false);
    expect(() => s.writeLarge(true)).not.toThrow();
    expect(s.readLarge()).toBe(true);
    s.writeLarge(false);
    expect(s.readLarge()).toBe(false);
  });

  it('never throws when storage is full: the setting holds in memory for the visit', () => {
    const s = createLargeTextStore({ storage: fullStorage() });
    expect(() => s.writeLarge(true)).not.toThrow();
    expect(s.readLarge()).toBe(true);
  });

  it('has no storage at all (null): reads off, and a write holds for the visit', () => {
    const s = createLargeTextStore({ storage: null });
    expect(s.readLarge()).toBe(false);
    s.writeLarge(true);
    expect(s.readLarge()).toBe(true);
  });

  it('reads the platform storage lazily and survives a getter that throws', () => {
    const had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    try {
      const s = createLargeTextStore();
      expect(s.readLarge()).toBe(false);
      s.writeLarge(true);
      expect(s.readLarge()).toBe(true);
    } finally {
      if (had) Object.defineProperty(globalThis, 'localStorage', had);
      else delete globalThis.localStorage;
    }
  });

  it('never parses, trims or shows the stored value', () => {
    const source = readFileSync(fileURLToPath(new URL('./largeTextStore.js', import.meta.url)), 'utf8');
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const banned of ['JSON.parse', 'parseInt', 'Number(', '.trim(', 'toLowerCase', 'toUpperCase']) expect(code).not.toContain(banned);
  });
});

import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createLayoutStore, createMotionStore, WIDE_QUERY, SHORT_QUERY, REDUCED_QUERY } from './layoutStore.js';

// A fake matchMedia over a viewport object the test can change. It knows only the two queries the store may ask
// for; any other query string is recorded in `unknown` (which every test checks) and then throws.
function fakeMedia(view) {
  const asked = [];
  const unknown = [];
  const lists = new Map();
  const judge = {
    // CSS calls a viewport landscape only when it is wider than it is high, so a square one is portrait.
    [WIDE_QUERY]: () => view.w > view.h && view.w >= 700,
    [SHORT_QUERY]: () => view.h <= 539.98,
  };
  const matchMedia = (query) => {
    asked.push(query);
    if (!Object.hasOwn(judge, query)) {
      unknown.push(query);
      throw new Error('unknown media query: ' + query);
    }
    if (!lists.has(query)) {
      const listeners = new Set();
      lists.set(query, {
        listeners,
        list: {
          media: query,
          get matches() {
            return judge[query]();
          },
          addEventListener: (type, cb) => {
            if (type === 'change') listeners.add(cb);
          },
          removeEventListener: (type, cb) => {
            if (type === 'change') listeners.delete(cb);
          },
        },
      });
    }
    return lists.get(query).list;
  };
  const fire = (query) => [...lists.get(query).listeners].forEach((cb) => cb({ media: query, matches: judge[query]() }));
  const listenerCount = (query) => (lists.has(query) ? lists.get(query).listeners.size : 0);
  return { matchMedia, asked, unknown, fire, listenerCount };
}

const sizeOf = (name) => {
  const [w, h] = name.split('x').map(Number);
  return { w, h };
};

describe('createLayoutStore with no matchMedia (Edge LAY-02 empty)', () => {
  it('answers wide-full from both snapshot readers', () => {
    const store = createLayoutStore();
    expect(store.getSnapshot()).toBe('wide-full');
    expect(store.getServerSnapshot()).toBe('wide-full');
  });

  it('answers wide-full for an empty options object and an undefined matchMedia', () => {
    expect(createLayoutStore({}).getSnapshot()).toBe('wide-full');
    expect(createLayoutStore({ matchMedia: undefined }).getSnapshot()).toBe('wide-full');
  });

  it('subscribe returns a function and never throws', () => {
    const store = createLayoutStore();
    const cb = vi.fn();
    let off;
    expect(() => {
      off = store.subscribe(cb);
    }).not.toThrow();
    expect(typeof off).toBe('function');
    expect(() => off()).not.toThrow();
    expect(cb).not.toHaveBeenCalled();
  });
});

describe('createLayoutStore with a matchMedia that fails (T-06-59)', () => {
  it('answers wide-full when matchMedia throws on call', () => {
    const matchMedia = vi.fn(() => {
      throw new Error('matchMedia refused');
    });
    let store;
    expect(() => {
      store = createLayoutStore({ matchMedia });
    }).not.toThrow();
    expect(matchMedia).toHaveBeenCalled();
    expect(store.getSnapshot()).toBe('wide-full');
    expect(store.getServerSnapshot()).toBe('wide-full');
    const off = store.subscribe(() => {});
    expect(typeof off).toBe('function');
    expect(() => off()).not.toThrow();
  });

  it('answers wide-full when matchMedia returns nothing', () => {
    const store = createLayoutStore({ matchMedia: () => undefined });
    expect(store.getSnapshot()).toBe('wide-full');
    expect(() => store.subscribe(() => {})()).not.toThrow();
  });

  it('still reads the layout, and does not throw on subscribe, when a list cannot take listeners', () => {
    const view = { w: 390, h: 844 };
    const matchMedia = (query) => ({
      get matches() {
        return query === WIDE_QUERY ? view.w > view.h && view.w >= 700 : view.h <= 539.98;
      },
    });
    const store = createLayoutStore({ matchMedia });
    expect(store.getSnapshot()).toBe('phone');
    let off;
    expect(() => {
      off = store.subscribe(() => {});
    }).not.toThrow();
    expect(() => off()).not.toThrow();
    view.w = 844;
    view.h = 390;
    expect(store.getSnapshot()).toBe('wide-compact');
  });
});

describe('layout by viewport (D-06, Edge LAY-02 adjacency)', () => {
  it.each([
    ['390x844', 'phone'],
    ['320x568', 'phone'],
    ['768x1024', 'phone'],
    ['800x800', 'phone'],
    ['699x360', 'phone'],
    ['700x360', 'wide-compact'],
    ['844x390', 'wide-compact'],
    ['700x539', 'wide-compact'],
    ['700x540', 'wide-full'],
    ['1366x650', 'wide-full'],
    ['1920x1080', 'wide-full'],
  ])('%s is %s', (name, layout) => {
    const media = fakeMedia(sizeOf(name));
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    expect(store.getSnapshot()).toBe(layout);
    expect(media.unknown).toEqual([]);
  });

  it('holds eleven distinct viewport cases', () => {
    const source = readFileSync(fileURLToPath(new URL('./layoutStore.test.js', import.meta.url)), 'utf8');
    const rows = source.match(/^ {4}\['\d+x\d+', '(?:phone|wide-compact|wide-full)'\],$/gm);
    expect(new Set(rows).size).toBe(11);
  });

  it('the server snapshot is wide-full whatever the viewport is', () => {
    const media = fakeMedia(sizeOf('390x844'));
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    expect(store.getSnapshot()).toBe('phone');
    expect(store.getServerSnapshot()).toBe('wide-full');
  });

  it('follows rotation and resizing with no new store', () => {
    const view = sizeOf('390x844');
    const media = fakeMedia(view);
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    expect(store.getSnapshot()).toBe('phone');
    Object.assign(view, sizeOf('844x390'));
    expect(store.getSnapshot()).toBe('wide-compact');
    Object.assign(view, sizeOf('1920x1080'));
    expect(store.getSnapshot()).toBe('wide-full');
    Object.assign(view, sizeOf('699x360'));
    expect(store.getSnapshot()).toBe('phone');
    expect(media.unknown).toEqual([]);
  });

  it('the snapshot is always one of three plain strings', () => {
    const view = sizeOf('390x844');
    const store = createLayoutStore({ matchMedia: fakeMedia(view).matchMedia });
    for (const name of ['390x844', '844x390', '1366x650']) {
      Object.assign(view, sizeOf(name));
      const snap = store.getSnapshot();
      expect(typeof snap).toBe('string');
      expect(['phone', 'wide-compact', 'wide-full']).toContain(snap);
      expect(store.getSnapshot()).toBe(snap);
    }
  });
});

describe('the two media queries', () => {
  it('pins the query strings (UI-SPEC breakpoint and density)', () => {
    expect(WIDE_QUERY).toBe('(orientation: landscape) and (min-width: 700px)');
    expect(SHORT_QUERY).toBe('(max-height: 539.98px)');
  });

  it('asks matchMedia for exactly the wide query and the short query', () => {
    const media = fakeMedia(sizeOf('390x844'));
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    store.getSnapshot();
    const off = store.subscribe(() => {});
    store.getSnapshot();
    off();
    expect([...new Set(media.asked)].sort()).toEqual([WIDE_QUERY, SHORT_QUERY].sort());
    expect(media.unknown).toEqual([]);
  });

  it('the test fake refuses a query it does not know', () => {
    const media = fakeMedia(sizeOf('390x844'));
    expect(() => media.matchMedia('(min-width: 1px)')).toThrow('unknown media query');
    expect(media.unknown).toEqual(['(min-width: 1px)']);
  });
});

describe('subscribers', () => {
  it('a change on either list calls every subscriber once', () => {
    const media = fakeMedia(sizeOf('390x844'));
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    const a = vi.fn();
    const b = vi.fn();
    store.subscribe(a);
    store.subscribe(b);
    media.fire(WIDE_QUERY);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
    media.fire(SHORT_QUERY);
    expect(a).toHaveBeenCalledTimes(2);
    expect(b).toHaveBeenCalledTimes(2);
  });

  it('after unsubscribe no listener remains on either list', () => {
    const media = fakeMedia(sizeOf('390x844'));
    const store = createLayoutStore({ matchMedia: media.matchMedia });
    const a = vi.fn();
    const b = vi.fn();
    const offA = store.subscribe(a);
    const offB = store.subscribe(b);
    expect(media.listenerCount(WIDE_QUERY)).toBeGreaterThan(0);
    expect(media.listenerCount(SHORT_QUERY)).toBeGreaterThan(0);

    offA();
    media.fire(WIDE_QUERY);
    media.fire(SHORT_QUERY);
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(2);

    offB();
    expect(media.listenerCount(WIDE_QUERY)).toBe(0);
    expect(media.listenerCount(SHORT_QUERY)).toBe(0);
  });

  it('the methods work when passed around unbound', () => {
    const view = sizeOf('844x390');
    const media = fakeMedia(view);
    const { subscribe, getSnapshot, getServerSnapshot } = createLayoutStore({ matchMedia: media.matchMedia });
    const cb = vi.fn();
    const off = subscribe(cb);
    expect(getSnapshot()).toBe('wide-compact');
    expect(getServerSnapshot()).toBe('wide-full');
    media.fire(SHORT_QUERY);
    expect(cb).toHaveBeenCalledTimes(1);
    off();
  });
});

describe('the module stands alone', () => {
  const source = readFileSync(fileURLToPath(new URL('./layoutStore.js', import.meta.url)), 'utf8');

  it('has no import statement and never names the window object', () => {
    expect(/\bimport\b/.test(source)).toBe(false);
    expect(/\bwindow\b/.test(source)).toBe(false);
  });
});

// The motion store (plan 06-21, UI-SPEC "Motion" rule 5): 'reduce' wherever motion is not known to be welcome.
// A fake matchMedia for the one query it may ask, over a preference the test can change.
function fakeMotion(pref) {
  const asked = [];
  const listeners = new Set();
  const list = {
    media: REDUCED_QUERY,
    get matches() {
      return pref.reduce;
    },
    addEventListener: (type, cb) => {
      if (type === 'change') listeners.add(cb);
    },
    removeEventListener: (type, cb) => {
      if (type === 'change') listeners.delete(cb);
    },
  };
  const matchMedia = (query) => {
    asked.push(query);
    if (query !== REDUCED_QUERY) throw new Error('unknown media query: ' + query);
    return list;
  };
  const fire = () => [...listeners].forEach((cb) => cb({ media: REDUCED_QUERY, matches: pref.reduce }));
  return { matchMedia, asked, fire, listeners };
}

describe('createMotionStore', () => {
  it('pins the query string', () => {
    expect(REDUCED_QUERY).toBe('(prefers-reduced-motion: reduce)');
  });

  it('answers reduce with no matchMedia (Node, the hook harness, renderToString)', () => {
    for (const store of [createMotionStore(), createMotionStore({}), createMotionStore({ matchMedia: undefined })]) {
      expect(store.getSnapshot()).toBe('reduce');
      expect(store.getServerSnapshot()).toBe('reduce');
      const off = store.subscribe(() => {});
      expect(typeof off).toBe('function');
      expect(() => off()).not.toThrow();
    }
  });

  it('answers reduce when matchMedia throws or returns nothing', () => {
    expect(createMotionStore({ matchMedia: () => { throw new Error('no media'); } }).getSnapshot()).toBe('reduce');
    expect(createMotionStore({ matchMedia: () => null }).getSnapshot()).toBe('reduce');
  });

  it('answers reduce when the query matches and full when it does not, asking only for the reduced-motion query', () => {
    const pref = { reduce: true };
    const media = fakeMotion(pref);
    const store = createMotionStore({ matchMedia: media.matchMedia });
    expect(store.getSnapshot()).toBe('reduce');
    pref.reduce = false;
    expect(store.getSnapshot()).toBe('full');
    expect(store.getServerSnapshot()).toBe('reduce');
    expect(new Set(media.asked)).toEqual(new Set([REDUCED_QUERY]));
  });

  it('tells subscribers when the preference changes, and lets them go', () => {
    const pref = { reduce: false };
    const media = fakeMotion(pref);
    const { subscribe, getSnapshot } = createMotionStore({ matchMedia: media.matchMedia });
    const heard = vi.fn();
    const off = subscribe(heard);
    pref.reduce = true;
    media.fire();
    expect(heard).toHaveBeenCalledTimes(1);
    expect(getSnapshot()).toBe('reduce');
    off();
    expect(media.listeners.size).toBe(0);
    media.fire();
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it('still answers, and does not throw on subscribe, when the list cannot take listeners', () => {
    const store = createMotionStore({ matchMedia: () => ({ matches: false }) });
    expect(store.getSnapshot()).toBe('full');
    const off = store.subscribe(() => {});
    expect(() => off()).not.toThrow();
  });
});

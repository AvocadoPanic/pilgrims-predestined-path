// No-DOM hook harness: calls a React function component as a plain function with fake hooks,
// so tests can drive the real App through its own handlers without jsdom or any new package.
// This module never imports react; vi.mock('react') factories pass the original module to mockReact.

let slots = [];
let idx = 0;
let randomFn = null;

export const storeState = { waiting: false, installMode: null };

export function resetHooks() {
  slots = [];
  idx = 0;
}

function slot(init) {
  const i = idx++;
  if (!(i in slots)) slots[i] = { v: init() };
  return slots[i];
}

export function mockReact(R) {
  return {
    ...R,
    useState(init) {
      const s = slot(() => (typeof init === 'function' ? init() : init));
      return [
        s.v,
        (nv) => {
          s.v = typeof nv === 'function' ? nv(s.v) : nv;
        },
      ];
    },
    useRef(init) {
      return slot(() => ({ current: init })).v;
    },
    useReducer(reducer, initArg, init) {
      const s = slot(() => (init ? init(initArg) : initArg));
      return [
        s.v,
        (action) => {
          s.v = reducer(s.v, action);
        },
      ];
    },
    // Recomputes when the deps array is missing or any entry differs (Object.is) from the last call.
    useMemo(f, deps) {
      const i = idx++;
      const prev = slots[i];
      if (prev && deps && prev.deps && prev.deps.length === deps.length && deps.every((d, k) => Object.is(d, prev.deps[k]))) {
        return prev.v;
      }
      slots[i] = { v: f(), deps };
      return slots[i].v;
    },
    useCallback(f) {
      return f;
    },
    useEffect() {
      idx++;
    },
    useSyncExternalStore(subscribe, getSnapshot) {
      idx++;
      return getSnapshot();
    },
  };
}

export function mockStore() {
  const updates = {
    subscribe: () => () => {},
    getSnapshot: () => storeState.waiting,
    getServerSnapshot: () => false,
    // The one-time offline note (plan 07-03): the harness has no service worker, so the game is never ready.
    getOfflineReady: () => false,
    getServerOfflineReady: () => false,
    setSafeToReload: () => {},
    apply: () => Promise.resolve(),
    isReloading: () => false,
  };
  const installs = {
    subscribe: () => () => {},
    getSnapshot: () => storeState.installMode,
    getServerSnapshot: () => null,
    promptInstall: () => {},
  };
  return { updates, installs };
}

export function render(Component, props) {
  idx = 0;
  return Component(props);
}

// Renders a child function component with its own slot store, then restores the caller's.
export function renderIsolated(Component, props) {
  const savedSlots = slots;
  const savedIdx = idx;
  slots = [];
  idx = 0;
  try {
    return Component(props);
  } finally {
    slots = savedSlots;
    idx = savedIdx;
  }
}

const FRAGMENT = Symbol.for('react.fragment');

function isElement(node) {
  return node !== null && typeof node === 'object' && !Array.isArray(node) && 'type' in node && 'props' in node;
}

function isFragment(node) {
  return isElement(node) && node.type === FRAGMENT;
}

// Children of an element as a flat list: arrays and fragments are transparent.
function flatChildren(children, out = []) {
  if (Array.isArray(children)) {
    children.forEach((c) => flatChildren(c, out));
  } else if (isFragment(children)) {
    flatChildren(children.props.children, out);
  } else {
    out.push(children);
  }
  return out;
}

export function walk(el, f) {
  if (Array.isArray(el)) {
    el.forEach((e) => walk(e, f));
    return;
  }
  if (!isElement(el)) return;
  f(el);
  walk(el.props.children, f);
}

export function find(el, pred) {
  let found = null;
  walk(el, (e) => {
    if (found === null && pred(e)) found = e;
  });
  return found;
}

export function findAll(el, pred) {
  const found = [];
  walk(el, (e) => {
    if (pred(e)) found.push(e);
  });
  return found;
}

// Maximal runs of adjacent string/number children of one element, concatenated, in document order.
// Booleans, null and undefined are skipped without ending a run; an element child ends it.
// Function components are never called.
export function textRuns(el) {
  const runs = [];
  const push = (run) => {
    if (run !== null && run !== '') runs.push(run);
  };
  const visit = (children) => {
    let run = null;
    for (const k of flatChildren(children)) {
      if (typeof k === 'string' || typeof k === 'number') {
        run = (run === null ? '' : run) + String(k);
      } else if (isElement(k)) {
        push(run);
        run = null;
        visit(k.props.children);
      }
    }
    push(run);
  };
  visit(el);
  return runs;
}

export function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function setRandom(fn) {
  randomFn = fn;
}

export function nextRandom() {
  return randomFn();
}

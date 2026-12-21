import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// The visible-time clock of the one-time offline note (plan 07-04, D-14, UI-SPEC "Offline note"): 8 seconds of visible time,
// stopped while a dialog covers the pill or the tab is hidden, then a 400ms fade (120ms with reduced motion) and onDone
// once. A tap on the pill calls onDone at once.
//
// There is no DOM here, so react is replaced by a tiny runtime that really runs effects: each render collects the
// effects, runs the cleanups of those whose dependencies changed, then runs the changed effects; a state change from a
// timer renders again at once. The component's own timers are the real setTimeout calls, driven by vitest's fake clock.
const runtime = vi.hoisted(() => {
  const rt = { slots: [], idx: 0, effects: [], dirty: false, rendering: false, Comp: null, props: null, tree: null };
  rt.render = () => {
    do {
      rt.dirty = false;
      rt.idx = 0;
      rt.effects = [];
      rt.rendering = true;
      rt.tree = rt.Comp(rt.props);
      rt.rendering = false;
      const changed = rt.effects.filter((e) => e.changed);
      for (const e of changed) if (typeof e.slot.cleanup === 'function') e.slot.cleanup();
      for (const e of changed) {
        const out = e.fn();
        e.slot.cleanup = typeof out === 'function' ? out : undefined;
      }
    } while (rt.dirty);
  };
  rt.useState = (init) => {
    const i = rt.idx++;
    if (!(i in rt.slots)) rt.slots[i] = { v: typeof init === 'function' ? init() : init };
    const s = rt.slots[i];
    return [
      s.v,
      (nv) => {
        const next = typeof nv === 'function' ? nv(s.v) : nv;
        if (Object.is(next, s.v)) return;
        s.v = next;
        rt.dirty = true;
        if (!rt.rendering) rt.render();
      },
    ];
  };
  rt.useRef = (init) => {
    const i = rt.idx++;
    if (!(i in rt.slots)) rt.slots[i] = { v: { current: init } };
    return rt.slots[i].v;
  };
  rt.useEffect = (fn, deps) => {
    const i = rt.idx++;
    if (!(i in rt.slots)) rt.slots[i] = { deps: undefined, cleanup: undefined, ran: false };
    const s = rt.slots[i];
    const changed = !s.ran || !deps || !s.deps || deps.length !== s.deps.length || deps.some((d, k) => !Object.is(d, s.deps[k]));
    s.ran = true;
    if (changed) s.deps = deps;
    rt.effects.push({ slot: s, fn, changed });
  };
  return rt;
});

vi.mock('react', async (importOriginal) => {
  const R = await importOriginal();
  return { ...R, default: R, useState: runtime.useState, useRef: runtime.useRef, useEffect: runtime.useEffect };
});

const { default: OfflineNote, HOLD_MS, FADE_MS, FADE_REDUCED_MS } = await import('./OfflineNote.jsx');

function mount(props) {
  runtime.slots = [];
  runtime.Comp = OfflineNote;
  runtime.props = props;
  runtime.render();
}
function rerender(props) {
  runtime.props = props;
  runtime.render();
}
function unmount() {
  for (const s of runtime.slots) if (s && typeof s.cleanup === 'function') s.cleanup();
}
const opacity = () => runtime.tree.props.style.opacity;
const transition = () => runtime.tree.props.style.transition;
const advance = (ms) => vi.advanceTimersByTime(ms);

describe('the offline note clock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => {
    unmount();
    vi.useRealTimers();
    delete globalThis.document;
  });

  it('holds the 8 constants of the contract', () => {
    expect([HOLD_MS, FADE_MS, FADE_REDUCED_MS]).toEqual([8000, 400, 120]);
  });

  it('shows at once at full opacity, and stays for 8 seconds of visible time', () => {
    const onDone = vi.fn();
    mount({ onDone });
    expect(opacity()).toBe(1);
    advance(HOLD_MS - 1);
    expect(opacity()).toBe(1);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('fades over 400ms at 8 seconds and calls onDone once, after the fade', () => {
    const onDone = vi.fn();
    mount({ onDone });
    advance(HOLD_MS);
    expect(opacity()).toBe(0);
    expect(transition()).toBe(`opacity ${FADE_MS}ms linear`);
    advance(FADE_MS - 1);
    expect(onDone).not.toHaveBeenCalled();
    advance(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    advance(5000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('uses a 120ms fade with reduced motion', () => {
    const onDone = vi.fn();
    mount({ onDone, reduced: true });
    advance(HOLD_MS);
    expect(opacity()).toBe(0);
    expect(transition()).toBe(`opacity ${FADE_REDUCED_MS}ms linear`);
    advance(FADE_REDUCED_MS - 1);
    expect(onDone).not.toHaveBeenCalled();
    advance(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('does not run while paused: 20 seconds paused leaves it shown and not fading', () => {
    const onDone = vi.fn();
    mount({ onDone, paused: true });
    advance(20000);
    expect(opacity()).toBe(1);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('after a long pause it still shows for its full 8 seconds, then fades and calls onDone once', () => {
    const onDone = vi.fn();
    mount({ onDone, paused: true });
    advance(20000);
    rerender({ onDone, paused: false });
    advance(HOLD_MS - 1);
    expect(opacity()).toBe(1);
    advance(1);
    expect(opacity()).toBe(0);
    advance(FADE_MS);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('banks the time it was visible: 5 seconds, a pause, then 3 more seconds starts the fade', () => {
    const onDone = vi.fn();
    mount({ onDone });
    advance(5000);
    rerender({ onDone, paused: true });
    advance(30000);
    expect(opacity()).toBe(1);
    rerender({ onDone, paused: false });
    advance(2999);
    expect(opacity()).toBe(1);
    advance(1);
    expect(opacity()).toBe(0);
  });

  it('stops the clock while the tab is hidden, as it does while paused', () => {
    const listeners = new Set();
    globalThis.document = {
      visibilityState: 'visible',
      addEventListener: (type, fn) => type === 'visibilitychange' && listeners.add(fn),
      removeEventListener: (type, fn) => type === 'visibilitychange' && listeners.delete(fn),
    };
    const onDone = vi.fn();
    mount({ onDone });
    advance(4000);
    globalThis.document.visibilityState = 'hidden';
    listeners.forEach((fn) => fn());
    advance(60000);
    expect(opacity()).toBe(1);
    globalThis.document.visibilityState = 'visible';
    listeners.forEach((fn) => fn());
    advance(3999);
    expect(opacity()).toBe(1);
    advance(1);
    expect(opacity()).toBe(0);
  });

  it('calls onDone at once on a tap, with no fade, even while paused', () => {
    const onDone = vi.fn();
    mount({ onDone, paused: true });
    runtime.tree.props.onClick();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(opacity()).toBe(1);
  });

  it('is hidden from assistive technology, never focusable, and has no motion of its own on arrival', () => {
    mount({ onDone: () => {} });
    expect(runtime.tree.props['aria-hidden']).toBe('true');
    expect(runtime.tree.props.tabIndex).toBeUndefined();
    expect(runtime.tree.props['data-offline-note']).toBe('');
  });

  it('calls nothing once it is unmounted', () => {
    const onDone = vi.fn();
    mount({ onDone });
    advance(HOLD_MS - 10);
    unmount();
    advance(60000);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('survives a missing onDone', () => {
    mount({});
    expect(() => {
      advance(HOLD_MS + FADE_MS);
      runtime.tree.props.onClick();
    }).not.toThrow();
  });
});

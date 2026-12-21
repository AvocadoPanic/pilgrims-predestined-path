import { describe, it, expect, vi } from 'vitest';
import { createOnlineStore } from './onlineStore.js';

const fakeWindow = () => new EventTarget();

describe('the online store (PWA-05, D-15)', () => {
  it('reads navigator.onLine', () => {
    const nav = { onLine: true };
    const store = createOnlineStore({ win: fakeWindow(), nav });
    expect(store.getSnapshot()).toBe(true);
    nav.onLine = false;
    expect(store.getSnapshot()).toBe(false);
  });

  it('tells subscribers when the window goes offline and online', () => {
    const win = fakeWindow();
    const nav = { onLine: true };
    const store = createOnlineStore({ win, nav });
    const seen = [];
    store.subscribe(() => seen.push(store.getSnapshot()));
    nav.onLine = false;
    win.dispatchEvent(new Event('offline'));
    nav.onLine = true;
    win.dispatchEvent(new Event('online'));
    expect(seen).toEqual([false, true]);
  });

  it('stops telling a subscriber once it unsubscribes', () => {
    const win = fakeWindow();
    const nav = { onLine: true };
    const store = createOnlineStore({ win, nav });
    const listener = vi.fn();
    const off = store.subscribe(listener);
    win.dispatchEvent(new Event('offline'));
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    win.dispatchEvent(new Event('online'));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('reads online when there is no navigator or no onLine value', () => {
    expect(createOnlineStore({ win: fakeWindow(), nav: undefined }).getSnapshot()).toBe(true);
    expect(createOnlineStore({ win: fakeWindow(), nav: {} }).getSnapshot()).toBe(true);
  });

  it('with no window it is always online and subscribing does nothing', () => {
    const store = createOnlineStore({ win: undefined, nav: undefined });
    expect(store.getSnapshot()).toBe(true);
    expect(() => store.subscribe(() => {})()).not.toThrow();
  });

  it('the server snapshot is online', () => {
    expect(createOnlineStore({ win: fakeWindow(), nav: { onLine: false } }).getServerSnapshot()).toBe(true);
  });
});

/* Whether the browser reports a network connection (D-15, PWA-05). navigator.onLine is a hint that is reliable only when
   it says false: a browser that says true may still have no route to the internet, and nothing here depends on it
   beyond adding a label (research Item 5). The store listens to the window's online and offline events, so a change
   reaches the view at once. With no window or no navigator (Node, the hook harness, renderToString) it always reads
   online. The module imports nothing. */

export function createOnlineStore({ win, nav } = {}) {
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l());
  let attached = false;
  const attach = () => {
    if (attached || !win || typeof win.addEventListener !== 'function') return;
    attached = true;
    win.addEventListener('online', emit);
    win.addEventListener('offline', emit);
  };
  const detach = () => {
    if (!attached) return;
    attached = false;
    win.removeEventListener('online', emit);
    win.removeEventListener('offline', emit);
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      attach();
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) detach();
      };
    },
    getSnapshot: () => !nav || nav.onLine !== false,
    getServerSnapshot: () => true,
  };
}

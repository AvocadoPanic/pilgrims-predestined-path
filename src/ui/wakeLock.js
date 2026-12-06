/* Screen Wake Lock (LAY-06, D-14): keeps the screen awake while a game is in progress, with no control and no
   message. The browser objects are injected so Node tests can pass fakes; where navigator has no wakeLock, or the
   request is refused, every call does nothing and the game plays as before.

   acquire(): want the lock, listen for the tab becoming visible again, and request it now.
   ensure():  request again if the lock is wanted and none is held or being requested (a retry from a tap, for
              engines that want a user gesture).
   release(): stop wanting the lock, stop listening and free the lock that is held. A request still in flight
              frees its lock as soon as it resolves.
   None of the three ever rejects. */
export function createWakeLock({ nav = globalThis.navigator, doc = globalThis.document } = {}) {
  const supported = !!(nav && nav.wakeLock && typeof nav.wakeLock.request === 'function');
  let want = false;
  let sentinel = null;
  let pending = false;
  let listening = false;

  const request = async () => {
    if (!supported || !want || sentinel || pending) return;
    // A hidden tab cannot take the lock; the visibilitychange listener asks again when it comes back.
    if (doc && doc.visibilityState === 'hidden') return;
    pending = true;
    try {
      const s = await nav.wakeLock.request('screen');
      if (!want) {
        try {
          await s.release();
        } catch {
          // already released by the browser: nothing is held either way
        }
        return;
      }
      sentinel = s;
      // The browser releases the lock when the tab is hidden; forget it so the next visible tab asks again.
      if (s && typeof s.addEventListener === 'function') {
        s.addEventListener('release', () => {
          if (sentinel === s) sentinel = null;
        });
      }
    } catch {
      // refused (no permission, low battery, a hidden tab): the game plays on without the lock
    } finally {
      pending = false;
    }
  };

  const onVisibility = () => {
    if (doc.visibilityState === 'visible') request();
  };

  return {
    supported,
    acquire() {
      want = true;
      if (doc && !listening && typeof doc.addEventListener === 'function') {
        doc.addEventListener('visibilitychange', onVisibility);
        listening = true;
      }
      return request();
    },
    ensure() {
      return request();
    },
    async release() {
      want = false;
      if (doc && listening) {
        doc.removeEventListener('visibilitychange', onVisibility);
        listening = false;
      }
      const s = sentinel;
      sentinel = null;
      if (s) {
        try {
          await s.release();
        } catch {
          // already released by the browser: nothing is held either way
        }
      }
    },
  };
}

const THROTTLE_MS = 30 * 60 * 1000;

export function createUpdateController({ reload, doc, nav, now = () => Date.now() }) {
  let waiting = false;
  // True once the game is known to be cached for offline play (PWA-05, D-14). Two triggers feed it: the plugin's
  // onOfflineReady, which fires only on the first-ever install, and a page that loads already controlled by a worker.
  let offlineReady = false;
  let pendingReload = false;
  let safeToReload = false;
  let registration = null;
  let lastCheck = now();
  let updateSW = null;
  let reloading = false;
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l());
  const markOfflineReady = () => {
    if (offlineReady) return;
    offlineReady = true;
    emit();
  };
  const doReload = () => {
    reloading = true;
    reload();
  };

  if (doc) {
    doc.addEventListener('visibilitychange', () => {
      if (doc.visibilityState !== 'visible' || !registration) return;
      if (now() - lastCheck < THROTTLE_MS) return;
      lastCheck = now();
      registration.update().catch(() => {});
    });
  }

  return {
    start(registerSW) {
      updateSW = registerSW({
        onNeedRefresh() {
          waiting = true;
          emit();
        },
        onNeedReload() {
          if (safeToReload) {
            doReload();
          } else {
            pendingReload = true;
            emit();
          }
        },
        onRegisteredSW(_url, reg) {
          registration = reg ?? null;
        },
        onOfflineReady() {
          markOfflineReady();
        },
      });
      // A page served under a controlling worker came from a worker whose precache was complete before it activated.
      // A returning player who just updated gets no onOfflineReady, so this path is what tells them (research Item 5).
      if (nav?.serviceWorker?.controller) markOfflineReady();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => waiting || pendingReload,
    getServerSnapshot: () => false,
    getOfflineReady: () => offlineReady,
    getServerOfflineReady: () => false,
    setSafeToReload(v) {
      safeToReload = v;
    },
    isReloading: () => reloading,
    // True while the new worker is installed and waiting, or the active worker is taking over.
    isActivationPending() {
      if (!registration) return false;
      if (registration.waiting) return true;
      return registration.active?.state === 'activating';
    },
    apply() {
      if (pendingReload) {
        doReload();
        return Promise.resolve();
      }
      return updateSW ? updateSW() : Promise.resolve();
    },
  };
}

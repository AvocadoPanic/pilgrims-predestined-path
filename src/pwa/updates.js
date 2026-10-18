const THROTTLE_MS = 30 * 60 * 1000;

export function createUpdateController({ reload, doc, now = () => Date.now() }) {
  let waiting = false;
  let pendingReload = false;
  let safeToReload = false;
  let registration = null;
  let lastCheck = now();
  let updateSW = null;
  let reloading = false;
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l());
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
      });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => waiting || pendingReload,
    getServerSnapshot: () => false,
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

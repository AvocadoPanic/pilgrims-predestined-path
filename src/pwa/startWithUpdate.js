// First check after the press: if no reload has started and no new worker is progressing, the game begins on the current build.
export const UPDATE_FALLBACK_MS = 4000;
// Hard cap from the press: Start never waits longer than this for a slow worker.
export const UPDATE_MAX_WAIT_MS = 15000;
// Gap between checks while the new worker is still waiting or activating.
export const UPDATE_RECHECK_MS = 500;

export function createStartWithUpdate({
  updates,
  save,
  clear,
  timeoutMs = UPDATE_FALLBACK_MS,
  maxWaitMs = UPDATE_MAX_WAIT_MS,
  recheckMs = UPDATE_RECHECK_MS,
  setTimeoutFn = (f, ms) => setTimeout(f, ms),
  clearTimeoutFn = (id) => clearTimeout(id),
  onApplyingChange = () => {},
}) {
  let applying = false;
  let timer = null;
  let begin = null;
  let getNumP = null;
  let waited = 0;
  let applyFailed = false;

  // Only an exact true counts; an absent method, a throw or any other value keeps the plain timeout rule.
  const activationPending = () => {
    if (typeof updates.isActivationPending !== 'function') return false;
    try {
      return updates.isActivationPending() === true;
    } catch {
      return false;
    }
  };

  const fallback = () => {
    timer = null;
    // A reload has started: leave the handoff for the new page and let this one unload.
    if (updates.isReloading()) return;
    // The new worker is still on its way: look again soon, never past the cap.
    if (!applyFailed && waited < maxWaitMs && activationPending()) {
      const d = Math.min(recheckMs, maxWaitMs - waited);
      waited += d;
      timer = setTimeoutFn(fallback, d);
      return;
    }
    try {
      clear();
    } catch {
      // a failed clear must not stop the game from beginning
    }
    // Mark the page unsafe before begin so a late controlling event cannot reload the game about to start.
    updates.setSafeToReload(false);
    applying = false;
    onApplyingChange(false);
    begin(getNumP());
  };

  return {
    start(args) {
      if (applying) return;
      if (!args.waiting) {
        args.begin(args.getNumP());
        return;
      }
      applying = true;
      begin = args.begin;
      getNumP = args.getNumP;
      waited = timeoutMs;
      applyFailed = false;
      onApplyingChange(true);
      try {
        const seed = typeof args.getSeed === 'function' ? args.getSeed() : null;
        const quiz = typeof args.getQuiz === 'function' && args.getQuiz() === true;
        const large = typeof args.getLarge === 'function' && args.getLarge() === true;
        // quiz is always saved as a boolean, so an explicit off survives the reload (the default is on, D-14); large is
        // saved only when on.
        const settings = { numP: getNumP() };
        if (seed) settings.seed = seed;
        settings.quiz = quiz;
        if (large) settings.large = true;
        save(settings);
      } catch {
        // a failed save must not wedge Start: the update still applies and the new page opens on setup
      }
      // Armed before apply, so an apply that throws can never skip the fallback.
      timer = setTimeoutFn(fallback, timeoutMs);
      try {
        const result = updates.apply();
        if (result && typeof result.catch === 'function') {
          result.catch(() => {
            applyFailed = true;
          });
        }
      } catch {
        // the fallback still begins the game
        applyFailed = true;
      }
    },
    cancel() {
      if (timer !== null) {
        clearTimeoutFn(timer);
        timer = null;
      }
      applying = false;
    },
    isApplying: () => applying,
  };
}

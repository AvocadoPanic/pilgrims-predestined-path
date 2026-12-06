/* The one preference kept between visits: whether sound is muted (D-21). It lives in localStorage under a key in the
   project namespace (docs/PWA.md rule 2). The origin is shared with other projects, so the stored value is untrusted:
   only the exact string 'off' means muted, and any other value, including one another project wrote, means sound on.
   The value is never parsed or shown.
   If storage is missing, blocked or full, the choice is kept in memory and lasts for the visit. Every storage call is
   wrapped, so nothing here throws. The module imports nothing. */

export const SOUND_KEY = 'ppp:sound';

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function createSettingsStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // The choice made during this visit, once there is one; undefined until the first write.
  let chosen;

  return {
    readMuted() {
      if (chosen !== undefined) return chosen;
      try {
        if (!store) return false;
        return store.getItem(SOUND_KEY) === 'off';
      } catch {
        // a blocked storage reads as nothing stored: sound on
        return false;
      }
    },
    writeMuted(muted) {
      chosen = muted === true;
      try {
        if (!store) return;
        store.setItem(SOUND_KEY, chosen ? 'off' : 'on');
      } catch {
        // blocked or full storage: the choice above still holds for this visit
      }
    },
  };
}

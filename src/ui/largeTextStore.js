/* The big-type setting kept between visits (BIB-05, D-09). It lives in localStorage under a key in the project namespace
   (docs/PWA.md rule 2). The origin is shared with other projects, so the stored value is untrusted: only the exact string
   'on' means on, and any other value, including one another project wrote, means off. The value is compared as it is
   stored, with strict equality: it is never trimmed, case-folded or parsed, and never shown.
   A write stores the exact string 'on' or 'off', so a player who turned it off leaves a readable choice behind.
   If storage is missing, blocked or full, the setting is kept in memory and lasts for the visit. Every storage call is
   wrapped, so nothing here throws. The module imports nothing. */

export const LARGE_KEY = 'ppp:large';

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function createLargeTextStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // The setting made during this visit, once there is one; undefined until the first write.
  let chosen;

  return {
    readLarge() {
      if (chosen !== undefined) return chosen;
      try {
        if (!store) return false;
        return store.getItem(LARGE_KEY) === 'on';
      } catch {
        // a blocked storage reads as nothing stored: off
        return false;
      }
    },
    writeLarge(on) {
      chosen = on === true;
      try {
        if (!store) return;
        store.setItem(LARGE_KEY, chosen ? 'on' : 'off');
      } catch {
        // blocked or full storage: the setting above still holds for this visit
      }
    },
  };
}

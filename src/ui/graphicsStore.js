/* The Graphics choice kept between visits: auto, high, low or classic (D-02). It lives in localStorage under a key in the
   project namespace (docs/PWA.md rule 2). The origin is shared with other projects, so the stored value is untrusted:
   only the four exact strings below mean anything, and every other value, including one another project wrote, reads
   as auto. The value is never parsed or shown.
   If storage is missing, blocked or full, the choice is kept in memory and lasts for the visit. Every storage call is
   wrapped, so nothing here throws. The module imports nothing. */

export const GRAPHICS_KEY = 'ppp:graphics';
export const GRAPHICS_CHOICES = ['auto', 'high', 'low', 'classic'];

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function createGraphicsStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // The choice made during this visit, once there is one; undefined until the first write.
  let chosen;

  return {
    readGraphics() {
      if (chosen !== undefined) return chosen;
      try {
        if (!store) return 'auto';
        const value = store.getItem(GRAPHICS_KEY);
        return GRAPHICS_CHOICES.includes(value) ? value : 'auto';
      } catch {
        // a blocked storage reads as nothing stored: auto
        return 'auto';
      }
    },
    writeGraphics(value) {
      if (!GRAPHICS_CHOICES.includes(value)) return;
      chosen = value;
      try {
        if (!store) return;
        store.setItem(GRAPHICS_KEY, value);
      } catch {
        // blocked or full storage: the choice above still holds for this visit
      }
    },
  };
}

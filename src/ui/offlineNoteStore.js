/* Whether the one-time offline note has been shown on this device (D-14, PWA-05). It lives in localStorage under a key in
   the project namespace (docs/PWA.md rule 2). The origin is shared with other projects, so the stored value is untrusted:
   only the exact string 'shown' means shown, and any other value, including one another project wrote, reads as not
   shown. The value is never parsed or displayed.
   If storage is missing, blocked or full, the flag is kept in memory and lasts for the visit. Every storage call is
   wrapped, so nothing here throws. The module imports nothing. */

export const OFFLINE_NOTE_KEY = 'ppp:offline-note';

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function createOfflineNoteStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // True once the note was shown during this visit, so blocked storage still shows it only once.
  let shownThisVisit = false;

  return {
    readShown() {
      if (shownThisVisit) return true;
      try {
        if (!store) return false;
        return store.getItem(OFFLINE_NOTE_KEY) === 'shown';
      } catch {
        // a blocked storage reads as nothing stored: not shown yet
        return false;
      }
    },
    writeShown() {
      shownThisVisit = true;
      try {
        if (!store) return;
        store.setItem(OFFLINE_NOTE_KEY, 'shown');
      } catch {
        // blocked or full storage: the flag above still holds for this visit
      }
    },
  };
}

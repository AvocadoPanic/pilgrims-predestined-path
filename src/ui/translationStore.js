/* The translation pick kept between visits: bsb, kjv or net (D-09, BIB-05). It lives in localStorage under a key in the
   project namespace (docs/PWA.md rule 2). The origin is shared with other projects, so the stored value is untrusted:
   only the three exact ids of the translation registry mean anything, and every other value reads as the default (the
   NET), including a stored 'esv' that an older plan may have written (D-21). The value is compared as it is stored,
   with strict equality: it is never trimmed, case-folded or parsed, and never shown.
   The default is never written: a player who never picks stores nothing, and a later change of default reaches them.
   If storage is missing, blocked or full, the pick is kept in memory and lasts for the visit. Every storage call is
   wrapped, so nothing here throws. The only import is the registry's id check. */

import { DEFAULT_TRANSLATION, isTranslation } from '../content/translations.js';

export const TRANSLATION_KEY = 'ppp:translation';

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function createTranslationStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // The pick made during this visit, once there is one; undefined until the first write.
  let chosen;

  return {
    readTranslation() {
      if (chosen !== undefined) return chosen;
      try {
        if (!store) return DEFAULT_TRANSLATION;
        const value = store.getItem(TRANSLATION_KEY);
        return isTranslation(value) ? value : DEFAULT_TRANSLATION;
      } catch {
        // a blocked storage reads as nothing stored: the default
        return DEFAULT_TRANSLATION;
      }
    },
    writeTranslation(id) {
      if (!isTranslation(id)) return;
      chosen = id;
      try {
        if (!store) return;
        // The default is the answer to "nothing stored", so picking it removes the key instead of writing it.
        if (id === DEFAULT_TRANSLATION) store.removeItem(TRANSLATION_KEY);
        else store.setItem(TRANSLATION_KEY, id);
      } catch {
        // blocked or full storage: the pick above still holds for this visit
      }
    },
  };
}

/* The pilgrim names kept between visits: four strings, one per pilgrim, typed on the setup screen. They live in
   localStorage under a key in the project namespace (docs/PWA.md rule 2). The origin is shared with other projects, so the
   stored value is untrusted: only a short string that parses to an array is used, only string entries are kept, each is
   cleaned and cut, and anything else reads as blank. Names are shown only as text, never as markup.
   A blank name means "use the default", so storage only ever holds what a player typed.
   If storage is missing, blocked or full, the names are kept in memory and last for the visit. Every storage call is
   wrapped, so nothing here throws. The module imports nothing. */

export const NAMES_KEY = 'ppp:names';
/* Layout reason for 12: the longest phone turn message stays under the 70 character budget, and the pass-the-turn button and
   the pass-the-device heading wrap with break-word inside the room the phone layouts reserve. */
export const MAX_NAME_LENGTH = 12;
const MAX_STORED_CHARS = 512;
const COUNT = 4;

/* C0 controls, DEL, C1 controls, direction marks, embeddings and overrides, isolates and the byte order mark. */
const UNSAFE = /[\u0000-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/* Removes unsafe characters and keeps at most MAX_NAME_LENGTH code points. Does not trim, so a player can type the
   space before the next word. */
export function sanitizeName(v) {
  if (typeof v !== 'string') return '';
  return Array.from(v.replace(UNSAFE, '')).slice(0, MAX_NAME_LENGTH).join('');
}

/* The shown form: sanitized, every whitespace run collapsed to one space, trimmed. */
export function tidyName(v) {
  return sanitizeName(v).replace(/\s+/g, ' ').trim();
}

/* One entry per default: the tidied typed name, or the default when that is blank or raw is not a list. */
export function resolveNames(raw, defaults) {
  return defaults.map((d, i) => {
    const typed = Array.isArray(raw) ? tidyName(raw[i]) : '';
    return typed !== '' ? typed : d;
  });
}

const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    // reading localStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

const four = (list) => Array.from({ length: COUNT }, (_, i) => (Array.isArray(list) ? sanitizeName(list[i]) : ''));

export function createNamesStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  // The list written during this visit, once there is one; undefined until the first write.
  let chosen;

  return {
    readNames() {
      if (chosen !== undefined) return [...chosen];
      try {
        if (!store) return four(null);
        const raw = store.getItem(NAMES_KEY);
        if (typeof raw !== 'string' || raw.length > MAX_STORED_CHARS) return four(null);
        return four(JSON.parse(raw));
      } catch {
        // a blocked storage or a value that does not parse reads as nothing stored
        return four(null);
      }
    },
    writeNames(list) {
      const list4 = four(list);
      chosen = list4;
      try {
        if (!store) return;
        if (list4.every((n) => tidyName(n) === '')) store.removeItem(NAMES_KEY);
        else store.setItem(NAMES_KEY, JSON.stringify(list4));
      } catch {
        // blocked or full storage: the names above still hold for this visit
      }
    },
  };
}

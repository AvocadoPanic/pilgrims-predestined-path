import { decodeSeed } from '../game/seedCode.js';

const KEY = 'ppp:start-after-update';
const MAX_AGE_MS = 2 * 60 * 1000;
const MAX_SEED_CHARS = 32;

const defaultStorage = () => {
  try {
    return globalThis.sessionStorage;
  } catch {
    // reading sessionStorage throws SecurityError when the browser blocks site data
    return null;
  }
};

export function saveStartHandoff(settings, storage = defaultStorage(), now = Date.now) {
  try {
    if (!storage) return;
    storage.setItem(KEY, JSON.stringify({ at: now(), settings }));
  } catch {
    // private mode: the update still applies, the game just starts from setup
  }
}

export function clearStartHandoff(storage = defaultStorage()) {
  try {
    if (!storage) return;
    storage.removeItem(KEY);
  } catch {
    // ignore
  }
}

// The origin is shared with other projects, so storage is untrusted: validate everything.
export function consumeStartHandoff(storage = defaultStorage(), now = Date.now) {
  try {
    if (!storage) return null;
    const raw = storage.getItem(KEY);
    storage.removeItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v.at !== 'number' || now() - v.at > MAX_AGE_MS) return null;
    const n = v.settings?.numP;
    if (n !== 2 && n !== 3 && n !== 4) return null;
    // A bad seed is dropped without rejecting the count: another project on this origin may have written it.
    const code = v.settings.seed;
    // Quiz mode comes back off only for the exact value false (D-14). An absent key (a handoff written by an older
    // build) or another project's value ('false', 0, {}, null) starts with the default, on. Big type stays opt-in:
    // it comes back on only for an exact true.
    const quiz = v.settings.quiz !== false;
    const large = v.settings.large === true;
    const out = { numP: n, quiz };
    if (typeof code === 'string' && code.length <= MAX_SEED_CHARS && decodeSeed(code) !== null) {
      out.seed = code.trim().toUpperCase();
    }
    if (large) out.large = true;
    return out;
  } catch {
    return null;
  }
}

// App's mount effect maps a consumed handoff to begin's arguments through this helper (the hook harness cannot run effects).
export function handoffStart(h, fallbackSeed) {
  return { numP: h.numP, code: h.seed || fallbackSeed, quiz: h.quiz !== false, large: h.large === true };
}

// Deck codes: 6 characters from a 30-symbol alphabet with no 0 O 1 I L U (D-05, frozen).
export const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const SEED_LEN = 6;
export const SEED_COUNT = ALPHABET.length ** SEED_LEN; // 729,000,000, below 2^30

// Largest multiple of SEED_COUNT that fits in 32 bits; values at or above it are rejected so the
// remainder has no modulo bias.
const LIMIT = Math.floor(2 ** 32 / SEED_COUNT) * SEED_COUNT; // 3,645,000,000

// Integer in [0, SEED_COUNT) -> 6-character code, most significant digit first.
export function encodeSeed(n) {
  let s = '';
  for (let i = 0; i < SEED_LEN; i++) {
    s = ALPHABET[n % ALPHABET.length] + s;
    n = Math.floor(n / ALPHABET.length);
  }
  return s;
}

// Code -> integer, or null for anything that is not exactly SEED_LEN alphabet characters
// after trim and upper-case.
export function decodeSeed(code) {
  if (typeof code !== 'string') return null;
  const c = code.trim().toUpperCase();
  if (c.length !== SEED_LEN) return null;
  let n = 0;
  for (const ch of c) {
    const d = ALPHABET.indexOf(ch);
    if (d < 0) return null;
    n = n * ALPHABET.length + d;
  }
  return n;
}

// Web Crypto only; there is deliberately no fallback to any other random source.
export function freshSeed(getRandomValues = (a) => globalThis.crypto.getRandomValues(a)) {
  const buf = new Uint32Array(1);
  for (;;) {
    getRandomValues(buf);
    if (buf[0] < LIMIT) return buf[0] % SEED_COUNT;
  }
}

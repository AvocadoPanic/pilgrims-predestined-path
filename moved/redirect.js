// The scheme and host are constants; only the visitor's own query and hash are copied after them, so no link can send the page elsewhere (D-11).
export const NEW_ORIGIN = 'https://pilgrims.519green.net/';
// The page waits this long before it moves on, so a visitor can read the note first (D-23).
export const REDIRECT_DELAY_MS = 4000;

export function target(search, hash) {
  const q = typeof search === 'string' && search.startsWith('?') ? search : '';
  const h = typeof hash === 'string' && hash.startsWith('#') ? hash : '';
  return NEW_ORIGIN + q + h;
}

if (typeof location !== 'undefined' && typeof document !== 'undefined') {
  const to = target(location.search, location.hash);
  const link = document.getElementById('moved-link');
  const wait = document.getElementById('moved-wait');
  if (link) link.href = to;
  if (wait) wait.textContent = 'Taking you there in a few seconds.';
  setTimeout(() => location.replace(to), REDIRECT_DELAY_MS);
}

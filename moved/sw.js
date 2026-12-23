// The moved build's own worker stub (Phase 8, plan 08-08, D-12 as amended 2026-12-21). It replaces vite-plugin-pwa's built-in
// self-destroying stub, which deletes every cache on avocadopanic.github.io, and other projects share that address. This one
// deletes only names starting with ppp: (docs/PWA.md rule 2) and the game's own Workbox precache, whose default name does not
// carry that prefix because vite.config.js sets no cacheId. It has no fetch handler, so once it unregisters every request goes
// to the network and reaches the moved page.
const SCOPE = self.registration.scope;

function isOurCache(name) {
  return name.startsWith('ppp:') || name === 'workbox-precache-v2-' + SCOPE;
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration
      .unregister()
      .then(() => self.caches.keys())
      .then((names) => Promise.all(names.filter(isOurCache).map((name) => self.caches.delete(name))))
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) => Promise.all(clients.map((client) => client.navigate(client.url)))),
  );
});

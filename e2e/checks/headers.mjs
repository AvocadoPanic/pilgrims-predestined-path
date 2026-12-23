// Headers group: the live origin sends the agreed cache, compression and security headers (Phase 8, plan 08-03, D-15 to D-18,
// HOST-03). No browser: plain Node fetch against ctx.baseUrl with cache 'no-store', redirect 'manual' and
// accept-encoding gzip.
//
//   node e2e/run.mjs headers --url https://pilgrims.519green.net/
//
// The local e2e server sends no HSTS and no gzip, so `node e2e/run.mjs headers --expect-fail` is the proof that this group can
// fail: every check is a ctx.check and none throws. The CSP and Permissions-Policy values are compared with the exports of
// e2e/lib/harness.mjs, the same strings src/deploy.vhost.test.js pins in deploy/nginx/pilgrims.vhost.conf. The values read are
// recorded in ctx.detail.headers.
import { CSP, PERMISSIONS_POLICY } from '../lib/harness.mjs';

const HSTS = 'max-age=31536000';
const IMMUTABLE = 'public, max-age=31536000, immutable';
const ONE_DAY = 'public, max-age=86400';

export default async function headers(ctx) {
  const base = ctx.baseUrl;
  const seen = {};
  ctx.detail.headers = seen;

  const get = async (path, { url } = {}) => {
    try {
      const res = await fetch(url ?? new URL(path, base), { cache: 'no-store', redirect: 'manual', headers: { 'accept-encoding': 'gzip' } });
      const body = await res.text();
      const h = (n) => res.headers.get(n);
      return { ok: true, status: res.status, h, body };
    } catch (e) {
      return { ok: false, status: 0, h: () => null, body: '', error: String(e && e.message ? e.message : e) };
    }
  };
  const note = (path, r) => {
    seen[path] = r.ok
      ? { status: r.status, type: r.h('content-type'), cache: r.h('cache-control'), encoding: r.h('content-encoding'), server: r.h('server') }
      : { error: r.error };
  };
  const eq = (path, r, name, want) => ctx.check(`${path}: ${name} is ${JSON.stringify(want)}`, r.h(name) === want, r.h(name));
  const startsWith = (path, r, name, want) => ctx.check(`${path}: ${name} starts with ${JSON.stringify(want)}`, (r.h(name) ?? '').startsWith(want), r.h(name));
  const gzipped = (path, r) => ctx.check(`${path}: content-encoding is gzip`, r.h('content-encoding') === 'gzip', r.h('content-encoding'));
  const status200 = (path, r) => ctx.check(`${path}: status 200`, r.status === 200, r.ok ? r.status : r.error);

  // The page itself: every security header, once.
  const root = await get('/');
  note('/', root);
  status200('/', root);
  startsWith('/', root, 'content-type', 'text/html');
  eq('/', root, 'cache-control', 'no-cache');
  gzipped('/', root);
  eq('/', root, 'content-security-policy', CSP);
  eq('/', root, 'strict-transport-security', HSTS);
  eq('/', root, 'x-content-type-options', 'nosniff');
  eq('/', root, 'referrer-policy', 'strict-origin-when-cross-origin');
  eq('/', root, 'permissions-policy', PERMISSIONS_POLICY);
  const server = root.h('server');
  ctx.check('/: the server header carries no version number', !/\d/.test(server ?? ''), server);

  const index = await get('/index.html');
  note('/index.html', index);
  eq('/index.html', index, 'cache-control', 'no-cache');

  const sw = await get('/sw.js');
  note('/sw.js', sw);
  status200('/sw.js', sw);
  eq('/sw.js', sw, 'cache-control', 'no-cache');
  gzipped('/sw.js', sw);

  const manifest = await get('/manifest.webmanifest');
  note('/manifest.webmanifest', manifest);
  status200('/manifest.webmanifest', manifest);
  startsWith('/manifest.webmanifest', manifest, 'content-type', 'application/manifest+json');
  eq('/manifest.webmanifest', manifest, 'cache-control', 'no-cache');
  gzipped('/manifest.webmanifest', manifest);

  // The content-hashed files named by index.html.
  const script = /\/assets\/index-[A-Za-z0-9_-]+\.js/.exec(root.body)?.[0] ?? null;
  const style = /\/assets\/index-[A-Za-z0-9_-]+\.css/.exec(root.body)?.[0] ?? null;
  ctx.check('/: index.html names a main script and a stylesheet under /assets/index-', script !== null && style !== null, JSON.stringify({ script, style }));
  for (const path of [script, style]) {
    if (path === null) continue;
    const r = await get(path);
    note(path, r);
    status200(path, r);
    eq(path, r, 'cache-control', IMMUTABLE);
    gzipped(path, r);
  }

  const favicon = await get('/favicon.svg');
  note('/favicon.svg', favicon);
  status200('/favicon.svg', favicon);
  eq('/favicon.svg', favicon, 'cache-control', ONE_DAY);
  gzipped('/favicon.svg', favicon);
  eq('/favicon.svg', favicon, 'content-type', 'image/svg+xml');

  const icon = await get('/pwa-192x192.png');
  note('/pwa-192x192.png', icon);
  status200('/pwa-192x192.png', icon);
  eq('/pwa-192x192.png', icon, 'cache-control', ONE_DAY);

  const release = await get('/release.txt');
  note('/release.txt', release);
  status200('/release.txt', release);
  eq('/release.txt', release, 'cache-control', 'no-cache');
  ctx.check('/release.txt: the body is 40 hex characters', /^[0-9a-f]{40}$/.test(release.body.trim()), release.body.slice(0, 60));

  // An unknown path is a 404 and still carries the headers (always), and the bare origin serves index.html (HOST-01 edge).
  const missing = await get(`/no-such-file-${Date.now()}`);
  note('/no-such-file-*', missing);
  ctx.check('an unknown path: status 404', missing.status === 404, missing.ok ? missing.status : missing.error);
  eq('an unknown path', missing, 'strict-transport-security', HSTS);
  eq('an unknown path', missing, 'content-security-policy', CSP);

  // The http to https redirect (D-06), only on the real host.
  const u = new URL(base);
  if (u.protocol === 'https:' && u.hostname === 'pilgrims.519green.net') {
    const redirect = await get('', { url: 'http://pilgrims.519green.net/?x=1' });
    seen['http redirect'] = redirect.ok ? { status: redirect.status, location: redirect.h('location') } : { error: redirect.error };
    ctx.check('http://pilgrims.519green.net/?x=1 answers 301 with location https://pilgrims.519green.net/?x=1', redirect.status === 301 && redirect.h('location') === 'https://pilgrims.519green.net/?x=1', JSON.stringify(seen['http redirect']));
  }
}

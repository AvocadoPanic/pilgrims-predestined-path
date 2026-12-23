import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CSP, PERMISSIONS_POLICY } from '../e2e/lib/harness.mjs';

// Text pins for the nginx block of https://pilgrims.519green.net (Phase 8, plan 08-03, D-04, D-06, D-07, D-15 to D-18).
// The block is copied into the config shared by the other sites on broadside, so every agreed header is pinned here, and the
// CSP and Permissions-Policy are compared byte for byte with the one copy the e2e harness sends and the headers group expects.
const VHOST = readFileSync(new URL('../deploy/nginx/pilgrims.vhost.conf', import.meta.url), 'utf8');

const BEGIN = '# BEGIN pilgrims-vhost';
const END = '# END pilgrims-vhost';

// Each top-level "server {" block as written, found by counting braces from its opening line.
function serverBlocks(text) {
  const blocks = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (!/^server \{\s*$/.test(lines[i])) continue;
    let depth = 0;
    const own = [];
    for (let j = i; j < lines.length; j++) {
      own.push(lines[j]);
      depth += (lines[j].match(/\{/g) || []).length - (lines[j].match(/\}/g) || []).length;
      if (depth === 0) {
        i = j;
        break;
      }
    }
    blocks.push(own.join('\n'));
  }
  return blocks;
}

// The value of the one add_header with this name, between its quotes (or the bare variable when it has none).
function headerValue(text, name) {
  const found = [...text.matchAll(new RegExp(`^\\s*add_header ${name} (?:"([^"]*)"|(\\S+)) always;\\s*$`, 'gm'))];
  expect(found.length, `exactly one add_header ${name} ... always`).toBe(1);
  return found[0][1] ?? found[0][2];
}

const collapse = (s) => s.replace(/\s+/g, ' ').trim();

describe('deploy/nginx/pilgrims.vhost.conf', () => {
  it('has one BEGIN and one END marker, in that order', () => {
    expect(VHOST.split(BEGIN).length - 1).toBe(1);
    expect(VHOST.split(END).length - 1).toBe(1);
    expect(VHOST.indexOf(BEGIN)).toBeLessThan(VHOST.indexOf(END));
    expect(VHOST.startsWith(BEGIN)).toBe(true);
    expect(VHOST.trimEnd().endsWith(END)).toBe(true);
  });

  it('is LF only and carries no em dash or curly quote', () => {
    expect(VHOST.includes('\r')).toBe(false);
    expect(/[—‘’“”]/.test(VHOST)).toBe(false);
  });

  it('sends the Content-Security-Policy of the harness, byte for byte', () => {
    expect(headerValue(VHOST, 'Content-Security-Policy')).toBe(CSP);
  });

  it('sends the Permissions-Policy of the harness, byte for byte', () => {
    expect(headerValue(VHOST, 'Permissions-Policy')).toBe(PERMISSIONS_POLICY);
  });

  it('keeps the agreed CSP directives and loosens nothing (D-17)', () => {
    const dir = (name) => {
      const m = CSP.split(';').map((s) => s.trim()).find((s) => s === name || s.startsWith(`${name} `));
      return m === undefined ? null : m;
    };
    expect(dir('default-src')).toBe("default-src 'self'");
    expect(dir('script-src')).toBe("script-src 'self'");
    expect(dir('script-src')).not.toContain('unsafe-inline');
    expect(dir('script-src')).not.toContain('unsafe-eval');
    expect(CSP).not.toContain('unsafe-eval');
    expect(dir('style-src')).toBe("style-src 'self' 'unsafe-inline'");
    expect(dir('img-src')).toBe("img-src 'self' data: blob:");
    expect(dir('font-src')).toBe("font-src 'self'");
    expect(dir('connect-src')).toBe("connect-src 'self'");
    expect(dir('frame-ancestors')).toBe("frame-ancestors 'none'");
    expect(dir('object-src')).toBe("object-src 'none'");
    expect(CSP).not.toMatch(/(^|[\s;])\*([\s;]|$)/);
    expect(CSP).not.toContain('*');
  });

  it('leaves the screen wake lock out of the Permissions-Policy (the game uses it)', () => {
    expect(PERMISSIONS_POLICY).not.toContain('screen-wake-lock');
    expect(VHOST).not.toContain('screen-wake-lock');
  });

  it('sends HSTS for one year with no includeSubDomains and no preload (D-18)', () => {
    expect(headerValue(VHOST, 'Strict-Transport-Security')).toBe('max-age=31536000');
    expect(VHOST).not.toContain('includeSubDomains');
    expect(VHOST).not.toContain('preload');
  });

  it('sends nosniff and strict-origin-when-cross-origin', () => {
    expect(headerValue(VHOST, 'X-Content-Type-Options')).toBe('nosniff');
    expect(headerValue(VHOST, 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');
  });

  it('sets Cache-Control from one map: no-cache by default, 1 year immutable under /assets/, 1 day for the icons (D-15)', () => {
    expect(headerValue(VHOST, 'Cache-Control')).toBe('$ppp_cache_control');
    const map = /map \$uri \$ppp_cache_control \{([^}]*)\}/.exec(VHOST);
    expect(map).not.toBeNull();
    const body = collapse(map[1]);
    expect(body).toContain('default "no-cache";');
    expect(body).toContain('~^/assets/ "public, max-age=31536000, immutable";');
    expect(body).toMatch(/~\^\/\([^)]*\)\$ "public, max-age=86400";/);
    const icons = /~\^\/\(([^)]*)\)\$/.exec(body)[1].split('|').map((n) => n.replace(/\\/g, ''));
    for (const name of ['favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512x512.png', 'apple-touch-icon-180x180.png']) {
      expect(icons, name).toContain(name);
    }
    expect(icons.length).toBe(5);
  });

  it('has no add_header inside a location block (a location with its own add_header drops every inherited one)', () => {
    const stack = [];
    const inLocation = [];
    for (const line of VHOST.split('\n')) {
      const code = line.replace(/#.*$/, '');
      const opens = (code.match(/\{/g) || []).length;
      const closes = (code.match(/\}/g) || []).length;
      for (let i = 0; i < opens; i++) stack.push(/^\s*location\b/.test(code) ? 'location' : 'other');
      if (/^\s*add_header\b/.test(code) && stack.includes('location')) inLocation.push(line.trim());
      for (let i = 0; i < closes; i++) stack.pop();
    }
    expect(inLocation).toEqual([]);
    expect(VHOST.match(/add_header/g).length).toBe(6);
  });

  it('turns gzip on for JS, CSS, HTML, SVG and the manifest and has no brotli (D-16)', () => {
    expect(VHOST).toMatch(/^\s*gzip on;\s*$/m);
    const types = /gzip_types ([^;]*);/.exec(VHOST);
    expect(types).not.toBeNull();
    const list = types[1].trim().split(/\s+/);
    for (const t of ['text/css', 'text/plain', 'text/javascript', 'application/javascript', 'application/json', 'application/manifest+json', 'image/svg+xml']) {
      expect(list, t).toContain(t);
    }
    expect(VHOST.toLowerCase()).not.toContain('brotli');
  });

  it('answers only pilgrims.519green.net, in exactly two server blocks, with no default server and no www name (D-06)', () => {
    expect(VHOST.split('server_name pilgrims.519green.net;').length - 1).toBe(2);
    expect((VHOST.match(/^\s*server_name\b/gm) || []).length).toBe(2);
    expect(VHOST).not.toContain('default_server');
    expect(VHOST).not.toContain('www.');
    expect(serverBlocks(VHOST).length).toBe(2);
  });

  it('redirects http to https with a 301 and keeps the ACME webroot location (D-04, D-06)', () => {
    expect(VHOST).toContain('return 301 https://pilgrims.519green.net$request_uri;');
    expect(VHOST).toContain('location ^~ /.well-known/acme-challenge/ {');
    expect(VHOST).toContain('root /var/acme;');
    expect(VHOST.split('root /var/acme;').length - 1).toBe(2);
  });

  it('uses the certificate paths certbot writes for this name and the site root the container sees', () => {
    expect(VHOST).toContain('ssl_certificate     /etc/letsencrypt/live/pilgrims.519green.net/fullchain.pem;');
    expect(VHOST).toContain('ssl_certificate_key /etc/letsencrypt/live/pilgrims.519green.net/privkey.pem;');
    expect(VHOST).toContain('root /usr/share/nginx/html/pilgrims/current;');
    expect(VHOST).toMatch(/^\s*server_tokens off;\s*$/m);
    expect(VHOST).toMatch(/^\s*http2 on;\s*$/m);
  });

  it('serves the manifest as application/manifest+json', () => {
    expect(collapse(VHOST)).toContain('location = /manifest.webmanifest { default_type application/manifest+json; }');
  });

  it('has no proxy location (D-07)', () => {
    expect(VHOST).not.toContain('proxy_pass');
    expect(VHOST).not.toContain('proxy_');
  });
});

describe('deploy/nginx/pilgrims.http-only.conf (the HTTP-first step, D-04)', () => {
  const HTTP_ONLY = readFileSync(new URL('../deploy/nginx/pilgrims.http-only.conf', import.meta.url), 'utf8');

  it('has one BEGIN and one END marker, in that order, and is LF only', () => {
    expect(HTTP_ONLY.split(BEGIN).length - 1).toBe(1);
    expect(HTTP_ONLY.split(END).length - 1).toBe(1);
    expect(HTTP_ONLY.indexOf(BEGIN)).toBeLessThan(HTTP_ONLY.indexOf(END));
    expect(HTTP_ONLY.includes('\r')).toBe(false);
  });

  it('holds no TLS directive, no port-443 listener, no certificate line and no map block (an ssl block naming a missing certificate fails nginx -t)', () => {
    expect(HTTP_ONLY).not.toMatch(/\bssl/);
    expect(HTTP_ONLY).not.toContain('443');
    expect(HTTP_ONLY).not.toContain('http2');
    expect(HTTP_ONLY).not.toContain('letsencrypt');
    expect(HTTP_ONLY).not.toMatch(/^\s*map\b/m);
    expect(HTTP_ONLY).not.toContain('add_header');
  });

  it('has one server block, equal (whitespace collapsed) to the port-80 server block of the full vhost', () => {
    const only = serverBlocks(HTTP_ONLY);
    expect(only.length).toBe(1);
    const port80 = serverBlocks(VHOST).filter((b) => /^\s*listen 80;\s*$/m.test(b));
    expect(port80.length).toBe(1);
    expect(collapse(only[0])).toBe(collapse(port80[0]));
    // Byte for byte, not only after collapsing: the first step is the same text the full block later replaces it with.
    expect(only[0]).toBe(port80[0]);
  });
});

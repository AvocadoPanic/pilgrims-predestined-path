---
phase: 08-move-to-pilgrims-519green-net
plan: 03
subsystem: infra
tags: [nginx, csp, security-headers, playwright, e2e, vitest, gzip, hsts]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-01: the site builds at base / and the e2e harness serves it at / and accepts --url"
provides:
  - "CSP and PERMISSIONS_POLICY as the only copy of the two strings, exported from e2e/lib/harness.mjs"
  - "Every local e2e response carries both headers; every e2e page records securitypolicyviolation events in window.__pppCsp and as console errors"
  - "e2e group csp: the game under the agreed CSP, with a teeth check that records a deliberate violation"
  - "e2e group headers: every agreed header, gzip, manifest type, the http to https 301 and a 404 that keeps its headers, on a live origin"
  - "deploy/nginx/pilgrims.vhost.conf: the full BEGIN/END block for broadside, headers set once at server level through one cache map"
  - "deploy/nginx/pilgrims.http-only.conf: the port-80 block alone, byte-equal to the one in the full vhost (D-04)"
  - "src/deploy.vhost.test.js: 19 text pins, including CSP and Permissions-Policy byte-equal to the harness"
affects: [08-04, 08-05, 08-06, 08-07]

plan_head_before: fb12cc3a9f288e09ebfa59de0c30408e4e1b1a22
plan_head_after: f66b7433266a9233403f75d0fb8c7c82e2a386d8

actuals:
  tokens: 7000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "one exported constant for a header string, compared byte for byte with the server config by a vitest text pin"
    - "every e2e page carries a securitypolicyviolation recorder that also writes a console error, so no group needs its own CSP code"
    - "headers set at server level through an nginx map and never inside a location, enforced by a brace-depth test"

key-files:
  created:
    - e2e/checks/csp.mjs
    - e2e/checks/headers.mjs
    - deploy/nginx/pilgrims.vhost.conf
    - deploy/nginx/pilgrims.http-only.conf
    - src/deploy.vhost.test.js
  modified:
    - e2e/lib/harness.mjs
    - e2e/checks/offline.mjs

key-decisions:
  - "No source had to be added to the CSP: the whole game, including the 3D road (data-tier high on this machine), runs under the 12-directive policy exactly as D-17 wrote it"
  - "playToVerseCard and openVerseBlock in e2e/checks/offline.mjs are now exported and reused by the csp group, instead of copying about 40 lines"
  - "The csp group records a walk that fails inside as a failed check (with the first line of the error), not a throw, so an origin that cannot run the game fails the group cleanly"

requirements-completed: [HOST-03]

coverage:
  - id: D1
    description: "The game runs under the exact CSP the new origin will send: setup, the 3D road on Auto, a question card with Go deeper, the Bible credits and a reload under the worker record no violation, no console error and no 4xx"
    requirement: HOST-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs csp smoke shell setup offline translation large-text (E2E OK, csp 8 checks, detail tier high)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The csp group can fail: against an origin that sends no CSP it fails its header check, and a cross-origin fetch is recorded as exactly one connect-src violation"
    requirement: HOST-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs csp --url https://avocadopanic.github.io/pilgrims-predestined-path/ --expect-fail (E2E EXPECTED-FAIL OK; the two checks that failed are the header check and the teeth check)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The vhost sends every agreed header once at server level, gzip with no brotli, the manifest type, the 301, the ACME webroot and no proxy location; the CSP and Permissions-Policy equal the harness strings byte for byte"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "src/deploy.vhost.test.js (19 tests)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The HTTP-only file is the port-80 server block of the full vhost, byte for byte, with no TLS directive, no 443 listener and no map"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "src/deploy.vhost.test.js#pilgrims.http-only.conf (3 tests)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The headers group passes on an origin that sends the agreed headers and fails cleanly (no throw) on one that does not"
    requirement: HOST-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs headers --expect-fail (E2E EXPECTED-FAIL OK, local server); node e2e/run.mjs headers --url <throwaway server with the vhost's headers and gzip> (37 checks, E2E OK)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The vhost behaves under the real nginx 1.31.1 on broadside with the real certificate: nginx -t, the cache map, gzip, the 301 and the manifest type"
    verification: []
    human_judgment: true
    rationale: "No nginx was run in this plan and nothing was changed on broadside, by design. The text is pinned here; the real behaviour is checked by the headers group against https://pilgrims.519green.net after gate 1 (plans 08-05 and 08-06) and the first release (08-07)"

duration: 11min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 03: Agreed CSP and headers, the vhost and the two e2e groups Summary

**The CSP and Permissions-Policy now live once in the e2e harness, every local e2e run is served under them and records any violation, and the game (3D road included) runs under the policy with no violation; the nginx vhost is written and pinned header by header, and a live headers group is ready for the new origin.**

## Performance

- **Duration:** 11 min
- **Started:** 2026-12-23T04:57:21Z
- **Completed:** 2026-12-23T05:09:00Z
- **Tasks:** 2 of 2
- **Files modified:** 5 created, 2 modified

## Accomplishments

- `e2e/lib/harness.mjs` exports `CSP` and `PERMISSIONS_POLICY` (byte-exact from the plan's interfaces block). `serveSwitchable` sends both on every response, the 404s and 400s included, so every existing group now runs under the policy the new origin sends. `openPage` adds a `securitypolicyviolation` listener that pushes `"<directive> <blocked uri>"` onto `window.__pppCsp` and calls `console.error("CSP violation: ...")`, which the existing `errors` collector already counts.
- `e2e/checks/csp.mjs` plays the seeded `firstQuestion` game on the laptop preset with Graphics on Auto and the worker allowed: header check, Start, wait for `[data-tier]` (it reached `high`, the 3D road), play to a verse card, Show answer, Go deeper, Continue, Settings, Bible credits, close, reload under the worker. Eight checks: header equals CSP, the walk completes, no violation before the reload, none after, no console or page error, no same-origin status of 400 or more, and the teeth check.
- Teeth, proven: against the old Pages site (no CSP header) the group fails exactly two checks, the header check and the teeth check, and does not throw (`E2E EXPECTED-FAIL OK`).
- `deploy/nginx/pilgrims.vhost.conf` is RESEARCH Pattern 2: one `map $uri $ppp_cache_control` (no-cache, 1 year immutable under `/assets/`, 1 day for the four icons and `favicon.svg`), the port-80 server (ACME webroot, 301), the 443 server (certificate under `/etc/letsencrypt/live/pilgrims.519green.net/`, root `/usr/share/nginx/html/pilgrims/current`, `server_tokens off`, gzip for the seven listed types, six server-level `add_header ... always`, the manifest location, `try_files ... =404`). No `default_server`, no www name, no proxy, no brotli.
- `src/deploy.vhost.test.js` has 19 tests. The two header strings are compared with the harness exports by `toBe`; a brace-depth walk fails if any `add_header` sits in a location; the map's icon list must be exactly the five names; the HTTP-only file's server block must equal the full vhost's port-80 block both after whitespace collapse and byte for byte.
- `e2e/checks/headers.mjs` makes 37 checks with Node fetch: `/`, `/index.html`, `/sw.js`, `/manifest.webmanifest`, the main script and stylesheet found in index.html, `/favicon.svg`, `/pwa-192x192.png`, `/release.txt` (40 hex characters), an unknown path (404 with HSTS and CSP still present), and, only on https://pilgrims.519green.net, `http://pilgrims.519green.net/?x=1` answering 301 to the https URL. It records the values read in `ctx.detail.headers`.
- To show the headers group can pass, I ran it against a throwaway Node server (kept in the scratchpad, not in the repo) that sends the vhost's headers and gzip in front of a real build: 37 checks, `E2E OK`. I stopped that server afterwards.

## Task Commits

1. **Task 1 (tracer): harness exports and listener, csp group, the vhost, the byte-equal test** - `b4fd3e9` (feat)
2. **Task 2: live headers group, HTTP-only first step, whole local regression under the CSP** - `f66b743` (feat)

Tracer gate: auto mode is not active and `human_verify_mode` is `end-of-phase`; the tracer's `<verify>` is automated only, so all three commands were re-run end to end before Task 2 (vitest 16 passed at that point; `csp smoke shell setup` E2E OK; the old-site expect-fail E2E EXPECTED-FAIL OK). Expansion went ahead.

## Verification Run

- `npx vitest run src/deploy.vhost.test.js`: 19 passed.
- `node e2e/run.mjs csp smoke shell setup`: csp 8, smoke 6, shell 138, setup 144 checks, E2E OK.
- `node e2e/run.mjs offline translation large-text`: 123, 95 and 95 checks, E2E OK. `node e2e/run.mjs two-deploy --no-build`: 62 checks, E2E OK.
- `node e2e/run.mjs csp --url https://avocadopanic.github.io/pilgrims-predestined-path/ --expect-fail` and `node e2e/run.mjs headers --expect-fail`: both `E2E EXPECTED-FAIL OK`.
- `npm test`: 87 files, 2973 passed, 1 skipped (the skip is older than this plan).
- Acceptance greps: `export const CSP` 1, `securitypolicyviolation` 1, `content-security-policy` 1, `# BEGIN pilgrims-vhost` 1, `server_name pilgrims.519green.net;` 2, `ssl_certificate` in the HTTP-only file 0, the 301 line in it 1, `PERMISSIONS_POLICY` in headers.mjs 2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two helpers in offline.mjs had to be exported**
- **Found during:** Task 1 (writing the csp walk)
- **Issue:** the plan says the csp group plays to a question card "the way wholeGamePart does", but `playToVerseCard` and `openVerseBlock` were module-private in `e2e/checks/offline.mjs`, which is not in this plan's `files_modified`.
- **Fix:** added `export` to those two function declarations (two changed lines) and imported them, rather than copying about 40 lines of game-playing code that would drift from the original.
- **Files modified:** e2e/checks/offline.mjs
- **Verification:** `offline` still passes 123 checks.
- **Committed in:** b4fd3e9

**2. [Plan wording] The HTTP-only BEGIN comment cannot say "ssl"**
- My first comment on the HTTP-only file's BEGIN line said "the ssl block follows", which the new "no TLS directive" test rightly flagged (`\bssl`). The comment now says "the HTTPS server block follows once the certificate exists". No behaviour changed.

---

**Total deviations:** 1 auto-fixed (blocking) and one wording note. **Impact:** none on behaviour; one extra file touched by two words.

## Issues Encountered

- The CSP needed no extra source. No group reported a violation under the policy as D-17 wrote it, so the prohibition (no `'unsafe-eval'`, no wildcard, no `'unsafe-inline'` in `script-src`) held without any judgment call; `src/deploy.vhost.test.js` also asserts it.
- `img-src ... data: blob:` stays because D-17 names it, although the build uses neither today (RESEARCH). It can be dropped later if wanted.
- Not run here, by design: nginx itself. `nginx -t` on the block, the real certificate and the gzip and 301 behaviour are checked only after gate 1 (plans 08-05 and 08-06). Edge probe item HOST-03 "unclassified" stays carried as an assumption, as the plan said.
- The probe server I wrote for the headers proof was one throwaway process I started and stopped by its process id.

## Authentication Gates

None.

## User Setup Required

None in this plan. Nothing was pushed and nothing on broadside or any remote host was touched.

## Known Stubs

None.

## Threat Flags

None. The files add no network endpoint or trust boundary beyond the two the plan's threat model names (T-08-08 to T-08-13), each now covered: T-08-08 and T-08-09 by the csp group and the CSP pins, T-08-10 by the byte-equal test, T-08-11 by `server_tokens off` and the server-header check, T-08-12 by nosniff and the manifest location, T-08-13 by the brace-depth test.

## Next Phase Readiness

- Plan 08-04 (CI) can run `npm test` as before; the new test file is part of it.
- Plans 08-05 and 08-06 install `deploy/nginx/pilgrims.http-only.conf` first, then replace it with `deploy/nginx/pilgrims.vhost.conf` between the same two markers, in place (the single-file mount).
- After the first release, run `node e2e/run.mjs headers csp --url https://pilgrims.519green.net/`.
- One thing to watch on the real origin: an unrecognised Permissions-Policy name would log a console error that the `csp` group counts. The five names used are the well-known ones.

## Self-Check: PASSED

- e2e/checks/csp.mjs, e2e/checks/headers.mjs, deploy/nginx/pilgrims.vhost.conf, deploy/nginx/pilgrims.http-only.conf and src/deploy.vhost.test.js exist; e2e/lib/harness.mjs holds `export const CSP`.
- Commits b4fd3e9 and f66b743 are ancestors of HEAD; `git rev-list --count fb12cc3..HEAD` is 2 at SUMMARY time.
- No file in `deploy/nginx/` or `src/deploy.vhost.test.js` holds a CR, an em dash or a curly quote (asserted by the test for the vhost; the HTTP-only file is checked for CR by its test).

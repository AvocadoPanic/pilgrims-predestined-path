# Phase 8: Move to pilgrims.519green.net - Context

**Gathered:** 2026-12-21
**Status:** Ready for planning

<domain>
## Phase Boundary

The game moves off GitHub Pages to https://pilgrims.519green.net, served as static files by the existing nginx on the `broadside` Hetzner server. The base path becomes `/`. CI builds on every push to `main` and the server pulls each release. The old address (avocadopanic.github.io/pilgrims-predestined-path/) becomes a permanent redirect with a self-destroying service worker. Nothing in the game itself changes: no engine, content or layout work.

Out of scope here: any game server, WebSocket or API path (Phase 9), carrying saved settings across origins, brotli, retiring `cc01`.

</domain>

<decisions>
## Implementation Decisions

### Where it runs
- **D-01:** The site runs on `broadside` (`broadside.519green.net`, 87.99.146.52), not on `cc01` and not on a new server. It is one more vhost in the existing host nginx, serving a static folder `/opt/pilgrims-site/`. User choice, 2026-12-21 ("broadside"). — **Reversibility:** costly — moving hosts later means a new DNS value, a new cert and a deploy-target change, and installed copies are tied to the hostname, not the IP, so they survive a host move behind the same name.
  - **Amended 2026-12-21 (plan-phase, user choice "html/pilgrims"):** the static folder is `/opt/519green-site/html/pilgrims/` (with `releases/` and `current` under it), not `/opt/pilgrims-site/`. The live read-only check found that `519green-web` bind-mounts only `/opt/519green-site/html`, so `/opt/pilgrims-site` could not be served without recreating the container that runs all 7 sites. This follows the fourmothers pattern. Every later mention of `/opt/pilgrims-site` in this file (D-08) means this path.
- **D-02:** The DNS record is already added: `A pilgrims.519green.net -> 87.99.146.52`, TTL 3600, at he.net (zone went from 49 to 50 records, nothing else changed; ns1.he.net answers it). No AAAA, because no IPv6 address for broadside is known. Any further DNS change needs the user's go-ahead.
- **D-03:** Nothing on broadside has been changed yet. Its live state (nginx.conf contents, certbot setup, docker state, disk, how `519green-web` is started) comes from memory notes and the boylstonband deploy doc, not from a live check; research must inspect it read-only before the first change.

### Web server, TLS and DNS
- **D-04:** TLS uses certbot `--webroot` at `/opt/519green-site/acme`, the same method as boylstonband.org. The HTTP-only server block goes in first; the `ssl` block follows once the certificate exists (an ssl block pointing at a missing cert fails `nginx -t`).
- **D-05:** The vhost block is appended to `/opt/519green-site/nginx.conf`. Back up the file first, run `nginx -t` before every reload, and never bind ports 80 or 443 for a new container (the broadside rule).
- **D-06:** Redirect `http://` to `https://` only. No `www.pilgrims` name.
- **D-07:** No path is reserved for the Phase 9 game server now. Phase 9 adds its own localhost container and proxy location when it needs them.

### How CI deploys
- **D-08:** Pull model, "for now" (the user may revisit it). CI builds on every push to `main` after the tests pass, publishes a tarball plus a sha256 as a GitHub release asset, and a systemd timer on broadside downloads the newest release, checks the checksum, unpacks it to `/opt/pilgrims-site/releases/<sha>` and flips a `current` symlink. The repo is public, so no token is needed. Reason: broadside's public SSH port is filtered (only WireGuard 10.150.0.20 reaches it), so a GitHub-hosted runner cannot push to it.
- **D-09:** Keep the last 3 releases. After each switch a smoke check runs on the server (index, `sw.js`, manifest, icons); a failure flips the symlink back automatically and marks the run failed. A one-line manual rollback also exists.
- **D-10:** After the switch the live smoke check runs against https://pilgrims.519green.net (the same file list the Pages workflow checks today). The offline and two-deploy e2e groups are re-run once on the new address.
  - **Amended 2026-12-21 (plan-phase, user choice "Amend D-10: use live-update"):** on the new address the two-deploy update check is the `live-update` e2e group (live build A, a pushed build B pulled by broadside, the installed copy updates), not the `two-deploy` group. `two-deploy` builds and serves its own two sites locally (`e2e/checks/two-deploy.mjs:475-478`), so it cannot run against a live origin; it keeps running locally as before. The `offline` group is re-run on the new address via `--url`.

### The old address
- **D-11:** The final build on avocadopanic.github.io redirects automatically to `https://pilgrims.519green.net/`, keeping `?seed=` (and any other query or hash that applies), with a visible "We moved" link as the fallback.
- **D-12:** That build ships the project's self-destroying kill-switch worker (it unregisters, clears its caches and reloads, then the page redirects), and the page tells installed-app users to reinstall from the new address. `KILL_SWITCH` in `vite.config.js` must stay false on the real build (a build test enforces it), so the moved build needs its own flag; how is left to the planner.
  - **Amended 2026-12-21 (plan-phase, user choice "only ppp: caches"):** "clears its caches" means only Cache Storage entries whose names start with `ppp:` (standing rule 2). Other projects' caches on avocadopanic.github.io must not be deleted, so vite-plugin-pwa's built-in `selfDestroying` stub (which deletes every cache on the origin) is not used as is; the moved build ships a small custom stub that filters `caches.keys()` by the `ppp:` prefix, and a test asserts the filter. Revision note: the real build's only cache is Workbox's precache `workbox-precache-v2-<scope>` (no `cacheId` is set in `vite.config.js`), so the stub deletes caches named `ppp:*` plus exactly the precache for its own scope; other projects' precaches have other scopes and are kept. Confirmed by the user 2026-12-22 ("Yes, delete it too"): the stub may delete this game's own precache.
- **D-13:** The redirect stays up indefinitely (Pages is free, and old shared seed links keep working).
- **D-14:** Saved settings (names, sound, graphics, translation, Large text) are not carried to the new origin. The "We moved" page says so. No settings-migration code.

### Cache, compression and security headers
- **D-15:** `sw.js`, `index.html`, `manifest.webmanifest` and the worker registration file are `no-cache`. Everything under `/assets/` (content-hashed) is cached for 1 year and `immutable`. Icons and `favicon.svg` are cached for 1 day.
- **D-16:** gzip on for JS, CSS, HTML, SVG and the manifest. No brotli.
- **D-17:** An enforced Content Security Policy: `default-src 'self'`, scripts from self only, `style-src 'self' 'unsafe-inline'` (the app uses inline `style=` throughout), images and fonts from self plus `data:` and `blob:` for images, `connect-src 'self'`. The e2e groups on the new address fail on any violation. If the 3D road needs another source, add that exact source and no more.
- **D-18:** HSTS for 1 year with no `includeSubDomains` and no `preload` (519green.net hosts other sites); `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `frame-ancestors 'none'`; a Permissions-Policy that leaves the screen wake lock (used by the game) alone.

### Requirements, order and sign-off
- **D-19:** Requirements for this phase, to be added to `.planning/REQUIREMENTS.md` under a new `Hosting` section with traceability rows:
  - **HOST-01:** Player can open the game at https://pilgrims.519green.net with every asset, the manifest and the service worker loading under the `/` base path and no 404s.
  - **HOST-02:** Every push to `main` runs the tests, builds and deploys to broadside; a failed smoke check rolls back automatically and the last 3 releases are kept.
  - **HOST-03:** The new origin sends the agreed cache, compression and security headers, and the app runs with no Content Security Policy violations.
  - **HOST-04:** Anyone who opens the old avocadopanic.github.io address, including an installed copy or a shared `?seed=` link, ends up at the new address, with a note that settings did not carry over.
  - **HOST-05:** The offline check and the two-deploy update check pass on the new address.
  HOST-01 to HOST-03 supersede `DEPL-02` and `DEPL-03`, which must be amended (as Phase 7 amended `PWA-03`).
- **D-20:** The user's go-ahead is required before each of three steps: the first change on broadside (back up nginx.conf, `nginx -t`, reload, issue the certificate); the first release published to the new host; and the final push that turns the old address into the redirect. No other step needs a stop. The DNS record in D-02 was added on the user's explicit request before this gate list existed.
- **D-21:** Order of cutover: stand the new host up and verify it with the real build while the old address still serves the game as it is; ship the redirect build last.
- **D-22:** Claude does all testing. Checks that need a real iPhone or a physical device are dropped, not handed to the user (project memory, 2026-12-05). Playwright e2e on the new address covers install, offline and update.

### Added at plan-phase (2026-12-21, user answers to checker iteration 3)
- **D-23:** The old address's moved page shows its note (we moved; settings such as names, sound, graphics, translation and Large text did not carry over; installed-app users reinstall from the new address) with a visible "Go now" link, and redirects automatically after about 4 seconds, keeping `?seed=` and hash per D-11. A script-enabled visitor therefore sees the note before leaving; with scripts off the page and link stay. The `moved` e2e group checks both the note being visible before the redirect and the redirect happening. User choice "Hold note ~4s".
- **D-24:** No 404 for a page loaded just before a release switch: each new release also carries the previous release's content-hashed `/assets/` files (a union; hashed names cannot collide), so an older page still finds its lazy chunks after `current` flips. Implemented in the pull script with a test. HOST-01's "no 404s" stays as written. User choice "Carry old assets over".
- **D-25:** Plan 08-10's commits (the `live-moved` e2e group, the `--dispatch` flag in `e2e/run.mjs`, the README note) are pushed to `origin/main` as part of the gate-3 go-ahead, so the gate-3 evidence can be reproduced from GitHub. That push makes one more release, which broadside's pull timer deploys like any other. User choice "Push at gate 3".
- **D-26:** Phase 7 review WR-04 is fixed in Phase 8 (plan 08-01): the deploy-gating test `src/content/wordingSignoff.test.js` must not read a file inside a phase directory that `/gsd-cleanup` can archive. Move the approved sign-off sheet (`.planning/phases/07-your-translation-even-offline/07-WORDING-SIGNOFF.md`) to a stable path the test owns and point the test at it. User choice 2026-12-22 "Fix in Phase 8".

### Claude's Discretion
- How the moved build is produced and deployed to Pages while the real build goes to broadside (a build flag, a second workflow job, or a branch).
- The systemd timer interval, the release tag scheme, where the checksum file lives and how the server picks the newest release.
- Exact nginx `location` blocks, certificate renewal handling and the precise CSP source list (D-17).
- Wording of the "We moved" page, within the project copy rules.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap and requirements
- `.planning/ROADMAP.md` (Phase 8 section, lines 577-596) - goal, notes on the base path change, the new-origin fresh install, the old-address redirect and the CI change
- `.planning/REQUIREMENTS.md` - `DEPL-02`, `DEPL-03` to amend; add the `HOST-01` to `HOST-05` section
- `.planning/PROJECT.md` - constraints (hosting line updated for Phase 8)

### Service worker, install and update rules
- `docs/PWA.md` - standing rules 1 to 6 (rule 1 applies afresh on the new origin; rule 4 no takeover; rule 6 the precache), the kill switch, the Phase 7 offline sections
- `vite.config.js` - `base`, manifest `id` and `start_url`, `KILL_SWITCH`, `registerType: 'prompt'`, workbox globs
- `src/pwa/updates.js`, `src/pwa/store.js`, `src/pwa/startWithUpdate.js` - update flow that must keep working across the new origin

### Build, CI and tests
- `.github/workflows/deploy.yml` - current Pages workflow and its two smoke checks (the model for D-10)
- `src/build-output.test.js` - base path, precache, kill-switch and URL-allowlist assertions that change with the base path
- `e2e/lib/harness.mjs` (`buildSite`, `serveSwitchable`, `openPage`), `e2e/checks/two-deploy.mjs`, `e2e/checks/live-update.mjs`, `e2e/checks/offline.mjs` - the groups re-run on the new address
- `.planning/phases/07-your-translation-even-offline/07-REVIEW.md` - WR-01 (`e2e/checks/live-update.mjs:235-238`, the "build A is the 6.1 build" check) fails on any future release run and must be fixed or replaced before the e2e re-run

### The server and DNS
- `C:/Users/James/github/boylstonband-site/deploy.md` - the working pattern on broadside (nginx vhost by SNI, certbot webroot at `/opt/519green-site/acme`, `docker-compose.broadside.yml`, WireGuard SSH, backup-then-deploy, rollback)
- `C:/Users/James/github/boylstonband-site/Caddyfile` - not used on broadside; the dedicated-server variant
- `C:/Users/James/.claude/projects/C--Users-James/memory/project_broadside.md` - broadside facts (host nginx container `519green-web`, certbot with HE DNS-01 hook, ports 80/443 owned there); dated 2026-07-18, verify live
- `C:/Users/James/Projects/Hetzner/Home/CLAUDE.md` and `HeadlessPrompt.md` - the Home target (cc01) and its minimal firewall; context for why cc01 was not chosen
- `C:/Users/James/.claude/skills/henetdns/SKILL.md` - how DNS is changed (user logs in; list before and after; confirm before any change)

### Discussion record
- `.claude/plans/2026-12-21-phase-8-discuss.md` - the full dialogue, answers verbatim, the DNS change

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `.github/workflows/deploy.yml` smoke-check loops: reuse their file list (manifest, `sw.js`, the three icons, the apple icon) and retry pattern against the new URL.
- `e2e/lib/harness.mjs` `buildSite` and `serveSwitchable`: build a site into a folder and serve two builds from one origin; the two-deploy and offline groups already run against any base URL.
- `vite.config.js` `selfDestroying: KILL_SWITCH` and the `docs/PWA.md` kill-switch procedure: the mechanism for D-12.

### Established Patterns
- The base path is hard-coded as `/pilgrims-predestined-path/` in `vite.config.js` (`base`, manifest `id`), `index.html` via `%BASE_URL%`, `.github/workflows/deploy.yml`, `e2e/lib/harness.mjs`, `e2e/checks/live-update.mjs`, `src/build-output.test.js`, `src/App.flow.test.jsx`, `src/game/seedCode.test.js`, `src/content/signoff.test.js`, `scripts/fetch-sources.mjs` and `scripts/fetch-verses.mjs` (a User-Agent string). Each must be reviewed for the `/` base.
- Every storage key and cache name starts with `ppp:` (rule 2); on a dedicated origin this still holds and costs nothing.
- Tests gate the deploy (`npm test` before `npm run build`); `.planning/**` pushes do not run CI (`paths-ignore`).
- Standing rule: change no DNS record or server without the user's go-ahead (ROADMAP note); `henetdns` needs the user to log in first.

### Integration Points
- Broadside nginx: `/opt/519green-site/nginx.conf` (vhost by hostname/SNI), webroot `/opt/519green-site/acme`.
- GitHub: a release asset per build is the hand-off to the server timer (D-08).
- Old Pages site: still deployed by this repo's workflow; the moved build replaces its content last (D-21).

</code_context>

<specifics>
## Specific Ideas

- The user chose broadside after asking where boylstonband runs: "put it where the other sites already are" is the deciding idea.
- "a for now" on the deploy transport means the pull model is accepted provisionally; revisit if it proves awkward.
- No other particular references or "like X" requests.

</specifics>

<deferred>
## Deferred Ideas

- A reserved proxy path or localhost container for the Phase 9 game server (D-07) - Phase 9.
- Carrying saved settings across origins (D-14) - not wanted now.
- Brotli precompression (D-16) - small gain for the build work.
- An AAAA record for pilgrims.519green.net - needs broadside's IPv6 address, not known.
- Retiring `cc01` - separate housekeeping, not this phase.
- Reviewed todos: none matched this phase.

</deferred>

---

*Phase: 8-Move to pilgrims.519green.net*
*Context gathered: 2026-12-21*

# Phase 8: Move to pilgrims.519green.net - Research

**Researched:** 2026-12-21
**Domain:** static-site hosting cutover (Vite PWA base path, nginx vhost on a shared host, certbot webroot, GitHub release pull deploy, GitHub Pages redirect plus service-worker kill switch, Playwright e2e on a live origin)
**Confidence:** HIGH on server state and repo facts (read live this session); MEDIUM on the pull-script and workflow designs (proposed here, not yet run)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Where it runs**
- **D-01:** The site runs on `broadside` (`broadside.519green.net`, 87.99.146.52), not on `cc01` and not on a new server. It is one more vhost in the existing host nginx, serving a static folder `/opt/pilgrims-site/`. User choice, 2026-12-21 ("broadside"). — **Reversibility:** costly — moving hosts later means a new DNS value, a new cert and a deploy-target change, and installed copies are tied to the hostname, not the IP, so they survive a host move behind the same name.
- **D-02:** The DNS record is already added: `A pilgrims.519green.net -> 87.99.146.52`, TTL 3600, at he.net (zone went from 49 to 50 records, nothing else changed; ns1.he.net answers it). No AAAA, because no IPv6 address for broadside is known. Any further DNS change needs the user's go-ahead.
- **D-03:** Nothing on broadside has been changed yet. Its live state (nginx.conf contents, certbot setup, docker state, disk, how `519green-web` is started) comes from memory notes and the boylstonband deploy doc, not from a live check; research must inspect it read-only before the first change.

**Web server, TLS and DNS**
- **D-04:** TLS uses certbot `--webroot` at `/opt/519green-site/acme`, the same method as boylstonband.org. The HTTP-only server block goes in first; the `ssl` block follows once the certificate exists (an ssl block pointing at a missing cert fails `nginx -t`).
- **D-05:** The vhost block is appended to `/opt/519green-site/nginx.conf`. Back up the file first, run `nginx -t` before every reload, and never bind ports 80 or 443 for a new container (the broadside rule).
- **D-06:** Redirect `http://` to `https://` only. No `www.pilgrims` name.
- **D-07:** No path is reserved for the Phase 9 game server now. Phase 9 adds its own localhost container and proxy location when it needs them.

**How CI deploys**
- **D-08:** Pull model, "for now" (the user may revisit it). CI builds on every push to `main` after the tests pass, publishes a tarball plus a sha256 as a GitHub release asset, and a systemd timer on broadside downloads the newest release, checks the checksum, unpacks it to `/opt/pilgrims-site/releases/<sha>` and flips a `current` symlink. The repo is public, so no token is needed. Reason: broadside's public SSH port is filtered (only WireGuard 10.150.0.20 reaches it), so a GitHub-hosted runner cannot push to it.
- **D-09:** Keep the last 3 releases. After each switch a smoke check runs on the server (index, `sw.js`, manifest, icons); a failure flips the symlink back automatically and marks the run failed. A one-line manual rollback also exists.
- **D-10:** After the switch the live smoke check runs against https://pilgrims.519green.net (the same file list the Pages workflow checks today). The offline and two-deploy e2e groups are re-run once on the new address.

**The old address**
- **D-11:** The final build on avocadopanic.github.io redirects automatically to `https://pilgrims.519green.net/`, keeping `?seed=` (and any other query or hash that applies), with a visible "We moved" link as the fallback.
- **D-12:** That build ships the project's self-destroying kill-switch worker (it unregisters, clears its caches and reloads, then the page redirects), and the page tells installed-app users to reinstall from the new address. `KILL_SWITCH` in `vite.config.js` must stay false on the real build (a build test enforces it), so the moved build needs its own flag; how is left to the planner.
- **D-13:** The redirect stays up indefinitely (Pages is free, and old shared seed links keep working).
- **D-14:** Saved settings (names, sound, graphics, translation, Large text) are not carried to the new origin. The "We moved" page says so. No settings-migration code.

**Cache, compression and security headers**
- **D-15:** `sw.js`, `index.html`, `manifest.webmanifest` and the worker registration file are `no-cache`. Everything under `/assets/` (content-hashed) is cached for 1 year and `immutable`. Icons and `favicon.svg` are cached for 1 day.
- **D-16:** gzip on for JS, CSS, HTML, SVG and the manifest. No brotli.
- **D-17:** An enforced Content Security Policy: `default-src 'self'`, scripts from self only, `style-src 'self' 'unsafe-inline'` (the app uses inline `style=` throughout), images and fonts from self plus `data:` and `blob:` for images, `connect-src 'self'`. The e2e groups on the new address fail on any violation. If the 3D road needs another source, add that exact source and no more.
- **D-18:** HSTS for 1 year with no `includeSubDomains` and no `preload` (519green.net hosts other sites); `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `frame-ancestors 'none'`; a Permissions-Policy that leaves the screen wake lock (used by the game) alone.

**Requirements, order and sign-off**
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

### Claude's Discretion
- How the moved build is produced and deployed to Pages while the real build goes to broadside (a build flag, a second workflow job, or a branch).
- The systemd timer interval, the release tag scheme, where the checksum file lives and how the server picks the newest release.
- Exact nginx `location` blocks, certificate renewal handling and the precise CSP source list (D-17).
- Wording of the "We moved" page, within the project copy rules.

### Deferred Ideas (OUT OF SCOPE)
- A reserved proxy path or localhost container for the Phase 9 game server (D-07) - Phase 9.
- Carrying saved settings across origins (D-14) - not wanted now.
- Brotli precompression (D-16) - small gain for the build work.
- An AAAA record for pilgrims.519green.net - needs broadside's IPv6 address, not known.
- Retiring `cc01` - separate housekeeping, not this phase.
- Reviewed todos: none matched this phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

HOST-01 to HOST-05 are not yet in `.planning/REQUIREMENTS.md` (`[VERIFIED: REQUIREMENTS.md read in full, no HOST rows]`). The plans must add a `### Hosting` section and five traceability rows, amend DEPL-02 and DEPL-03 (see "Requirements edits" below), and update the coverage count (v1 total 54 becomes 59).

| ID | Description (D-19 wording) | Research Support |
|----|----------------------------|------------------|
| HOST-01 | Open the game at https://pilgrims.519green.net, every asset, manifest and service worker under `/`, no 404s | "Base-path inventory" (every file to change), `build-output.test.js` rewrite, CI live file loop, `e2e --url` run |
| HOST-02 | Every push to `main` tests, builds, deploys to broadside; failed smoke check rolls back; last 3 releases kept | "Release pipeline" (workflow, pull script, units), rollback-loop pitfall, script test under WSL/CI |
| HOST-03 | Agreed cache, compression and security headers; no CSP violations | "nginx vhost" (map-based headers, gzip, mime), CSP source list derived from the built bundle, CSP e2e listener |
| HOST-04 | Old address (installed copy, `?seed=` link) ends at the new address with a settings note | "The moved build" (separate Vite config, kill-switch stub, redirect page, 404.html), `moved` e2e group |
| HOST-05 | Offline check and two-deploy update check pass on the new address | "e2e on the new origin" (`--url` flag, `live-update` rewrite, WR-01 fix) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

From `.claude/CLAUDE.md` (project) and `C:\Users\James\.claude\CLAUDE.md` (global), read this session:

- **GSD enforcement:** file edits start through a GSD command; the planner's plans are the entry point. No direct repo edits outside a GSD workflow.
- **Hosting constraint (project):** static site, no server, no secret API keys, until Phase 8 moves the site to https://pilgrims.519green.net on the Home Hetzner server. No secret is needed for this phase: the repo is public and the pull model uses no token `[VERIFIED: gh api repos/AvocadoPanic/pilgrims-predestined-path -> "private":false]`.
- **Tech stack:** keep React + Vite; the existing game keeps working. No new npm dependency is needed anywhere in this phase.
- **Conventions:** 2-space indentation, `.js`/`.jsx`, no linter. `.gitattributes` is `* text=auto eol=lf`, so shell scripts and nginx snippets in the repo are LF `[VERIFIED: .gitattributes]`.
- **Global:** never `sed -i` (Windows git-bash truncation bug; use Edit/Write or Python); never `find /` or any drive-root recursive search; do not commit, push or amend unless asked (D-20 gates make this explicit for the three pushes); no destructive ops without confirmation; no em dashes and ASCII straight quotes in all prose and copy (applies to the "We moved" page and to docs); avoid the banned AI-ism phrases in docs and copy.
- **Memory:** Claude does all testing; checks that need a physical device are dropped (D-22). Pin agent models only if CONTEXT.md says so (it does not for Phase 8).
- **Auto-mode rule seen this session:** raw prod-DB writes over SSH and `drizzle-kit migrate` are blocked; neither is part of this phase. Broadside changes in this phase are file, nginx and systemd changes behind D-20 gate 1.

## Summary

Broadside was reachable over WireGuard SSH on the first attempt and inspected read-only (no write other than certbot's own log line). The shape of the host changes two things in the CONTEXT plan. First, `519green-web` is a standalone `docker run` (no compose labels) with exactly four bind mounts, and `/opt/pilgrims-site` is not one of them, so a folder at that path is invisible to nginx unless the container is recreated. The working precedent on this box (fourmothers) serves a static site from a subfolder of the existing `/opt/519green-site/html` mount. Second, `/opt/519green-site/nginx.conf` is itself a single-file bind mount, so any editor that replaces the inode leaves the container reading the old config; the edit must be in place and the in-container hash must be compared before `nginx -t`.

The repo side is small and well bounded: `src/` contains no hard-coded base (grep found none), so the base change is `vite.config.js`, one test file, two e2e files, three string-bearing tests, the workflow and docs. The risky parts are behavioural, not textual: (1) with base `/` several `build-output.test.js` guards lose their distinctive prefix and silently weaken; (2) a rollback on the server will be undone on the next timer tick unless the failed release is remembered; (3) the Pages deploy must never receive a base-`/` build, so the workflow change and the base change must land in the same push; (4) `live-update.mjs` is welded to `git push`, the old workflow name and the old URL, and carries the WR-01 defect.

**Primary recommendation:** Serve from `/opt/519green-site/html/pilgrims/{releases,current}` (the fourmothers pattern, no container recreate; user confirms this deviation from the literal D-01 path at gate 1), publish `pilgrims-site.tar.gz` + `.sha256` + `release.txt` as fixed-name release assets, pull them with a 2-minute systemd timer running a tested bash script that records failed releases, set all headers once at server level through an nginx `map`, produce the Pages redirect with a separate `vite.moved.config.js` deployed by a `workflow_dispatch` workflow, and add a `--url` flag to `e2e/run.mjs` so the existing `offline`, `setup`, `shell` and `smoke` groups run against the live origin.

## Broadside Live State (read-only inspection, D-03)

All rows `[VERIFIED: ssh james@10.150.0.20, 2026-12-21 about 21:15 EST, read-only commands]`. Access: SSH over WireGuard to `10.150.0.20` as user `james` (uid 1000, groups `adm`, `sudo`, `docker`), key auth, first attempt succeeded. Host name `broadside`, `Linux broadside 6.8.0-90-generic`. `sudo -n true` succeeds (passwordless sudo). The memory file and deploy.md matched reality on host, user and route.

| Item | Observed (verbatim where quoted) | Consequence for the plan |
|------|----------------------------------|--------------------------|
| nginx container | `519green-web  nginx:alpine  Up 2 weeks  0.0.0.0:80->80/tcp, [::]:80->80/tcp, 0.0.0.0:443->443/tcp, [::]:443->443/tcp`; `nginx version: nginx/1.31.1`; `Restart=unless-stopped NetMode=bridge Cmd=[nginx -g daemon off;]`; labels only `{"maintainer":"NGINX Docker Maintainers <docker-maint@nginx.com>"}` | Standalone `docker run`, not compose. Never touch its port bindings (D-05). Image id equals `nginx:alpine` locally (`sha256:8b1e7874...`), so `docker run nginx:alpine nginx -t` would test with the same binary. |
| Bind mounts (all `rw=false`) | `/opt/519green-site/html -> /usr/share/nginx/html`; `/opt/519green-site/acme -> /var/acme`; `/etc/letsencrypt -> /etc/letsencrypt`; `/opt/519green-site/nginx.conf -> /etc/nginx/conf.d/default.conf` | `/opt/pilgrims-site` is NOT visible in the container. Use `/opt/519green-site/html/pilgrims/` (see Open Question 1). |
| Config is a single-file mount | host and container `sha256sum` both `8eea325190269714cff0ac58706467b18f6df4400ace9f6acc0577d719282be3`; file owner `james`, mode 644; `nginx -t` reports `syntax is ok` / `test is successful` | Edit in place (no rename, no `install`, no editor swap file). Compare the two hashes before every `nginx -t`. |
| Main nginx.conf | `gzip` line is commented: `#gzip  on;`; `include /etc/nginx/conf.d/*.conf;`; `include /etc/nginx/mime.types;` | gzip must be enabled in our server block. |
| mime types | grep of `/etc/nginx/mime.types` for `webmanifest|svg|woff2|javascript` returned only: `application/javascript  js;`, `image/svg+xml  svg svgz;`, `font/woff2  woff2;` | `.webmanifest` has no mapping, so it would be sent as `application/octet-stream` (default_type). Add a `location = /manifest.webmanifest` with `default_type application/manifest+json;`. |
| Existing vhosts in nginx.conf | 519green.net (default_server on 80 and 443, `server_name 519green.net www.519green.net _;`), boylstonband.org, recast, questboard, gainsayer, fourmothers (static), syb. Marker convention `# BEGIN <name>-vhost` / `# END <name>-vhost` | Append a `# BEGIN pilgrims-vhost` block. Static precedent: `root /usr/share/nginx/html/fourmothers;` |
| Catch-all ACME | port-80 default server has `location ^~ /.well-known/acme-challenge/ { root /var/acme; default_type "text/plain"; }` for any Host | certbot webroot validation for `pilgrims.519green.net` works with NO nginx change. A GET to `http://pilgrims.519green.net/.well-known/acme-challenge/probe-readonly` from this PC returned 404 (reaches broadside, port 80 open from the internet). |
| certbot | `certbot 2.9.0`; `certbot.timer` enabled, `ExecStart=/usr/bin/certbot -q renew --no-random-sleep-on-renew`; 7 certs, all ECDSA; no cert for pilgrims yet | Issue with `--webroot -w /opt/519green-site/acme -d pilgrims.519green.net --deploy-hook "docker exec 519green-web nginx -s reload"`. |
| Renewal hooks | siblings carry `renew_hook = docker exec 519green-web nginx -s reload`; `authenticator = webroot` for fourmothers, gainsayer, questboard, syb; `authenticator = manual` for 519green.net, boylstonband.org, recast. **`syb.519green.net.conf` has no `renew_hook`** (its renewals will not reload nginx). `/etc/letsencrypt/renewal-hooks/{deploy,post,pre}` are empty. | The new cert must be issued with `--deploy-hook` so it is saved as `renew_hook`. The syb gap is unrelated: report to the user, do not fix in this phase. |
| Docker state | 13 containers up (questboard x3, summeryouthband, boylstonband, recast-web, bpd-relay, talking-back x2, questboard-devdb, 519green-web, abuse stack x4). `questboard-worker-1` shows `(unhealthy)`; not ours. | Nothing to change. Do not touch. |
| Disk | `/dev/sda1 150G 52G 93G 36% /` | Ample for 3 releases (~1.5 MB each unpacked). |
| systemd | `systemd 255 (255.4-1ubuntu8.18)`; `questboard-autodeploy.timer` is an existing pull-deploy precedent: `OnBootSec=2min`, `OnUnitActiveSec=5min`, `RandomizedDelaySec=30`, `Persistent=true`; service `Type=oneshot`, `TimeoutStartSec=20min`. Its script `/srv/questboard/bin/poll-deploy.sh` is not readable by `james` (Permission denied). | Use the same unit shape. No timer named for pilgrims exists. |
| Tools | present: `curl`, `tar`, `sha256sum`, `gzip`, `jq`, `git`, `certbot`, `flock`, `install`, `ln`, `readlink`, `mktemp`; **missing: `gh`** | Pull script must use `curl` against public github.com URLs, not `gh`. |
| Directories | `/opt/519green-site/html` and `/opt/519green-site/acme` owned by `james` (755); `/opt/519green-site/html/fourmothers` 775 james; `umask` 0002; `/opt/pilgrims-site` does not exist; `/opt/519green-site` has timestamped backups `nginx.conf.bak-<stamp>-<name>` | `james` can create `html/pilgrims` and run the service without sudo. Backup naming: `nginx.conf.bak-YYYYMMDD-HHMMSS-pilgrims`. |
| Outbound GitHub | `curl https://github.com/AvocadoPanic/pilgrims-predestined-path/releases/latest/download/release.txt` returns `404 remote=140.82.114.3` (expected: no release exists yet; `gh release list` is empty); `api.github.com` reachable | Pull works from broadside. 404 until the first release is the normal "nothing to deploy" state. |
| DNS | `getent hosts pilgrims.519green.net` on broadside returns `87.99.146.52` | D-02 confirmed. |
| IPv6 | `ip -6 addr show scope global` shows an inet6 address on eth0 and docker publishes `[::]:80`/`[::]:443`. D-02 and the Deferred list say no IPv6 address is known. | Informational only: an AAAA record stays deferred and needs the user's go-ahead, plus a check that the Hetzner firewall passes v6 80/443. |

**Read-only commands that ran on broadside** (full list for the audit trail): `echo/hostname/id/uname/date`; `docker ps --format`; `docker inspect 519green-web` (format strings for config, mounts, port bindings, labels); `docker exec 519green-web nginx -v`; `docker exec 519green-web cat /etc/nginx/nginx.conf`; `docker exec ... grep mime.types`; `docker exec ... ls conf.d`; `docker exec ... sha256sum`; `docker exec 519green-web nginx -t` (config test only); `docker image inspect nginx:alpine`; `df -h`; `ls -la /opt /opt/519green-site /opt/519green-site/acme /opt/519green-site/html /opt/519green-site/html/fourmothers /srv/questboard/bin`; `stat`; `cat /opt/519green-site/nginx.conf`; `sha256sum` of it; `systemctl list-timers --all`, `list-unit-files`, `cat` of the questboard units and `certbot.service`, `--version`; `command -v` for 12 tools; `sudo -n true`; `sudo -n certbot certificates` (read-only; certbot appends a debug log to `/var/log/letsencrypt/letsencrypt.log`, the one side effect); `sudo -n ls`/`grep`/`cat` on `/etc/letsencrypt/renewal*` (the cat of the fourmothers renewal file was filtered with `grep -v -i -E "key|secret|token"`); `crontab -l`; `getent hosts`; `ip -6 addr show`; `ss -ltn`; `curl` HEAD/GET to api.github.com, github.com and release-assets.githubusercontent.com. Nothing was created, edited, reloaded, restarted or installed. The `sudo` calls appear in the host's auth log. No secret was read into this document.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Serving game files at `/` | CDN / Static (nginx on broadside) | none | Pure static files; no app server in this phase (D-07). |
| TLS, HSTS, redirect http to https | Frontend server (shared nginx container) | Host certbot | The container owns 80/443; certbot on the host writes certs into `/etc/letsencrypt`. |
| Cache, gzip, CSP and security headers | Frontend server (nginx `map` + server-level `add_header`) | CI test asserts the same strings | One place sets them; a repo test pins the string so the vhost and the e2e harness cannot drift. |
| Build and package (`dist/`, tarball, sha256, `release.txt`) | CI (GitHub Actions) | none | Tests gate the build, as today. |
| Delivery to the server | OS service (systemd timer + bash script on broadside) | GitHub release assets | Public SSH is filtered, so the server pulls (D-08). |
| Rollback and "keep 3" | OS service (same script) | nginx serves whatever `current` points at | Symlink flip is atomic; nginx needs no reload. |
| Install, offline and update behaviour | Browser (service worker, `ppp:` storage) | none | Unchanged code; only scope, id and base move. |
| Old-address redirect and worker kill | Browser (moved page script + stub worker) served by GitHub Pages | none | Pages cannot send a server redirect. |
| Post-deploy verification | CI (curl smoke) and Claude-run Playwright (e2e) | server script (rollback smoke) | Three independent layers: server rollback gate, CI live check, e2e. |

## Standard Stack

### Core
| Component | Version | Purpose | Why Standard |
|-----------|---------|---------|--------------|
| vite | `^8.3.1` (installed 8.3.1) `[VERIFIED: package.json, node_modules/vite/package.json]` | build with `base: '/'` | already the project's build |
| vite-plugin-pwa | `^1.3.0` (installed 1.3.0) `[VERIFIED: node_modules/vite-plugin-pwa/package.json]` | `generateSW` for the real build; `selfDestroying: true` for the moved build | its selfDestroying stub is the project's documented kill switch |
| vitest | `^5.0.2` | `npm test` gate | existing |
| playwright-core (in `e2e/`) | existing `e2e/package-lock.json` | live-origin e2e | existing; not a root dependency by rule `e2e/README.md` |
| nginx in `519green-web` | 1.31.1 `[VERIFIED: docker exec nginx -v]` | static vhost | already running; no install |
| certbot | 2.9.0 `[VERIFIED: certbot --version]` | cert issue and renewal | already running, webroot method |
| systemd | 255 `[VERIFIED: systemctl --version]` | timer + oneshot service | same pattern as `questboard-autodeploy` |
| GitHub Actions: `actions/checkout`, `actions/setup-node` | existing pins (checkout `3d3c42e5...` v7.0.1, setup-node `82076278...` v7.0.0) | build job | already pinned in `deploy.yml`; latest tags are checkout v7.0.1, setup-node v7.2.0 `[VERIFIED: gh api releases/latest]` (bumping setup-node is optional) |
| `gh` CLI on the runner | preinstalled on `ubuntu-latest` `[ASSUMED]` | `gh release create` | avoids a third-party release action; needs `GH_TOKEN: ${{ github.token }}` and `contents: write` |

### Supporting
| Component | Version | Purpose | When to Use |
|-----------|---------|---------|-------------|
| `actions/upload-artifact` | v7.0.2, commit `cf430e030ddbb5b0abf93d22962f4752f3646cd9` `[VERIFIED: gh api git/ref/tags]` | pass `dist` from a read-only build job to a write-scoped release job | only if the build and release are split into two jobs (recommended, least privilege) |
| `actions/download-artifact` | v8.0.2, commit `9000827ccba6bdab643e8b6fd33ac0654aef8333` `[VERIFIED: gh api git/ref/tags]` | same | same |
| `actions/configure-pages` / `upload-pages-artifact` / `deploy-pages` | existing pins in `deploy.yml` (v6.0.0, v5.0.0, v5.0.1) | deploy the moved build to Pages | the new `moved` workflow only |
| WSL Ubuntu (local) | present; has `curl tar sha256sum flock node python3`; symlinks work; no `nginx`, `docker`, `shellcheck` `[VERIFIED: wsl probe]` | run the pull-script test on Windows | git-bash `ln -s` makes copies, not symlinks (`[VERIFIED: ls -l b showed a regular file]`), so a symlink-flip test must run under WSL or CI |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| GitHub release pull | SSH push from CI over WireGuard | needs a runner on the WG network and a deploy key; rejected by D-08 |
| Fixed-name assets via `/releases/latest/download/<name>` | GitHub REST `releases/latest` JSON | the download URL needs no API, no `jq`, no rate limit (api.github.com is limited to 60/h per IP unauthenticated `[ASSUMED]`) |
| Recreate `519green-web` with `-v /opt/pilgrims-site:...` | site under `html/pilgrims` | recreating drops all 7 sites for seconds and requires reproducing the original `docker run` flags exactly; the subfolder pattern is already used by fourmothers |
| `PPP_MOVED` flag inside `vite.config.js` | separate `vite.moved.config.js` | a flag would put kill-switch logic into the real config the build test guards; a second file keeps `KILL_SWITCH=false` guard intact and lets the moved build use a different `base` and `input` |

**Installation:** none. No npm package is added anywhere in this phase (root, e2e or CI). The only new executable content is a bash script, two systemd units, one nginx block and workflow YAML, all kept in the repo under `deploy/`.

**Version verification:** versions above were read from `package.json`, `node_modules/*/package.json` and `gh api` this session; no registry install was performed.

## Package Legitimacy Audit

No external package is installed in this phase, so the legitimacy gate has nothing to check.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none added) | n/a | n/a | n/a | n/a | n/a | n/a |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none
The two extra GitHub Actions (`upload-artifact`, `download-artifact`) are first-party `actions/*` repos pinned by commit SHA that I resolved with `gh api` this session; they are optional (single-job design needs neither).

## Architecture Patterns

### System Architecture Diagram

```
 developer push to main (non-ignored path)
        |
        v
 GitHub Actions: build job (permissions: contents read)
   npm ci -> npm test (gate) -> npm run build (base "/")
   -> write dist/release.txt (40-char sha) -> tar.gz + .sha256
        |  artifact
        v
 release job (permissions: contents write)
   gh release create tag --draft  -> upload 3 fixed-name assets -> publish
   (pilgrims-site.tar.gz, pilgrims-site.tar.gz.sha256, release.txt)
        |
        |   github.com/.../releases/latest/download/<asset>
        v
 broadside: pilgrims-pull.timer (every 2 min) -> pilgrims-pull.service (oneshot, User=james)
   1 GET release.txt  -> same as current or in failed/?  -> exit 0
   2 GET tarball+sha256 -> sha256sum -c -> tar -t path check -> extract to releases/<sha>.partial
   3 embedded release.txt == expected? -> mv to releases/<sha>
   4 mv -T current.new current   (atomic symlink flip, relative target)
   5 smoke: curl --resolve host:443:127.0.0.1 https://pilgrims.519green.net/{index,sw.js,manifest,icons}
        fail -> flip back to previous, write failed/<sha>, exit 1
        ok   -> prune to newest 3 (never current or previous)
        |
        v
 519green-web (nginx, shared, ports 80/443)
   server_name pilgrims.519green.net
   root /usr/share/nginx/html/pilgrims/current   (= /opt/519green-site/html/pilgrims/current on host)
        |
        v
 browser: https://pilgrims.519green.net/  (SW scope "/", manifest id "/")

 CI tail (release workflow): poll https://pilgrims.519green.net/release.txt until == sha (<=10 min)
   -> curl file list + header asserts; red run if never matches (covers rollback)

 Old address (separate, manual):
 workflow_dispatch "moved" -> vite build -c vite.moved.config.js -> Pages
   /pilgrims-predestined-path/{index.html,404.html,sw.js(kill stub)} 
   installed copy: browser update check finds stub sw.js -> unregister + clear caches + navigate
   -> moved page script -> location.replace("https://pilgrims.519green.net/" + search + hash)
```

### Recommended Project Structure
```
deploy/
├── nginx/pilgrims.vhost.conf     # the full BEGIN/END block, source of truth, copied to broadside at gate 1
├── systemd/pilgrims-pull.service
├── systemd/pilgrims-pull.timer
├── bin/pilgrims-pull.sh          # pull, verify, flip, smoke, rollback, prune (env-parametrised for tests)
├── bin/pilgrims-rollback.sh      # one-line manual rollback (marks current failed, flips to previous)
└── README.md                     # gate-1 runbook with exact commands and the verification hashes
moved/
├── index.html                    # "We moved" page + redirect script entry
├── 404.html                      # same redirect for any other old path
└── redirect.js                   # pure target builder + the one location.replace call (unit tested)
vite.moved.config.js              # base '/pilgrims-predestined-path/', selfDestroying: true, input = moved pages
src/deploy.test.js                # pins: CSP string equal in vhost and e2e harness; vhost has every agreed header; script/unit sanity
.github/workflows/deploy.yml      # build + release + live check (no Pages job)
.github/workflows/moved.yml       # workflow_dispatch only: build moved, deploy to Pages
```
`docs/PWA.md` (deploy policy, URLs, kill switch second use, rule 1 on the new origin), `.planning/REQUIREMENTS.md`, `.planning/PROJECT.md` and `.claude/CLAUDE.md` (hosting line and base path) also change.

### Pattern 1: Base-path change inventory (HOST-01)
`[VERIFIED: ripgrep over the repo excluding .planning, node_modules, dist]`. `src/` has no `BASE_URL`, `import.meta.env`, `location.pathname` or hard-coded path in runtime code; `index.html` uses `%BASE_URL%`. Required edits:

| File:line | Today | Change |
|-----------|-------|--------|
| `vite.config.js:23` | `base: '/pilgrims-predestined-path/',` | `base: '/'` |
| `vite.config.js:33` | `id: '/pilgrims-predestined-path/',` | derive from base: `id: '/'` (fresh origin, so rule 1 starts clean). scope and start_url are derived by the plugin from `base` (built manifest showed `"start_url":"/"`, `"scope":"/"` with base `/`). |
| `src/build-output.test.js:14,44,45` | `BASE`, `ORIGIN = 'https://avocadopanic.github.io'`, `MANIFEST_URL` | `BASE='/'`, `ORIGIN='https://pilgrims.519green.net'` |
| `src/build-output.test.js:70` | regex `url(` not followed by `/pilgrims-predestined-path/` | becomes meaningless (every `/x` is base-prefixed). Replace with: every root-absolute `url(/...)` in CSS names a file in the build. |
| `src/build-output.test.js:82,83` | `^\/pilgrims-predestined-path\/assets\/index-...` | `^\/assets\/index-[A-Za-z0-9_-]+\.(js|css)$` |
| `src/build-output.test.js:60-63` | every `src|href` starts with `BASE` | with `BASE='/'` also true for `//evil.example` and `/x`; require `startsWith('/') && !startsWith('//')` and no scheme |
| `src/build-output.test.js:160` | scope regex `\/pilgrims-predestined-path\/` | `scope:["'\x60]\/["'\x60]`. I confirmed the built bundle contains ``new e(`/sw.js`,{scope:`/`,type:`classic`})`` with base `/` |
| `src/build-output.test.js:47,53,77,134,137,256-258` | `underBase`, `.slice(BASE.length)`, `m.id`/`m.scope` equal `BASE` | work unchanged with `'/'` but `underBase` is now vacuous: add explicit `expect(m.scope).toBe('/')`, `start_url` `'/'`, `id` `'/'` |
| `src/App.flow.test.jsx:20-21` | `ORIGIN`, `PATH` used to stub `location` | cosmetic; set to new origin and `/` |
| `src/game/seedCode.test.js:119-134` | sample base URL strings | cosmetic; update to new origin and `/` |
| `src/content/signoff.test.js:174` and `scripts/signoff.mjs:53` | `http://localhost:5173/pilgrims-predestined-path/` | `http://localhost:5173/` in both (test pins the script's output) |
| `scripts/fetch-sources.mjs:25`, `scripts/fetch-verses.mjs:28` | User-Agent string with the GitHub repo name | no change (it names the repo, not the host) |
| `e2e/lib/harness.mjs:12` | `export const BASE = '/pilgrims-predestined-path/';` | `'/'`; the server logic `path.startsWith(BASE)` / `slice(BASE.length)` works with `/`. Add a `base` option to `serveSwitchable` for the moved rehearsal. |
| `e2e/checks/live-update.mjs:62` | `LIVE = 'https://avocadopanic.github.io/pilgrims-predestined-path/'` | `'https://pilgrims.519green.net/'` (see Pattern 6) |
| `.github/workflows/deploy.yml:48` | `grep -q '/pilgrims-predestined-path/assets/index-'` | rewritten workflow (Pattern 3) |
| `docs/PWA.md:7,8,189` and rule 2 prose | old paths and origin | rewrite (Pattern 8) |
| `.claude/CLAUDE.md:55` | "base path ... `/pilgrims-predestined-path/`" | update the hosting and `vite.config.js` lines |

Windows trap: passing `--base /` on the command line from git-bash is rewritten to `/Program Files/Git/` by MSYS path conversion (I reproduced it: `index.html` got `href="/Program%20Files/Git/favicon.svg"`). Set base in `vite.config.js`, or prefix local commands with `MSYS_NO_PATHCONV=1`.

### Pattern 2: nginx vhost (HOST-03), proposed block
Headers are set once at server level using a `map` so no `location` ever needs its own `add_header` (a location that defines any `add_header` drops all inherited ones `[CITED: nginx.org ngx_http_headers_module add_header inheritance; also visible in the questboard block, which repeats every header inside its sw.js location]`). The file is included inside `http {}`, so a top-level `map` is legal. The variable name is prefixed to avoid colliding with other vhost authors.

```nginx
# BEGIN pilgrims-vhost (static, files in /opt/519green-site/html/pilgrims/current, repo AvocadoPanic/pilgrims-predestined-path)
map $uri $ppp_cache_control {
    default                                                          "no-cache";
    ~^/assets/                                                       "public, max-age=31536000, immutable";
    ~^/(favicon\.svg|pwa-192x192\.png|pwa-512x512\.png|maskable-icon-512x512\.png|apple-touch-icon-180x180\.png)$  "public, max-age=86400";
}

server {
    listen 80;
    listen [::]:80;
    server_name pilgrims.519green.net;

    location ^~ /.well-known/acme-challenge/ {
        root /var/acme;
        default_type "text/plain";
    }
    location / {
        return 301 https://pilgrims.519green.net$request_uri;
    }
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name pilgrims.519green.net;

    ssl_certificate     /etc/letsencrypt/live/pilgrims.519green.net/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pilgrims.519green.net/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;

    root /usr/share/nginx/html/pilgrims/current;
    index index.html;
    server_tokens off;

    gzip on;
    gzip_vary on;
    gzip_min_length 256;
    gzip_types text/css text/plain text/javascript application/javascript application/json application/manifest+json image/svg+xml;

    add_header Cache-Control $ppp_cache_control always;
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;

    location ^~ /.well-known/acme-challenge/ {
        root /var/acme;
        default_type "text/plain";
    }
    location = /manifest.webmanifest {
        default_type application/manifest+json;
    }
    location / {
        try_files $uri $uri/ =404;
    }
}
# END pilgrims-vhost
```
Notes the planner must carry:
- **CSP source list is derived from what the build does.** The built bundle (base `/`) has no `new Worker`, no `eval`/`new Function`, no `createObjectURL`, no `new Blob`, no `data:image`/`data:font`, no inline `<script>` in `index.html`, and no `fetch(`/XHR/WebSocket in non-test `src` `[VERIFIED: grep over the scratch build and over src]`. The worker is `sw.js` plus `workbox-<hash>.js` loaded with `importScripts` (same origin). Fonts are separate `.woff2` files. So `data:` and `blob:` in `img-src` are slack that D-17 allows; they may be dropped later if e2e proves unused. `frame-ancestors` only works as a header, which is how it is sent.
- `Permissions-Policy` omits `screen-wake-lock`, whose default allowlist is `self` `[CITED: developer.mozilla.org Permissions-Policy/screen-wake-lock]`, so the game's wake lock (used in `index-*.js`) is untouched. Use only well-known directive names: an unrecognised name produces a console message that the e2e `errors` collector would count (`console.type() === 'error'` is collected in `openPage`) `[ASSUMED: Chrome logs unknown features; the e2e run on the live origin settles it]`.
- gzip is off globally (`#gzip  on;`) so it must be on here; `text/html` is always compressed once `gzip on`. `.woff2` is already compressed and is not listed. No brotli (D-16).
- HSTS has no `includeSubDomains` or `preload` (D-18). The existing 519green.net block uses `max-age=31536000` without them as well.
- No SPA history fallback: the app has no client routes (state is query and hash only), so unknown paths correctly 404.
- The first `nginx -t` after adding the block requires the certificate to exist. Follow D-04 literally: first reload with only the two-line HTTP block, issue the cert, then add the ssl block. Certbot would also succeed with no nginx change at all because of the catch-all ACME location, so skipping the HTTP-first step cannot break issuance.

### Pattern 3: Release pipeline (HOST-02)

**Workflow shape** (`deploy.yml` rewritten; no Pages job, so Pages keeps serving the last Phase 7 build until the moved workflow runs, satisfying D-21). The workflow file change and the base-path change MUST land in the same push, otherwise the previous workflow definition would deploy a base-`/` build to Pages and break the old address.

```yaml
name: Build and release
on:
  push:
    branches: [main]
    paths-ignore: ['.planning/**', 'docs/**', '**/*.md', '.claude/**']
  workflow_dispatch:
permissions:
  contents: read
concurrency:
  group: release
  cancel-in-progress: false
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm test
      - run: npm run build
      - name: Package
        run: |
          printf '%s\n' "$GITHUB_SHA" > dist/release.txt
          tar --sort=name --owner=0 --group=0 --numeric-owner -czf pilgrims-site.tar.gz -C dist .
          sha256sum pilgrims-site.tar.gz > pilgrims-site.tar.gz.sha256
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: release
          path: |
            pilgrims-site.tar.gz
            pilgrims-site.tar.gz.sha256
            dist/release.txt
  release:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
        with: { name: release }
      - env:
          GH_TOKEN: ${{ github.token }}
        run: |
          TAG="b${GITHUB_RUN_NUMBER}.${GITHUB_RUN_ATTEMPT}-${GITHUB_SHA::7}"
          gh release create "$TAG" --repo "$GITHUB_REPOSITORY" --target "$GITHUB_SHA" --title "$TAG" --notes "Build of $GITHUB_SHA" --draft pilgrims-site.tar.gz pilgrims-site.tar.gz.sha256 dist/release.txt
          gh release edit "$TAG" --repo "$GITHUB_REPOSITORY" --draft=false --latest
  live:
    needs: release
    runs-on: ubuntu-latest
    steps: [ poll release.txt == github.sha for up to 10 min; then the file loop and header asserts ]
```
Facts behind it:
- `gh release create` with asset arguments "creates a draft release, uploads each asset, and then publishes the release" in separate non-atomic API calls `[CITED: cli.github.com/manual/gh_release_create]`. Explicit `--draft` then `gh release edit --draft=false` makes the "latest" flip happen only after all three assets exist. [ASSUMED: `gh release edit --latest` flag exists on the runner's gh version; it is documented for `create`. If absent, drop it; publishing sets latest automatically.]
- "Latest" is "the most recent non-prerelease, non-draft release, sorted by the `created_at` attribute", and `created_at` "is the date of the commit used for the release" `[CITED: docs.github.com/en/rest/releases/releases]`. Consequence: a re-run of an OLDER commit does not become latest. Acceptable; the e2e `--redeploy` path must only rerun the newest commit.
- Fixed asset names let the server use `https://github.com/AvocadoPanic/pilgrims-predestined-path/releases/latest/download/<name>` with `curl -fsSL` (no API call, no token). `release.txt` is the cheap "anything new?" probe (40 hex chars); it is also written into the served tree (`/release.txt`), where the CI tail and the e2e run can read the live version without parsing `index.html`. It is `no-cache` through the `map` default and is not in the precache (glob `**/*.{js,css,html,woff2}`), so it never reaches the SW.
- Tokens: the build job is read-only; only the release job has `contents: write`. No secret is stored anywhere (repo public, `GITHUB_TOKEN` is ephemeral).
- Tag per run attempt (`b<run>.<attempt>-<sha7>`) so a re-run cannot collide. Old releases pile up (one per push); an optional last step can delete all but the newest 10 with `gh release delete --cleanup-tag`. Not required.
- The live job must fail the run when the server rolled back or never switched: it compares `https://pilgrims.519green.net/release.txt` with `$GITHUB_SHA` and times out (D-09 "marks the run failed"). The expected typical latency is CI about 1 to 2 minutes (recent runs took 55 to 60 s end to end `[VERIFIED: gh run list createdAt/updatedAt]`) plus up to 2 minutes of timer plus a few seconds, so a 10-minute CI poll and a 15-minute `live-update` wait are comfortable.

**Server pull script** (`deploy/bin/pilgrims-pull.sh`, bash, `set -euo pipefail`; all paths and the base URL overridable by env so the same script is tested against a local file server). Required behaviours, in order:
1. Probe `release.txt`; reject anything that does not match `^[0-9a-f]{40}$`; exit 0 quietly on 404 (no release yet) or when it equals the current release or any entry in `failed/`.
2. Download tarball and `.sha256` to `mktemp -d` on the same filesystem; `sha256sum -c`; `tar -tzf` listing must contain no absolute path, no `..` component, no entry type other than file and directory (reject symlinks and devices); extract with `--no-same-owner --no-same-permissions` into `releases/<sha>.partial`.
3. Require `index.html`, `sw.js`, `manifest.webmanifest`, `release.txt` (equal to the probed sha) in the tree; `mv` to `releases/<sha>`.
4. Flip: `ln -s "releases/<sha>" current.new && mv -T current.new current` (relative target so the symlink resolves inside the container as `/usr/share/nginx/html/pilgrims/releases/<sha>`; an absolute host path would dangle in the container).
5. Smoke through the real front door: `curl --resolve pilgrims.519green.net:443:127.0.0.1 https://pilgrims.519green.net/<file>` for `/`, `/sw.js`, `/manifest.webmanifest`, the three manifest icons, `/apple-touch-icon-180x180.png`, `/favicon.svg`, plus `index.html` contains `assets/index-` and `/release.txt` equals the sha. Retry a few times with short sleeps. No `-k`: the cert must validate.
6. On smoke failure: flip back to the previous target, write `failed/<sha>` (this is what stops the 2-minute loop re-deploying the same bad release), log, exit non-zero (the unit shows failed). If there was no previous release, leave the new one in place, still write `failed/<sha>`, exit non-zero.
7. On success prune `releases/` to the newest 3 by mtime, never removing the `current` target or the previous target; clear `.partial` leftovers.
8. `pilgrims-rollback.sh`: point `current` at the previous release and write `failed/<current sha>`.

**Units** (copy the `questboard-autodeploy` shape):
```ini
# /etc/systemd/system/pilgrims-pull.service
[Unit]
Description=Pull and switch the newest Pilgrim's Path release
After=network-online.target docker.service
Wants=network-online.target
[Service]
Type=oneshot
User=james
Group=james
ExecStart=/opt/519green-site/bin/pilgrims-pull.sh
TimeoutStartSec=5min
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/opt/519green-site/html/pilgrims

# /etc/systemd/system/pilgrims-pull.timer
[Unit]
Description=Poll for a new Pilgrim's Path release every 2 minutes
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
RandomizedDelaySec=15
Persistent=true
[Install]
WantedBy=timers.target
```
`james` already owns `/opt/519green-site/html`, so no new account or sudo is needed at runtime; sudo is only needed once, to install the two unit files and `daemon-reload` (passwordless sudo verified). `systemd` oneshot units are not started again while running, so the script needs no `flock`.

### Pattern 4: The moved build (HOST-04, D-11 to D-14)
Mechanism recommended for the open discretion item: a **second Vite config and a manual workflow**, not a flag in the real config.

- `vite.moved.config.js`: `base: '/pilgrims-predestined-path/'`; `VitePWA({ selfDestroying: true, filename 'sw.js' (default), manifest same name/colors, id '/pilgrims-predestined-path/' })`; `build.rollupOptions.input` = `moved/index.html` and `moved/404.html`; `outDir dist-moved`. The plugin's stub is `[VERIFIED: node_modules/vite-plugin-pwa/dist/index.js:173-196]`: `install` calls `self.skipWaiting()`; `activate` calls `self.registration.unregister()`, then for each `WindowClient` calls `client.navigate(client.url)`, then deletes every cache key. It has no `fetch` handler, so the reload goes to the network and gets the moved page. `KILL_SWITCH` in `vite.config.js` and `EXPECT_KILL_SWITCH` stay false (the real-build guard is untouched).
- Output must keep the same `sw.js` URL and scope as the installed copies (`/pilgrims-predestined-path/sw.js`), per docs/PWA.md rule 1. The installed copy finds the stub because browsers re-fetch the worker script on navigation and the game's own `updates.js` also asks `registration.update()` (visibility check at most every 30 minutes, `[VERIFIED: docs/PWA.md line 166]`).
- `moved/redirect.js` exports a pure `target(search, hash)` returning `'https://pilgrims.519green.net/' + search + hash` and a single `location.replace` call. The scheme and host are constants, so the page cannot be turned into an open redirect, and the visible fallback link is built with `a.href = target` and `textContent`, never `innerHTML` (the query string is attacker-controlled input). `404.html` runs the same script so `https://avocadopanic.github.io/pilgrims-predestined-path/anything` also lands on the new site. A `<noscript>` link and a `<meta http-equiv="refresh">` to the bare new origin cover no-JS (seed lost, acceptable and stated).
- Page copy (project copy rules, no em dashes, ASCII quotes): a heading "We moved", the new link, and one sentence that saved settings (names, sound, graphics, translation, Large text) did not come along and that an installed copy should be reinstalled from the new address (D-12, D-14).
- **Side effect to accept (already in docs/PWA.md):** the stub deletes ALL Cache Storage on `avocadopanic.github.io`, not only this game's, and reloads open windows including a game in progress.
- **Deploy:** `.github/workflows/moved.yml` with `on: workflow_dispatch` only, `permissions: contents read, pages write, id-token write`, the existing three Pages action pins, `concurrency: group pages`. It builds from the current `main` with `npm run build:moved` and deploys. The user's go-ahead (D-20 gate 3) is given for the dispatch (`gh workflow run moved.yml`) rather than for a push; the workflow file itself lands earlier and is inert. Pages `build_type` is already `workflow` `[VERIFIED: gh api .../pages]`, so no settings change is needed.
- Until the dispatch, Pages keeps serving the Phase 7 build unchanged (the new `deploy.yml` has no Pages step), exactly as D-21 requires.

### Pattern 5: e2e on the new origin (HOST-05, D-22)
What assumes the old host or base: only `harness.mjs:12` (`BASE`) and `live-update.mjs:62`, `:69`, `:70`, `:71` (`LIVE`, `RELEASED`, `DEPLOY_WORKFLOW`, `SMOKE_STEP`). Everything else is origin-agnostic (`offline.mjs` reads `ctx.baseUrl`; `two-deploy.mjs` builds its own two sites and serves them from 127.0.0.1; `shell.mjs` and `boardOnSite` compare against `location.origin`). Changes:
1. `harness.mjs`: `BASE = '/'`; `serveSwitchable(dir, { base = BASE } = {})`.
2. `run.mjs`: add `--url <https://...>`: skip the build and server, set `ctx.baseUrl` to the URL (ensure trailing slash). This is how the existing `offline`, `setup`, `shell`, `smoke`, `large-text`, `translation` groups run on the live origin. `offline.mjs` already fetches `sw.js` and every precache URL from `ctx.baseUrl` and compares byte lengths against what the server returns, so it needs no change.
3. CSP detection (HOST-03): in `openPage`, `addInitScript` a `securitypolicyviolation` listener that pushes `blockedURI|violatedDirective` into `window.__csp`, and have `collectErrors`/each group fail if it is non-empty. Chromium's console message ("Refused to ...") is already counted in `errors`, but the DOM event is more precise and also catches `report-only`. Also make the local `serveSwitchable` send the same `Content-Security-Policy` string so violations are caught before release; the string lives in one exported constant that `src/deploy.test.js` asserts is byte-equal to the one inside `deploy/nginx/pilgrims.vhost.conf`.
4. New group `headers` (against `--url`): GET `/`, `/sw.js`, `/assets/index-*.js`, `/favicon.svg`, `/manifest.webmanifest`; assert every D-15 to D-18 header value, `content-encoding: gzip` for the JS with `Accept-Encoding: gzip`, `content-type: application/manifest+json`, HTTP to HTTPS 301, and that `http://pilgrims.519green.net/` returns a 301 with `location: https://pilgrims.519green.net/`.
5. New group `moved` (HOST-04, local): build A with the old base (a stand-in for an installed copy; needs `PPP_BASE` env support in `vite.config.js`, default `'/'`, with `id` derived from base) and M (`vite.moved.config.js`), serve both under `/pilgrims-predestined-path/` with `serveSwitchable(..., { base })`, install A's worker, switch to M, call `registration.update()`, and assert registrations 0, caches empty, and navigation to `https://pilgrims.519green.net/?seed=...` (intercept with `page.route` so no real network is needed). Also a fresh visitor with `?seed=226K78&a=1#top` and a visit to a missing path (404.html).
6. `live-update.mjs` (the two-deploy check on the new address): see Pattern 6.

### Pattern 6: How the update check picks build A and B, and the WR-01 fix
`[VERIFIED: e2e/checks/live-update.mjs read in full]`.
- **A** is whatever the live origin serves when the run starts: `readLiveSha()` reads the setup footer SHA (`v <sha7> · <date>`), and the run requires A's SHA to be an ancestor of `origin/main` and local `main` to be ahead of `origin/main` (line 206-209). **B** is local `main`: step c runs `git push origin main` once, step d polls `index.html?cb=` every 15 s up to 9 minutes until the main script name differs from A's.
- The main script name changes whenever the build id changes, because `__BUILD_ID__` (`v <sha7> · <date>`) is compiled into the bundle (`vite.config.js:9-20`), so any non-ignored commit works as B, including a one-line change in `e2e/checks/*.mjs`. Doc-only commits are `paths-ignore`d and do not deploy.
- **WR-01 (lines 235-238):** `check('page 2: build A is the 6.1 build ... no data-translation', ... translationOnA === null)` fails when A is any Phase 7+ build (it will be, on the new origin). Fix as the review proposes: record `translationOnA` for the report and drop the `=== null` assertion; keep `graphicsOnA !== null` only if wanted (Phase 6.1+ roots carry `data-graphics`, true for every future A). The B-side assertions (`report.page2.translation !== null`, lines 307-310 and 327-330) stay, they are true for any B. Update the header comments at lines 29-32 and 235 ("A is the 6.1 build"). Step g's `mirror({ quiz: true })` stays valid: A's Start handoff writes `quiz` on every Start (docs/PWA.md "Seed links"), so B begins in Quiz mode.
- Other edits needed in the same file: `LIVE` to the new origin; `DEPLOY_WORKFLOW` and `SMOKE_STEP` to the new workflow and step names (the step list is read with `gh run view --json jobs`); drop the hard-coded `RELEASED` SHA and require `v.headSha === origin` instead; `LIVE_WAIT_MS` from 9 to 15 minutes; the comment block about "Pages". The `gh run rerun` path now reruns the whole workflow; it only yields a "latest" release when the rerun commit is the newest.
- A is created by the first release (gate 2). B is a second push: the plan's gate-2 approval should state that it covers one A release and the one B push that `live-update --push` performs.

### Pattern 7: Cutover order (maps to D-20 and D-21)
1. **Repo-only wave (no external effect):** base path and tests; harness, `--url`, CSP listener, WR-01; `deploy/` files, script tests, `src/deploy.test.js`; moved config, pages, `moved` e2e; workflow rewrite and `moved.yml`; docs and requirements. All verified locally (`npm test`, e2e groups, WSL script test).
2. **Gate 1 (user go-ahead): first change on broadside.** Back up `nginx.conf`; append the HTTP-only block (in place); in-container hash equals host hash; `nginx -t` then reload; `certbot certonly --webroot -w /opt/519green-site/acme -d pilgrims.519green.net --deploy-hook "docker exec 519green-web nginx -s reload"`; create `html/pilgrims/{releases,failed}`; install script, units; replace the HTTP block with the full block; `nginx -t`, reload; verify every other vhost still answers (`curl --resolve` per host, expect the 301/200 each had) before and after.
3. **Gate 2 (user go-ahead): first release.** Push (workflow + base change in one push; this is also the first release, build A). Watch the CI `live` job and the unit log; run the `--url` groups; then one B push through `live-update --push`.
4. **Gate 3 (user go-ahead): dispatch `moved.yml`.** Verify with the `moved` group against local builds beforehand, and against the live Pages URL after (fresh visit with a seed, 404 path, and stub `sw.js` containing `unregister`).
5. Close-out: docs, REQUIREMENTS rows complete, WORKLOG.

### Anti-Patterns to Avoid
- **Editing the single-file mount by rename.** `install`, `mv`, `sed -i` and many editors create a new inode; the container keeps the old file and `nginx -s reload` silently reloads stale config. Edit in place (`cat new > file` or `cp -T`) and compare hashes.
- **A symlink with an absolute host target.** `/opt/519green-site/html/pilgrims/releases/<sha>` does not exist inside the container; use a relative target.
- **`add_header` inside a location** that does not repeat the full set.
- **Letting the timer re-deploy a rolled-back release** (no `failed/` memory).
- **Testing a symlink flip in git-bash.** It copies instead of linking; use WSL or CI.
- **Adding `skipWaiting` or `clientsClaim` to the real worker** (standing rule 4). Only the moved stub skips waiting.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Worker unregister and cache wipe for old installs | a custom unregister script | `VitePWA({ selfDestroying: true })` | project's documented kill switch; rehearsed on 2026-10-02 (docs/PWA.md "Rehearsal record") |
| TLS issuance and renewal | custom ACME code | `certbot --webroot` + `--deploy-hook` | same as 5 other certs on the box |
| Integrity of the download | custom hashing | `sha256sum -c` on the published `.sha256` | coreutils; fails loudly |
| Atomic switch | copy-then-overwrite | symlink flip with `mv -T` | readers see old or new tree, never a mix |
| Release publishing | third-party release actions | `gh release create` with `GITHUB_TOKEN` | no new action to pin or trust |
| Retry/poll loops in CI | custom action | the existing `for i in 1 2 3 4 5 6` curl pattern from `deploy.yml` | already proven in this repo |
| Header sets | per-location `add_header` | one `map` plus server-level `add_header` | avoids inheritance loss |

**Key insight:** every moving part here already exists on the box or in the repo; the work is wiring plus guards that stop a silent regression (stale mount, rollback loop, weakened tests, Pages receiving the wrong base).

## Runtime State Inventory

This is a migration phase (origin and base path move), so each category is answered.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | Player localStorage keys `ppp:sound`, `ppp:graphics`, `ppp:names`, `ppp:translation`, `ppp:large`, `ppp:offline-note` and sessionStorage `ppp:start-after-update` live on the OLD origin only `[VERIFIED: docs/PWA.md]`. Cache Storage (workbox precache, `ppp:` caches) likewise. | None in code (D-14: not carried). The moved page states it. The new origin starts empty, so the one-time offline note shows again (intended). |
| Live service config | `/opt/519green-site/nginx.conf` (shared by 7 sites); certbot renewal config directory; GitHub Pages config (`build_type: workflow`, serves `/pilgrims-predestined-path/`); HE DNS A record (done, D-02). None of the first three has a pilgrims entry yet. | Append vhost block; issue cert (creates `/etc/letsencrypt/renewal/pilgrims.519green.net.conf`); keep Pages workflow-based, redeployed once by `moved.yml`. No DNS change. |
| OS-registered state | systemd: no pilgrims units exist; `certbot.timer` already renews. | Install `pilgrims-pull.service` and `.timer`, `daemon-reload`, `enable --now` the timer (gate 1). |
| Secrets and env vars | None. Repo is public, `GITHUB_TOKEN` is ephemeral, no SSH deploy key, no API key. `he-ddns.key` exists on the box but is not used (webroot method). | None. Do not record any secret. |
| Build artifacts | Repo `dist/` (stale), `e2e/node_modules` (unchanged). Installed PWAs on avocadopanic.github.io keep an `sw.js` and precache at `/pilgrims-predestined-path/`. A pre-existing `bash.exe.stackdump` at the repo root is untracked noise. | Installed copies are handled by the moved stub. No local package reinstall needed. |

**Canonical question answered:** after every repo file is updated, the old origin still holds (a) the Phase 7 build on Pages until gate 3, (b) installed service workers and precaches, and (c) each player's saved settings. None needs a data migration; (b) needs the stub worker; (c) is explicitly dropped.

## Common Pitfalls

### Pitfall 1: Pages deploys a base-`/` build
**What goes wrong:** pushing the base change while `deploy.yml` still has the Pages job publishes assets at `/assets/...` to a site served under `/pilgrims-predestined-path/`; the live old game 404s.
**Why:** the workflow that runs is the one in the pushed commit; a split across two pushes opens the window.
**How to avoid:** one commit changes both; the new workflow has no Pages step; add a test that `deploy.yml` contains no `deploy-pages`.
**Warning signs:** a Pages run appearing in `gh run list` after the push.

### Pitfall 2: Rollback is undone by the next timer tick
**What goes wrong:** smoke fails, symlink flips back, two minutes later the script sees a "newer" latest release and installs it again, forever.
**How to avoid:** `failed/<sha>` marker checked in step 1 of the script; a newer release (different sha) clears the block naturally; the manual rollback writes the marker too.
**Warning signs:** unit failing every 2 minutes in `journalctl`.

### Pitfall 3: Stale single-file mount
**What goes wrong:** config edited by a tool that renames; `nginx -t` passes (it tests the container's old view), reload applies nothing, vhost "doesn't work".
**How to avoid:** after the edit, `sha256sum` of the host file equals `docker exec 519green-web sha256sum /etc/nginx/conf.d/default.conf` (they match today, `8eea3251...`); stop if not.

### Pitfall 4: Guards that weaken at base `/`
**What goes wrong:** `startsWith(BASE)` is true for `//cdn.evil/x`; `underBase()` is true for everything; the root-absolute-URL regex can no longer fail.
**How to avoid:** rewrite as listed in Pattern 1, and keep `ALLOWED_URL_TEXT`/`FORBIDDEN_HOSTS` checks (they are origin-independent and still the real "no third party" gate).

### Pitfall 5: Hashed-asset 404 during the flip
**What goes wrong:** a first-time visitor loads old `index.html`, the flip happens, the lazy `Board3D-<hash>.js` request lands in the new tree and 404s. The app then stays on the Classic board with no message (docs/PWA.md "lazy board chunk").
**Why acceptable:** returning players have the whole build in the precache (rule 6); the window is about one second and the fallback is graceful.
**Optional mitigation:** `location /assets/ { try_files $uri $ppp_prev_assets...; }` fallback into the previous release. Not recommended for this phase.

### Pitfall 6: Release ordering uses commit date
A re-run of an older commit does not become "latest"; `live-update --redeploy` must only be used on the newest commit. A force-pushed older-dated commit would also not deploy.

### Pitfall 7: Service-worker scope on a shared-future origin
Phase 9 will put an API or WebSocket on the same origin. The generated worker precaches `index.html` and uses navigation fallback, which would intercept those navigations. Out of scope now; one line for Phase 9: add `navigateFallbackDenylist` then. Also `connect-src 'self'` covers same-origin `wss:` only on browsers implementing CSP3; Phase 9 should recheck.

### Pitfall 8: The moved stub reloads games in progress
Accepted (docs/PWA.md "Side effects", D-12). The e2e `moved` group asserts the reload happens exactly once and ends at the new origin, not in a loop.

### Pitfall 9: git-bash path mangling and CRLF
`--base /` becomes `/Program Files/Git/`; run any remote command as one quoted string; build deploy files with LF (`.gitattributes` already forces it). Do not use `sed -i` on this machine (global rule).

### Pitfall 10: Unknown Permissions-Policy names
An unrecognised directive logs a console error that the e2e collector counts as a failure. Use only camera, microphone, geolocation, payment, usb (or fewer) and let the live e2e run settle it.

## Code Examples

### CI live tail (curl, same retry pattern as today's `deploy.yml`)
```bash
# Source: adapted from .github/workflows/deploy.yml lines 43-71 (existing retry loops)
BASE_URL=https://pilgrims.519green.net/
for i in $(seq 1 60); do
  if [ "$(curl -fsS "${BASE_URL}release.txt?cb=${GITHUB_RUN_ID}")" = "$GITHUB_SHA" ]; then ok=1; break; fi
  sleep 10
done
[ "${ok:-0}" = 1 ] || { echo "server never switched to $GITHUB_SHA (rolled back or timer stalled)"; exit 1; }
for f in manifest.webmanifest sw.js pwa-192x192.png pwa-512x512.png maskable-icon-512x512.png apple-touch-icon-180x180.png favicon.svg; do
  curl -fsS -o /dev/null "${BASE_URL}${f}?cb=${GITHUB_RUN_ID}" || { echo "live file missing: ${f}"; exit 1; }
done
curl -fsSI "${BASE_URL}sw.js" | grep -qi '^cache-control: no-cache' || exit 1
curl -fsSI "${BASE_URL}" | grep -qi '^content-security-policy: default-src' || exit 1
```

### Moved redirect target (unit-testable)
```js
// moved/redirect.js. The scheme and host are constants: the query and hash are copied, never interpreted.
export const NEW_ORIGIN = 'https://pilgrims.519green.net/';
export const target = (search, hash) => NEW_ORIGIN + (search || '') + (hash || '');
if (typeof location !== 'undefined' && typeof document !== 'undefined') {
  const t = target(location.search, location.hash);
  const a = document.getElementById('moved-link');
  if (a) { a.href = t; }
  location.replace(t);
}
```

### WR-01 fix in `live-update.mjs`
```js
// A may be any earlier build; record what it shows and assert only what is always true of B.
report.page2.graphicsOnA = await rootAttr(page2, 'data-graphics');
report.page2.translationOnA = await rootAttr(page2, 'data-translation');
// (no check on translationOnA; B is checked for data-translation after the reload, lines 307-310)
```

### In-place nginx edit with the mount check (gate 1 runbook fragment)
```bash
# on broadside, as james; writes only after the user's go-ahead
cp /opt/519green-site/nginx.conf /opt/519green-site/nginx.conf.bak-$(date +%Y%m%d-%H%M%S)-pilgrims
cat /tmp/new-nginx.conf > /opt/519green-site/nginx.conf          # same inode: not mv, not install
[ "$(sha256sum < /opt/519green-site/nginx.conf)" = "$(docker exec 519green-web sha256sum < /etc/nginx/conf.d/default.conf)" ] || echo STALE MOUNT
docker exec 519green-web nginx -t && docker exec 519green-web nginx -s reload
```
(`sha256sum < file` prints the same format on both sides; the planner may simplify to comparing the two printed hashes.)

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Push to Pages with `deploy-pages` | pull from a public GitHub release by a server timer | no inbound SSH or stored secret needed |
| `release-please`/third-party release actions | `gh release create` | no extra action |
| `listen 443 ssl http2` | `http2 on;` (nginx >= 1.25.1) | already used in every existing block on this box |
| `X-Frame-Options` | CSP `frame-ancestors` | one header is enough on current browsers |

**Deprecated or avoided:** `interest-cohort` in Permissions-Policy; a server-side redirect on Pages (not possible, hence the moved build).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `gh` is preinstalled on `ubuntu-latest` and supports `gh release edit --draft=false --latest` | Pattern 3 | release job fails; fix is to drop `--latest` or use `--draft=false` alone |
| A2 | api.github.com is rate limited to 60 requests/hour per IP unauthenticated | Alternatives | only affects the rejected API design |
| A3 | Chrome logs unknown Permissions-Policy features as console errors | Pattern 2, Pitfall 10 | harmless; the live e2e run shows it either way |
| A4 | A 2-minute poll is acceptable to the user ("for now", D-08) | Pattern 3 | user may prefer 5 minutes (questboard uses 5) |
| A5 | GitHub keeps serving `releases/latest/download/<asset>` redirects without auth for public repos at this volume | Pattern 3 | falls back to the REST API |
| A6 | Pages `404.html` is served for unknown paths under a project site | Pattern 4 | the 404 redirect would not fire; fresh visitors still get index |
| A7 | Chrome and Safari re-fetch the worker script on navigation so an installed copy meets the stub within a visit (plus the app's 30-minute `registration.update()`) | Pattern 4 | long-idle installed copies stay old until opened; stub is kept up forever (D-13) |
| A8 | The first-release flow has no previous release, so a failed first smoke cannot flip back | Pattern 3 step 6 | handled by "leave it, mark failed, fail the run" |

## Open Questions (RESOLVED)

1. **D-01 path variant (needs the user at gate 1).**
   - Known: `/opt/pilgrims-site` is not mounted in `519green-web`; fourmothers uses `html/<name>`.
   - Unclear: whether the user prefers recreating the container with an extra mount.
   - Recommendation: serve from `/opt/519green-site/html/pilgrims`; state the deviation in the gate-1 request. The release layout (`releases/<sha>`, `current`) is as D-08 describes, just under that parent.
   - Resolution: the user chose `/opt/519green-site/html/pilgrims` ("html/pilgrims", 2026-12-21) and D-01 is amended in 08-CONTEXT.md. Gate 1 no longer asks it (plan 08-05 Task 2 asks only for the D-20 go-ahead). Implemented by plan 08-02 (the `PILGRIMS_ROOT` default and `ReadWritePaths`), plan 08-03 (the vhost root `/usr/share/nginx/html/pilgrims/current`) and plan 08-06 (the folders and units on broadside).
2. **Moved-build trigger.** Recommendation: `workflow_dispatch` (gate 3 = dispatch). If the user wants a literal push, add a path filter on `moved/**` instead.
   - Resolution: `workflow_dispatch` only, as recommended. Plan 08-08 writes `.github/workflows/moved.yml` with no push trigger (pinned by `src/moved.test.js`); plan 08-10 makes the one dispatch at gate 3 through `node e2e/run.mjs live-moved --no-build --dispatch`.
3. **First release with nothing to roll back to.** Recommendation as in Pattern 3 step 6; confirm the user is fine with a failed first smoke leaving the new build in place.
   - Resolution: adopted as recommended. A failed first smoke check leaves the new release in place, writes `failed/<sha>` and exits 4, and the CI live job turns the run red. Plan 08-02 implements and tests it (case `first-release-smoke-fail`), plan 08-04 adds the live job, and the gate-2 checkpoint in plan 08-07 Task 2 states this behaviour to the user before the first release.
4. **Timer interval.** 2 minutes recommended (CI is about 1 minute, so deploys land in about 3 to 4); 5 minutes matches questboard.
   - Resolution: 2 minutes (D-08 discretion). Plan 08-02 writes `pilgrims-pull.timer` with `OnUnitActiveSec=2min`, pinned by `src/deploy.script.test.js`.
5. **AAAA record.** IPv6 exists on the host (see table). Remains deferred; adding it needs the user and a v6 firewall check.
   - Resolution: stays deferred (08-CONTEXT.md Deferred Ideas). No plan adds it; the gate-1 checkpoint (plan 08-05 Task 2) says no DNS record changes.
6. **`syb.519green.net` renewal has no `renew_hook`.** Unrelated; report to the user.
   - Resolution: reported, not fixed. Plan 08-05 Task 2 states it in the gate-1 checkpoint; nothing in this phase touches the syb certificate.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| SSH to broadside (WireGuard) | gate 1 and checks | ✓ | OpenSSH key auth as `james` | none needed |
| passwordless sudo on broadside | install units, certbot | ✓ | `sudo -n true` ok | none |
| nginx container `519green-web` | vhost | ✓ | 1.31.1 | none |
| certbot | cert | ✓ | 2.9.0 | none |
| systemd | timer | ✓ | 255 | cron (not needed) |
| curl, tar, sha256sum, flock, install, ln, jq, git | pull script | ✓ | present | none |
| `gh` on broadside | none (not used) | ✗ | none | curl against public URLs |
| outbound HTTPS to github.com | pull | ✓ | 404 for the missing release proves reachability | none |
| DNS A record | everything | ✓ | `87.99.146.52` | none |
| local Node | npm test, e2e | ✓ | v24.15.0 | none |
| local Chrome/Edge | Playwright e2e | assumed present (Phase 7 ran it) `[ASSUMED]` | none | `--browser msedge` |
| WSL Ubuntu locally | symlink and script test | ✓ | has curl tar sha256sum flock node python3 | CI ubuntu runs the same test |
| local nginx or docker | vhost syntax test | ✗ | none | `nginx -t` on broadside at gate 1 (optionally `docker run --rm nginx:alpine nginx -t` there with the candidate file, after the cert exists) |
| GitHub release API for `latest` | pull | ✓ | no release yet, normal | none |

**Missing dependencies with no fallback:** none.
**Missing with fallback:** local nginx (validated live at gate 1); `gh` on broadside (not needed).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.2 (`npm test` = `vitest run`, `test.include: ['src/**/*.test.{js,jsx}']` in `vite.config.js`) plus Playwright-core e2e groups (`node e2e/run.mjs <group>`) and a bash script test under WSL/CI |
| Config file | `vite.config.js`; `e2e/run.mjs`; none for the shell test (spawned from a vitest file) |
| Quick run command | `npx vitest run src/build-output.test.js src/deploy.test.js` |
| Full suite command | `npm test` (prior phase: 85 files, 2917 tests) then `node e2e/run.mjs smoke shell offline` locally |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| HOST-01 | built html/css/manifest/sw all under `/`, scope/id/start_url `/`, no `//` URLs, no 404 | unit (build output) | `npx vitest run src/build-output.test.js` | ✅ (rewrite) |
| HOST-01 | live origin loads app, files 200 | e2e + CI curl | `node e2e/run.mjs smoke shell --url https://pilgrims.519green.net/` | ❌ Wave 0 (`--url` flag) |
| HOST-02 | workflow has test gate, release job, no Pages job, least-privilege permissions, pins by SHA | unit (text) | `npx vitest run src/deploy.test.js` | ❌ Wave 0 |
| HOST-02 | pull script: verify, flip, rollback, failed marker, prune to 3, tar path rejection | script test | `npx vitest run src/deploy.script.test.js` (spawns `bash` under WSL/Linux; skips with a message on plain win32 git-bash) | ❌ Wave 0 |
| HOST-03 | vhost contains every D-15 to D-18 header, CSP string equals harness constant, gzip types, manifest mime | unit (text) | `npx vitest run src/deploy.test.js` | ❌ Wave 0 |
| HOST-03 | live headers, gzip, redirect, no CSP violations | e2e `headers` + `securitypolicyviolation` listener | `node e2e/run.mjs headers smoke --url https://pilgrims.519green.net/` | ❌ Wave 0 |
| HOST-04 | redirect target keeps search and hash; moved build has stub `sw.js` (`unregister`, no `precacheAndRoute`), base old, 404.html | unit | `npx vitest run src/moved.test.js` | ❌ Wave 0 |
| HOST-04 | installed old copy ends at new origin, caches cleared, fresh seed link kept | e2e `moved` (local builds, intercepted target) | `node e2e/run.mjs moved --no-build` | ❌ Wave 0 |
| HOST-05 | offline group on the new address | e2e | `node e2e/run.mjs offline --url https://pilgrims.519green.net/` | ❌ Wave 0 (flag) |
| HOST-05 | two-deploy on local builds with base `/` (pre-push rehearsal) | e2e | `node e2e/run.mjs two-deploy --no-build` | ✅ (needs `BASE='/'`) |
| HOST-05 | live update A to B on the new origin | e2e | `node e2e/run.mjs live-update --no-build --push` | ✅ (needs WR-01 and constants) |

### Sampling Rate
- **Per task commit:** the quick command for the files touched, plus `npx vitest run src/build-output.test.js` after any config change.
- **Per wave merge:** `npm test` and the local e2e `two-deploy --no-build`, `offline`, `moved`.
- **Phase gate:** full `npm test` green; after gate 2: `offline`, `headers`, `smoke`, `shell` with `--url`, then `live-update --push`; after gate 3: `moved` against the real Pages URL plus the stub-`sw.js` curl.

### Wave 0 Gaps
- [ ] `e2e/run.mjs` `--url` flag and trailing-slash normalisation
- [ ] `e2e/lib/harness.mjs` `BASE='/'`, `serveSwitchable` `base` option, CSP header and violation listener
- [ ] `e2e/checks/headers.mjs`, `e2e/checks/moved.mjs`
- [ ] `src/deploy.test.js`, `src/deploy.script.test.js`, `src/moved.test.js`
- [ ] `vite.config.js` `PPP_BASE` env read (default `'/'`) with `id` derived from base; `package.json` script `build:moved`
- [ ] Framework install: none (Vitest and playwright-core already present)

## Security Domain

`security_enforcement` is on (ASVS level 1, block on high) `[VERIFIED: .planning/config.json]`.

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V1 Architecture | yes | pull model with no inbound SSH and no stored secret; single trust root (the GitHub repo and its Actions) documented |
| V2/V3/V4 Auth, Session, Access | no | no accounts, sessions or auth in this phase |
| V5 Input Validation | yes | redirect target built from constants; `release.txt` regex `^[0-9a-f]{40}$`; tar listing validated before extract; query and hash only copied into `location.replace` and `a.href` |
| V6 Cryptography | yes | TLS 1.2 and 1.3 from certbot certs; `sha256sum -c` integrity (corruption, not authenticity); never hand-roll |
| V9 Communications | yes | HTTP to HTTPS 301, HSTS 1 year, no mixed content (`default-src 'self'`) |
| V10 Malicious code / supply chain | yes | Actions pinned by commit SHA (existing practice); no new npm dependency; release assets built only from a tested push to `main` |
| V12 Files | yes | non-root extraction (`--no-same-owner --no-same-permissions`), path and entry-type checks, `ProtectSystem=strict` with a single `ReadWritePaths` |
| V14 Configuration | yes | CSP, nosniff, referrer policy, permissions policy, `server_tokens off`, no dev files in the tree |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Tampered or truncated tarball | Tampering | `.sha256` check, extract to `.partial`, require expected files, smoke gate with rollback. Note: the checksum comes from the same release, so it detects corruption, not a compromised release; compromise of the GitHub account or workflow is the residual risk (optional hardening: artifact attestation, needs `gh` on the server) |
| Path traversal or symlink in the archive | Tampering / Elevation | listing check rejecting `..`, absolute paths, links and devices; run as non-root with a write-restricted unit |
| Open redirect on the moved page | Spoofing | fixed scheme and host constant; only the path-free query and hash are appended |
| Reflected content via `?seed=` in the moved page | Tampering (XSS) | set `href` and `textContent` only, never `innerHTML` |
| Broken shared nginx config takes down 7 sites | Denial of service | backup, in place edit, mount hash check, `nginx -t`, per-site curl before and after |
| Rollback loop / bad release stays live | Denial of service | `failed/` marker, CI live tail turns the run red |
| Clickjacking | Spoofing | CSP `frame-ancestors 'none'` |
| Stale worker pins players on a dead origin | Denial of service | stub worker kept deployed indefinitely (D-13) |
| Cert expiry | Denial of service | `certbot.timer` plus `--deploy-hook` saved in the renewal config |
| Accidental secret in repo or docs | Information disclosure | none exist; research and plans must not record keys (the box's `he-ddns.key` is unrelated and was not read) |

## Requirements edits (for the plans)
- Add under a new `### Hosting` heading in `.planning/REQUIREMENTS.md`: HOST-01 to HOST-05 with the D-19 text, unchecked until verified.
- Amend `DEPL-02` and `DEPL-03` in the Phase 7 style: append "(superseded 2026-12-21 by HOST-01 to HOST-03, Phase 8 D-19)" to each and update the URL text; keep their `[x]` state and "Phase 1" traceability, add a note rather than rewriting history.
- Traceability: five rows `HOST-0N | Phase 8 | Pending`; coverage "v1 requirements: 59 total, mapped 59".
- `.planning/ROADMAP.md` Phase 8 `Requirements: TBD` becomes the five IDs.

## Sources

### Primary (HIGH confidence)
- Live read-only inspection of broadside, 2026-12-21 (commands listed above): docker, nginx.conf, mounts, certbot, systemd, tools, DNS, outbound reach.
- Repo files read this session: `08-CONTEXT.md`, `REQUIREMENTS.md`, `07-REVIEW.md`, `vite.config.js`, `.github/workflows/deploy.yml`, `docs/PWA.md`, `src/build-output.test.js`, `e2e/lib/harness.mjs`, `e2e/run.mjs`, `e2e/checks/live-update.mjs`, `e2e/checks/offline.mjs` (lines 1-80, 340-430), `e2e/checks/two-deploy.mjs` (lines 285-360, grep), `index.html`, `src/main.jsx`, `.planning/config.json`, `.planning/ROADMAP.md` (Phase 8 section), `package.json`.
- `node_modules/vite-plugin-pwa/dist/index.js:165-205` (the self-destroying stub source, v1.3.0).
- A scratch production build with base `/` (output in the session scratchpad) for manifest, `index.html`, `sw.js` and bundle feature greps.
- `C:/Users/James/github/boylstonband-site/deploy.md` and `C:/Users/James/.claude/projects/C--Users-James/memory/project_broadside.md` (matched the live host).
- `gh api` against `AvocadoPanic/pilgrims-predestined-path` (public, Pages `build_type: workflow`, no releases) and `actions/*` release tags and refs.

### Secondary (MEDIUM confidence)
- https://cli.github.com/manual/gh_release_create (draft, upload, publish sequence; non-atomic).
- https://docs.github.com/en/rest/releases/releases (latest release ordering by `created_at`, commit date).
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/screen-wake-lock (default allowlist `self`).

### Tertiary (LOW confidence)
- Items tagged `[ASSUMED]` above (A1 to A8); none is a locked decision.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH, nothing new is installed; versions read from disk and `gh`.
- Server state and nginx/certbot behaviour: HIGH, read live.
- Pull script and workflow: MEDIUM, designed from verified constraints but not yet executed; the script test is Wave 0.
- Moved build and installed-copy behaviour: MEDIUM, the stub source is verified and was rehearsed locally in Phase 2 (docs/PWA.md), the cross-origin redirect rehearsal is new.
- CSP source list: MEDIUM-HIGH, derived from a bundle grep; the live e2e listener is the final proof.

**Research date:** 2026-12-21
**Valid until:** 2027-01-20 for repo facts; broadside facts change whenever another site is added to `nginx.conf`, so re-run `sha256sum` of the file at gate 1 and compare with `8eea325190269714cff0ac58706467b18f6df4400ace9f6acc0577d719282be3` (stop and re-read the file if it differs).

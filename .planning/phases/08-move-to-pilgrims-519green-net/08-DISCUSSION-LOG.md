# Phase 8: Move to pilgrims.519green.net - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-12-21
**Phase:** 8-Move to pilgrims.519green.net
**Areas discussed:** Where it runs, Web server TLS and DNS, How CI deploys, The old address, Cache and security headers, Requirements and sign-off

Questions were asked as plain-text lettered lists (no selection tool was available in this session).

---

## Where it runs

| Option | Description | Selected |
|--------|-------------|----------|
| cc01 | Existing headless Claude Code VM; needs 80/443 opened and a public server beside Claude credentials and the home tunnel | |
| New small Hetzner server | Isolated, a few dollars a month | |
| Home-network box | Behind fw01 | |
| broadside vhost | Another nginx vhost on the server that already hosts 519green.net and boylstonband.org (added after the user asked where boylstonband runs) | Yes |

**User's choice:** "broadside", then "add the hostname with henetdns".
**Notes:** The A record `pilgrims.519green.net -> 87.99.146.52` (TTL 3600) was added after the user logged in to henetdns. No server change was made.

---

## Web server, TLS and DNS

| Option | Description | Selected |
|--------|-------------|----------|
| certbot webroot | Same as boylstonband.org | Yes |
| DNS-01 via the HE hook | Existing hook scripts on broadside | |
| Vhost appended to /opt/519green-site/nginx.conf | Static root /opt/pilgrims-site/ | Yes |
| Separate nginx file | | |
| Reserve a Phase 9 proxy path now | | |
| Leave it for Phase 9 | | Yes |
| http to https redirect only | | Yes |
| Also a www.pilgrims redirect | | |

**User's choice:** "yes do it", read as accepting the recommended options.
**Notes:** The reply was ambiguous; it was treated as acceptance of recommendations, not a go-ahead to edit broadside, and the user was told so.

---

## How CI deploys

| Option | Description | Selected |
|--------|-------------|----------|
| Pull via GitHub release asset and a systemd timer | No inbound access; repo is public | Yes |
| Self-hosted runner on broadside | Outbound only, long-lived runner on a shared server | |
| Open SSH to GitHub IP ranges | | |
| Manual deploy over WireGuard | Drops the CI-deploys goal | |

**User's choice:** "a for now, a, a, a" (transport a "for now"; every push to `main` after tests; keep 3 releases with automatic rollback; live smoke check plus offline and two-deploy e2e on the new address).
**Notes:** Broadside's public port 22 is filtered, which ruled out a plain SSH deploy from GitHub-hosted runners.

---

## The old address

| Option | Description | Selected |
|--------|-------------|----------|
| Automatic redirect keeping ?seed= with a "We moved" link | | Yes |
| "We moved" page only | | |
| Self-destroying kill-switch worker in the final old build | | Yes |
| Leave the old worker alone | | |
| Redirect up indefinitely | | Yes |
| Redirect for a fixed period | | |
| Accept loss of saved settings | | Yes |
| Carry settings in the redirect link | | |

**User's choice:** "a, a, a, a".

---

## Cache and security headers

| Option | Description | Selected |
|--------|-------------|----------|
| no-cache entry files, 1-year immutable /assets/, 1-day icons | | Yes |
| gzip only | | Yes |
| Enforced CSP checked by e2e | | Yes |
| Report-only CSP | No collector on a static site | |
| HSTS 1 year (no includeSubDomains or preload), nosniff, Referrer-Policy, frame-ancestors none, Permissions-Policy leaving wake lock | | Yes |

**User's choice:** "a, a, a, a".

---

## Requirements and sign-off

| Option | Description | Selected |
|--------|-------------|----------|
| HOST-01 to HOST-05 as drafted | Supersede DEPL-02 and DEPL-03 | Yes |
| Go-ahead gates before first broadside change, first release, final redirect push | | Yes |
| New host verified first, redirect build last | | Yes |
| Claude-run Playwright only, no device checks | | Yes |

**User's choice:** "a, a, a, a".

---

## Claude's Discretion

How the moved build is produced, the timer interval and release scheme, exact nginx locations and CSP source list, the "We moved" wording.

## Deferred Ideas

Phase 9 proxy path, settings carry-over, brotli, an AAAA record, retiring cc01.

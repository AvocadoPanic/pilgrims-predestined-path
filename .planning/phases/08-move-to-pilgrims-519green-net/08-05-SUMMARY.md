---
phase: 08-move-to-pilgrims-519green-net
plan: 05
subsystem: infra
tags: [nginx, certbot, letsencrypt, broadside, webroot, wireguard]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-03: deploy/nginx/pilgrims.http-only.conf, the BEGIN/END block with only the port-80 server"
provides:
  - "deploy/bin/vhost-baseline.sh: read-only per-site HTTP and HTTPS status snapshot of the shared nginx"
  - "On broadside: the HTTP-only pilgrims block live in the shared nginx (host and container hashes equal), a Let's Encrypt certificate for pilgrims.519green.net issued by webroot, and a renewal config with the reload hook"
affects: [08-06, 08-07]

plan_head_before: 931a2699214293392e02658605cc329cf256de15
plan_head_after: 2b4c9f378baaff0e6e8f93712d7f9bcde3ebc910

actuals:
  tokens: 400
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "in-place edit of a single-file bind mount: cp -p backup, append with >>, compare host and in-container sha256sum, nginx -t, then reload; restore with cat backup > file"
    - "per-site status baseline taken before and after every reload, diffed, restore on any difference"

key-files:
  created:
    - deploy/bin/vhost-baseline.sh
  modified: []

key-decisions:
  - "The certificate was issued with --webroot at /opt/519green-site/acme through the catch-all ACME location that already existed; the HTTP-only block was still added first, as D-04 asks, to prove the edit-and-reload path on a harmless block"

requirements-completed: []

coverage:
  - id: D1
    description: "Before any change a read-only preflight shows broadside as RESEARCH saw it, and nothing changed until the user replied go at gate 1"
    requirement: HOST-03
    verification:
      - kind: command
        ref: "preflight over ssh: MOUNT-OK, NGINX-T-OK, NO-BLOCK, NO-CERT, NO-SITE-DIR, NO-UNIT, pilgrims.519green.net -> 87.99.146.52, ACME probe 404"
        status: pass
    human_judgment: false
  - id: D2
    description: "The HTTP-only block is appended in place with equal host and container hashes, nginx -t passes before the reload, and every other site answers as before"
    requirement: HOST-03
    verification:
      - kind: command
        ref: "apply script log: INODE 1668446 1668446, MOUNT-OK, nginx -t successful, RELOADED; baseline after the reload diffed equal to before"
        status: pass
    human_judgment: false
  - id: D3
    description: "A Let's Encrypt certificate for pilgrims.519green.net exists with authenticator webroot and the reload renew_hook, a renewal dry run succeeds, and http answers 301 to https"
    requirement: HOST-03
    verification:
      - kind: command
        ref: "certbot certificates (Expiry Date 2027-03-23), renewal config lines, certbot renew --dry-run succeeded, curl 301 https://pilgrims.519green.net/"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 05: Gate 1, HTTP-only block and certificate Summary

**The shared nginx on broadside now carries the HTTP-only pilgrims block (edited in place, same inode, host and container hashes equal) and a webroot-issued Let's Encrypt certificate for pilgrims.519green.net that expires 2027-03-23, with the reload hook recorded, a passing renewal dry run, and every other site answering exactly as before.**

## Performance

- **Completed:** 2026-12-23
- **Tasks:** 3 of 3 (Task 2 was the gate-1 checkpoint, answered by the user)
- **Files modified:** 1 created in the repo; the rest of the change is on broadside

## Accomplishments

- `deploy/bin/vhost-baseline.sh` (committed `2b4c9f3`): read-only; prints `BASELINE <name> <http> <https>` for every server_name in the shared nginx config except `_` and pilgrims.
- Preflight (Task 1), as RESEARCH saw the box: hostname `broadside`, `MOUNT-OK`, `NGINX-T-OK`, `NO-BLOCK`, `NO-CERT`, `NO-SITE-DIR`, `NO-UNIT`, pilgrims.519green.net resolves to 87.99.146.52, and an ACME probe at `http://pilgrims.519green.net/.well-known/acme-challenge/preflight-probe` returned 404 (port 80 reachable from the internet).
- nginx.conf hash before any change: `8eea325190269714cff0ac58706467b18f6df4400ace9f6acc0577d719282be3`, equal to the RESEARCH value, so no other site had changed the file since 2026-12-21.
- Gate 1 reply, verbatim, given on 2026-12-23: "go".
- On resume the Task 2 check was re-run (MOUNT-OK, NO-BLOCK, same hash) and the baseline was re-taken; it equalled the Task 1 baseline, so the box had not changed.
- Backup: `/opt/519green-site/nginx.conf.bak-20261223-042440-pilgrims` (made with `cp -p`).
- In-place append: a newline and then `deploy/nginx/pilgrims.http-only.conf` (sha256 `006429503afcf938984181314937c5dea84a347dcd47428878b5be1005edb566`, equal local and remote) with `>>`. The inode was 1668446 before and after. Hash after: `725d8ae2ea47fd3b2333a76393bdf80b90e98a84f5a55782ea484c24e117862c`, equal on the host and inside 519green-web. `nginx -t` passed, then `nginx -s reload` ran.
- Baseline after the reload: identical to before (`08-05-baseline-after-http.log`). `http://pilgrims.519green.net/` answered `301 https://pilgrims.519green.net/`.
- Certificate: `sudo certbot certonly --webroot -w /opt/519green-site/acme -d pilgrims.519green.net --deploy-hook "docker exec 519green-web nginx -s reload" --non-interactive --keep-until-expiring` printed "Successfully received certificate", expiry 2027-03-23 (89 days left when checked). No terms or email prompt appeared. The hook ran and reloaded nginx (certbot labels the nginx notice line on stderr as "error output"; it is only the `signal process started` notice).
- Renewal config `/etc/letsencrypt/renewal/pilgrims.519green.net.conf` records `authenticator = webroot` and `renew_hook = docker exec 519green-web nginx -s reload`.
- `certbot renew --dry-run --cert-name pilgrims.519green.net`: "Congratulations, all simulated renewals succeeded". Non-interactive certbot adds a random delay of about 5 minutes before a dry run, so the command takes that long.
- Baseline after the certificate: identical to before (`BASELINE-SAME`).

## Baseline comparison (HTTP, HTTPS), before and after both changes

| Site | Before | After http block | After certificate |
|------|--------|------------------|-------------------|
| 519green.net | 301 200 | 301 200 | 301 200 |
| boylstonband.org | 301 200 | 301 200 | 301 200 |
| fourmothers.519green.net | 301 200 | 301 200 | 301 200 |
| gainsayer.519green.net | 301 200 | 301 200 | 301 200 |
| questboard.519green.net | 301 307 | 301 307 | 301 307 |
| recast.519green.net | 301 200 | 301 200 | 301 200 |
| syb.519green.net | 301 200 | 301 200 | 301 200 |
| www.519green.net | 301 000 | 301 000 | 301 000 |
| www.boylstonband.org | 301 301 | 301 301 | 301 301 |

`www.519green.net` already returned 000 over HTTPS before any change (the cause was not investigated); that is unrelated to this plan.

## Task Commits

1. **Task 1 (tracer): read-only vhost baseline** - `2b4c9f3` (chore)
2. **Task 2: gate 1** - answered "go", no commit
3. **Task 3: broadside changes** - no repository files; the changes are on the server

## Deviations from Plan

None. The plan was executed as written. The dry-run command exceeded the tool's 120 s foreground limit because of certbot's random pre-run delay; it was left running to completion and succeeded.

## Issues Encountered and Findings

- Unrelated finding, not fixed here: `syb.519green.net`'s renewal config has no `renew_hook`, so its renewals do not reload nginx.
- Requirements: HOST-03 is not marked complete. The plan covers only the TLS half; the full block, site folders and pull unit belong to plan 08-06.

## Authentication Gates

None. The gate-1 checkpoint was a decision gate, answered "go" on 2026-12-23.

## User Setup Required

None.

## Known Stubs

None.

## Threat Flags

None. Nothing was added beyond what the plan's threat model covers. No private key, archive file or secret was read or printed.

## Self-Check: PASSED

- `deploy/bin/vhost-baseline.sh` present; commit `2b4c9f3` is an ancestor of HEAD.
- Live checks all passed: one `BEGIN pilgrims-vhost` line, MOUNT-OK, NGINX-T-OK, Domains: pilgrims.519green.net, authenticator webroot, renew_hook as required, dry run succeeded, BASELINE-SAME, 301 to https.

---
phase: 08-move-to-pilgrims-519green-net
plan: 06
subsystem: infra
tags: [nginx, systemd, broadside, tls, csp, hsts, pull-timer]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-02 pull and rollback scripts and units; 08-03 full vhost block; 08-05 HTTP-only block and certificate on broadside"
provides:
  - "On broadside: pilgrims-pull.sh and pilgrims-rollback.sh in /opt/519green-site/bin, site folders releases/ and failed/, pilgrims-pull.service and .timer installed, verified, enabled and active"
  - "On broadside: the full pilgrims block (HTTP redirect plus TLS server with CSP, HSTS and the other agreed headers) live in the shared nginx, host and container hashes equal"
affects: [08-07, 08-08]

plan_head_before: ff1331d81e794e1e113f9c78a4760a52728e858d
plan_head_after: ff1331d81e794e1e113f9c78a4760a52728e858d

actuals:
  tokens: 0
  tasks: 2
  commits: 0

tech-stack:
  added: []
  patterns:
    - "full-block swap of a single-file bind mount: strip the BEGIN/END block with awk, append the new block, prove the stripped files are identical, write with cat > (same inode), compare host and container hashes, nginx -t, then reload; restore with cat backup > file"

key-files:
  created: []
  modified: []

key-decisions:
  - "The pull timer polls about every two minutes; its first scheduled run after enabling fired at 04:35:47 EST and logged the same 'no release yet' line"

requirements-completed: []

coverage:
  - id: D1
    description: "The pull scripts and units are installed byte-equal to the repo, the folders exist, the first service run reaches GitHub, logs 'pilgrims-pull: no release yet' and ends Result=success, and the timer is enabled and active"
    requirement: HOST-02
    verification:
      - kind: command
        ref: "ssh verify: Result=success, ExecMainStatus=0, enabled, active, 'no release yet' count 1, four sha256 equal to deploy/ files, releases and failed present; systemd-analyze verify exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The full pilgrims block replaces the HTTP-only block in place: host and container hashes equal, two server_name lines, nginx -t passed before the reload, other sites unchanged"
    requirement: HOST-03
    verification:
      - kind: command
        ref: "MOUNT-OK, NGINX-T-OK, server_name count 2, /usr/share/nginx/html/pilgrims/releases present in 519green-web, baseline diff against 08-05-baseline-before.log empty"
        status: pass
    human_judgment: false
  - id: D3
    description: "https://pilgrims.519green.net/ answers over a valid certificate; the 404 carries the CSP equal to e2e/lib/harness.mjs and HSTS max-age=31536000; http answers 301 to https"
    requirement: HOST-03
    verification:
      - kind: command
        ref: "node fetch printed '404 CSP-EQUAL max-age=31536000'; curl http://pilgrims.519green.net/ gave '301 https://pilgrims.519green.net/'"
        status: pass
    human_judgment: false

duration: 30min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 06: Pull timer and the full TLS block Summary

**broadside now polls GitHub every two minutes with a verified pilgrims-pull timer (first run: "no release yet", Result=success), and the full pilgrims block is live in the shared nginx, so https://pilgrims.519green.net/ answers 404 over a valid certificate with the exact CSP from the harness and HSTS max-age=31536000, while every other site answers as before.**

## Approval

This plan ran on the gate-1 reply from plan 08-05: the user replied "go" on 2026-12-23, which covered creating the site folders, copying the scripts, installing and enabling the units, and replacing the HTTP-only block in place with nginx -t and a reload.

The auto-mode classifier then blocked the swap script. The user replied "run it" on 2026-12-23 to the request to run it, and the orchestrator ran it (see Deviations). Both replies are quoted verbatim.

## Task 1: folders, scripts, units, first run, timer

- Precondition met: `CERT-OK` for `/etc/letsencrypt/live/pilgrims.519green.net/fullchain.pem` (existence test only, no key read).
- Copied to `/tmp/pilgrims-deploy/` on broadside; the remote sha256 of every file equalled the local one:

| File | sha256 |
|------|--------|
| pilgrims-pull.sh | 8fb1128a11d7b9575d39bb6d0a181e256a2a939a9ea50385972661a6f8262f02 |
| pilgrims-rollback.sh | 5c262f5d2dedf5899b0aaf74c1b452947542399e34b76346c84fb2418d171dd1 |
| pilgrims-pull.service | ff5d55ef20677ca6ec12cd481a4f13a34c77d2bb8a69af461b60419d4d22ef09 |
| pilgrims-pull.timer | ef50a0bfc8c5ead61265a4ecfaf8fa9946f2941fde237063e7fd8601f8923557 |
| pilgrims.vhost.conf | e146026fc26c3b301dd524066fec8a3455e59441026f61ae1d5d7e0b557ee21c |

- Folders: `/opt/519green-site/html/pilgrims`, `releases` and `failed` (mode 775, james); `/opt/519green-site/bin` (mode 755, james could create it without sudo). Scripts installed with mode 755.
- Units installed with `sudo install -m 644 -o root -g root` into `/etc/systemd/system/`; `daemon-reload`; `systemd-analyze verify` on both exited 0 with no warnings.
- First run (`systemctl start pilgrims-pull.service`): `Result=success`, `ExecMainStatus=0`. Journal line: `Dec 23 04:35:37 broadside pilgrims-pull.sh[2620361]: pilgrims-pull: no release yet`.
- `systemctl enable --now pilgrims-pull.timer`: enabled and active. It fired at 04:35:47 EST; the next run was listed for 04:37:50 EST. A later read-only check showed another run at 04:47:40 with the same "no release yet" line and `Result=success`.
- Task verify: the installed hashes equal the repo hashes; every fails_when condition was clear.

## Task 2: the full block

- New backup (the one that matters): `/opt/519green-site/nginx.conf.bak-20261223-044811-pilgrims`. The earlier `nginx.conf.bak-20261223-044741-pilgrims` is a pre-write backup from the first, aborted run and is identical to the 08-05 state. `nginx.conf.bak-20261223-042440-pilgrims` is the 08-05 backup.
- Hash before: `725d8ae2ea47fd3b2333a76393bdf80b90e98a84f5a55782ea484c24e117862c`, inode 1668446.
- Hash after: `5827b30b1c2bf3a791255317e1bdb4d50ed29fd417c96afe05adb41af2b09a51`, equal on the host, inside 519green-web and in the built new file; inode still 1668446 (in-place write). The script printed `STRIP-DIFF-EMPTY` (live and new files identical once the pilgrims block is removed) and `OLD-BEGIN-COUNT 1`. `nginx -t` succeeded, then the reload ran, exit 0.
- Read-only verifies I ran afterwards:
  - `MOUNT-OK`, `NGINX-T-OK`, `nginx -T` shows 2 lines of `server_name pilgrims.519green.net;`, and `/usr/share/nginx/html/pilgrims/releases` exists inside 519green-web.
  - `node` fetch of `https://pilgrims.519green.net/` (default certificate verification, so a bad certificate would have thrown): `404 CSP-EQUAL max-age=31536000`. The CSP is byte-equal to the export in `e2e/lib/harness.mjs`.
  - Response headers on the 404: `Cache-Control: no-cache`, `Strict-Transport-Security: max-age=31536000`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, and the CSP.
  - Baseline after the reload: `08-06-baseline-after.log` (re-taken by me) and `08-06-baseline-after-tls.log` (taken by the orchestrator) are identical and both are identical to `08-05-baseline-before.log`.
  - `http://pilgrims.519green.net/` answered `301 https://pilgrims.519green.net/`.

## Baseline comparison (HTTP, HTTPS)

Unchanged from 08-05 for all nine sites (519green.net 301 200, boylstonband.org 301 200, fourmothers 301 200, gainsayer 301 200, questboard 301 307, recast 301 200, syb 301 200, www.519green.net 301 000, www.boylstonband.org 301 301). `www.519green.net` returning 000 predates every change in this phase.

## Task Commits

1. **Task 1 (tracer): scripts, units, first run, timer** - broadside only, no repository files, no commit
2. **Task 2: full block** - broadside only, no repository files, no commit

The only commit for this plan is the documentation commit with this SUMMARY and the baseline logs.

## Deviations from Plan

**1. [Process] Stray command denied.** My first Task 2 command contained an accidental line that would have run the apply script over ssh. The auto-mode classifier denied the whole command before anything ran; I confirmed broadside was unchanged.

**2. [Process] Apply blocked by auto mode, then run by the orchestrator.** After the pre-change baseline matched, my deliberate run of `apply06.sh` was also denied by the classifier. I stopped and reported. The user replied "run it" on 2026-12-23 and the orchestrator ran the script:
- First run (STAMP 20261223-044741): it made the backup `nginx.conf.bak-20261223-044741-pilgrims`, then stopped at `STRIP DIFF` before writing anything. The cause was a bug in my script: `live.stripped` already ended with a blank line left by the 08-05 append, so my `printf '\n'` added a second one and the comparison differed by one empty line. nginx.conf stayed unchanged.
- The orchestrator removed that one `printf` line and ran it again (STAMP 20261223-044811), which completed as described under Task 2.

**3. [Tooling] One transient curl failure.** The third Task 2 verify's final `curl -s -o /dev/null -w ...` printed `301 ` with an empty redirect and exit 23 once. Repeated twice immediately, it printed `301 https://pilgrims.519green.net/` with exit 0, and `curl -sI` showed the 301. I treated it as a local curl hiccup, not a server fault.

## Issues Encountered

- `roadmap update-plan-progress` reports the ROADMAP already reflects the counts before this SUMMARY exists; it is re-run after.
- Requirements: HOST-02 and HOST-03 are not marked complete. Their live proof (a release pulled, served and checked end to end) belongs to plans 08-07 and later.

## Authentication Gates

None.

## User Setup Required

None.

## Known Stubs

None.

## Threat Flags

None. The pull service runs as james with the hardening in the unit file, the config was written into the same inode with host and container hashes compared before `nginx -t`, and no private key or archive file was read or printed.

## Self-Check: PASSED

- Installed and repo hashes for the two scripts and two units are equal (checked above).
- Live checks passed: MOUNT-OK, NGINX-T-OK, server_name count 2, releases folder visible in the container, `404 CSP-EQUAL max-age=31536000`, baseline diff empty, 301 to https, timer enabled and active.
- Both backups named above exist on broadside (listed with `ls`).

# broadside runbook: Pilgrim's Path at pilgrims.519green.net

The game is a static site served by the shared nginx container on broadside, our Home Hetzner box. GitHub builds and publishes a release; a timer on broadside pulls the newest release, checks it and switches to it. Nothing on the server needs a secret to do this, because the release files are public GitHub release assets fetched anonymously. For the PWA side (worker, update flow, kill switch) read `docs/PWA.md`.

This file names paths and commands only. Never write a key, token or certificate content into it.

## Host and access

- Host: broadside, 10.150.0.20, reached over WireGuard. The SSH user is `james`. There is no public SSH.
- On Windows Git Bash, prefix ssh with `MSYS_NO_PATHCONV=1` so paths in the remote command are not rewritten.
- The site is served from the shared `519green-web` nginx container. Its config is the single file `/opt/519green-site/nginx.conf` (mounted in the container at `/etc/nginx/conf.d/default.conf`), and the html root `/opt/519green-site/html` is mounted at `/usr/share/nginx/html`.

## Where the site lives

The site path is `/opt/519green-site/html/pilgrims`. It sits under `html` on purpose (D-01 as amended 2026-12-21): `519green-web` mounts only `/opt/519green-site/html`, so a folder anywhere else would need the shared container recreated with a new mount, which would touch every other site. The fourmothers site uses the same pattern. Inside the container the same folder is `/usr/share/nginx/html/pilgrims`, and the nginx block serves `current` from it.

Layout under `/opt/519green-site/html/pilgrims`:

| Path | What it is |
|------|------------|
| `releases/<sha>/` | One unpacked build per release, named by the full 40-character commit sha. |
| `current` | Symlink to `releases/<sha>` with a relative target (the container sees the tree at another absolute path). It is the web root. |
| `failed/<sha>` | A marker file holding a UTC timestamp. A release with a marker is never installed again. |
| `own-assets/<sha>` | The names of the files in that release's own `assets/` folder, one per line. Pruned together with the release folder. |
| `.lock` | The flock file shared by the pull and rollback scripts, so two runs cannot switch at once. |

The asset carry (D-24): when a new release is installed, the script also copies in the files named in the previous release's `own-assets/<sha>` list. A page loaded just before a switch therefore still finds its lazy chunks. Only the previous release's own list is read, so what it carried is not passed on, and no release holds more than two builds' assets. A page left open across two switches can still miss a chunk until it reloads (accepted at plan-phase 2026-12-22).

## Scripts and units

The scripts are installed in `/opt/519green-site/bin` (mode 755), and the units in `/etc/systemd/system`. The repository copies are the source of truth:

- `deploy/bin/pilgrims-pull.sh`: the pull, verify, unpack, switch and smoke check.
- `deploy/bin/pilgrims-rollback.sh`: the manual rollback.
- `deploy/bin/vhost-baseline.sh`: a read-only status snapshot of every other site in the shared nginx.
- `deploy/bin/package-release.sh`: used by CI to make the release archive.
- `deploy/systemd/pilgrims-pull.service` and `pilgrims-pull.timer`: a oneshot run as `james` with `NoNewPrivileges`, `PrivateTmp`, `ProtectSystem=strict`, `ProtectHome` and write access only to the site folder; the timer fires 1 minute after boot and then every 2 minutes (with up to 15 seconds of random delay).
- `deploy/nginx/pilgrims.vhost.conf` (the full block) and `pilgrims.http-only.conf` (the port 80 block used before the certificate existed).

When a script or unit changes in the repository, copy it to broadside, compare `sha256sum` on both sides, install the units with `sudo install -m 644 -o root -g root`, then `sudo systemctl daemon-reload`.

### Logs and status

```
journalctl -u pilgrims-pull.service -n 50 --no-pager
systemctl list-timers pilgrims-pull.timer
systemctl status pilgrims-pull.service
```

The lines to know, all prefixed `pilgrims-pull:`:

- `switched to <sha>` (a release was installed and passed the smoke check)
- `carried <n> assets from <sha>` (the D-24 carry)
- `nothing new`, `no release yet`, `busy` (normal)
- `rejected <sha>: <reason>` (a download failed a check; nothing was switched)
- `smoke failed for <sha>, rolled back to <sha>` (the new release failed and the old one is back)

### Environment variables

All have defaults; the unit sets none. They exist for the local test harness and for one-off runs.

| Variable | Default | Meaning |
|----------|---------|---------|
| `PILGRIMS_ROOT` | `/opt/519green-site/html/pilgrims` | The site folder. |
| `PILGRIMS_RELEASE_URL` | the repository's `releases/latest/download` | Where `release.txt`, the archive and its `.sha256` are fetched. |
| `PILGRIMS_SMOKE_URL` | `https://pilgrims.519green.net` | The address the smoke check requests. |
| `PILGRIMS_SMOKE_RESOLVE` | `pilgrims.519green.net:443:127.0.0.1` | curl `--resolve` so the smoke check goes through this box's own nginx. Set it empty to turn it off. |
| `PILGRIMS_SMOKE_TRIES`, `PILGRIMS_SMOKE_SLEEP` | 5, 3 | Smoke attempts and seconds between them. |
| `PILGRIMS_KEEP` | 3 | Newest release folders kept. |
| `PILGRIMS_ALLOW_HTTP` | unset | Set to `1` only by the tests; otherwise every request and redirect must be https. |

### Exit codes

`pilgrims-pull.sh`: 0 for switched, nothing new, no release yet or busy; 3 for a rejected download (nothing switched); 4 for a failed smoke check (rolled back when a previous release exists); 5 when the release URL could not be read. `pilgrims-rollback.sh`: 0 rolled back, 1 nothing to roll back to or bad input.

## Everyday commands

Pull at once instead of waiting for the timer:

```
sudo systemctl start pilgrims-pull.service
```

Which release is live:

```
readlink /opt/519green-site/html/pilgrims/current
curl -fsS "https://pilgrims.519green.net/release.txt?cb=$(date +%s)"
```

## Rollback

One line, on broadside:

```
/opt/519green-site/bin/pilgrims-rollback.sh
```

With no argument it points `current` at the newest earlier release folder that is not marked failed. To pick one, pass its full sha: `/opt/519green-site/bin/pilgrims-rollback.sh <sha>` (the folder must exist under `releases/`). It writes `failed/<the sha it left>`, so the timer does not install that release again, and it takes the same lock as the pull script.

To let a release install again, delete its marker and start a pull:

```
rm /opt/519green-site/html/pilgrims/failed/<sha>
sudo systemctl start pilgrims-pull.service
```

A fix usually needs a new release instead: push a commit, CI publishes it, and the timer installs it.

## Editing the shared nginx config

Only the block between the lines `# BEGIN pilgrims-vhost` and `# END pilgrims-vhost` in `/opt/519green-site/nginx.conf` belongs to this game. The file is bind-mounted as a single file into a container, so it must be changed in place:

- Edit only in place: write with `cat new > /opt/519green-site/nginx.conf` or append with `>>`, so the inode stays the same. Never `sed -i`, `mv` or `install` onto `nginx.conf`: those replace the inode, and the container keeps reading the old file.
- Make a backup first with `cp -p`, named `/opt/519green-site/nginx.conf.bak-<YYYYMMDD-HHMMSS>-pilgrims`. Restore with `cat <backup> > /opt/519green-site/nginx.conf`.
- Compare hashes: `sha256sum /opt/519green-site/nginx.conf` on the host must equal `docker exec 519green-web sha256sum /etc/nginx/conf.d/default.conf`. If they differ, stop and fix the mount before anything else.
- Run `docker exec 519green-web nginx -t`. Reload with `docker exec 519green-web nginx -s reload` only after it passes.
- Take the baseline before and after, and require the two outputs to be equal: `ssh james@10.150.0.20 'bash -s' < deploy/bin/vhost-baseline.sh`. On any difference, restore the backup and reload.

## Certificate

The certificate for `pilgrims.519green.net` is a Let's Encrypt certificate issued with certbot in webroot mode, using `/opt/519green-site/acme` (served at `/.well-known/acme-challenge/` by the port 80 block; in the container it is `/var/acme`). Its renewal config records `authenticator = webroot` and `renew_hook = docker exec 519green-web nginx -s reload`, so a renewal reloads nginx. Renewal runs from the system `certbot.timer`. To check it without changing anything: `sudo certbot certificates` and `sudo certbot renew --dry-run --cert-name pilgrims.519green.net` (a non-interactive dry run waits about five minutes before it starts).

## Local test harness

The pull script is exercised against local fixture servers, with no network and no server access:

```
wsl bash deploy/test/pull-test.sh
wsl bash deploy/test/pull-test.sh --dist dist
```

The second form packages a real build output (`npm run build` first) and requires the pull script to switch to it with a passing smoke list. It prints `PASS <case>` or `FAIL <case>` per case and ends with `PULL-TEST OK`. On Windows, prefix with `MSYS_NO_PATHCONV=1` when running from Git Bash.

## What this phase did on broadside

Recorded so the next person knows what exists (all done by the owner's go-ahead, plans 08-05 to 08-07):

- The port 80 block, then the Let's Encrypt certificate, then the full block replaced the port 80 block in place; the other sites answered as before at every step (baseline equal).
- The scripts and units were installed, the timer enabled, and the first release was pulled and served.
- The last nginx backups are `nginx.conf.bak-20261223-042440-pilgrims` (before the first block) and `nginx.conf.bak-20261223-044811-pilgrims` (before the full block).

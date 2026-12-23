#!/usr/bin/env bash
# Pull the newest Pilgrim's Path release, verify it, unpack it and switch to it.
#
# Run every 2 minutes by pilgrims-pull.timer on the server. It needs no secret:
# the release files are public GitHub release assets, fetched anonymously.
#
# Layout under PILGRIMS_ROOT:
#   releases/<sha>/   one unpacked build per release
#   failed/<sha>      marker file: this release failed its smoke check, never install it again
#   own-assets/<sha>  the names of the files in that release's own assets/ folder, one per line;
#                     the next release copies those files in so an open page still finds its
#                     lazy chunks after the switch (D-24)
#   current           symlink to releases/<sha> (relative target); the web server root
#   .lock             flock file, so two runs cannot both switch
#
# Exit codes: 0 switched, nothing new, no release yet, or busy
#             3 a download was rejected (nothing switched)
#             4 the smoke check failed after the switch (rolled back when a previous release exists)
#             5 the probe could not reach the release URL
set -euo pipefail
umask 022

ROOT="${PILGRIMS_ROOT:-/opt/519green-site/html/pilgrims}"
RELEASE_URL="${PILGRIMS_RELEASE_URL:-https://github.com/AvocadoPanic/pilgrims-predestined-path/releases/latest/download}"
SMOKE_URL="${PILGRIMS_SMOKE_URL:-https://pilgrims.519green.net}"
# Set but empty means "no --resolve"; only an unset variable gets the default.
SMOKE_RESOLVE="${PILGRIMS_SMOKE_RESOLVE-pilgrims.519green.net:443:127.0.0.1}"
SMOKE_TRIES="${PILGRIMS_SMOKE_TRIES:-5}"
SMOKE_SLEEP="${PILGRIMS_SMOKE_SLEEP:-3}"
KEEP="${PILGRIMS_KEEP:-3}"

ARCHIVE=pilgrims-site.tar.gz
SUMS=pilgrims-site.tar.gz.sha256

log() { printf 'pilgrims-pull: %s\n' "$*"; }

# https only, for the request and every redirect, unless the tests ask for http.
if [ "${PILGRIMS_ALLOW_HTTP:-}" = "1" ]; then
  PROTO=(--proto '=http,https' --proto-redir '=http,https')
else
  PROTO=(--proto '=https' --proto-redir '=https')
fi

mkdir -p "$ROOT/releases" "$ROOT/failed" "$ROOT/own-assets"

# One run at a time. A second run that finds the lock held is not an error.
exec 9>"$ROOT/.lock"
if ! flock -n 9; then
  log "busy"
  exit 0
fi

shopt -s nullglob
# Leftovers from an interrupted run.
for leftover in "$ROOT"/releases/*.partial "$ROOT"/.incoming.*; do
  rm -rf -- "$leftover"
done
shopt -u nullglob

work="$(mktemp -d "$ROOT/.incoming.XXXXXX")"
trap 'rm -rf -- "$work"' EXIT

read_link_sha() {
  # Prints the release sha `current` points at, or nothing.
  if [ -L "$ROOT/current" ]; then
    basename -- "$(readlink "$ROOT/current")"
  fi
}

flip() {
  # Point `current` at releases/<sha> with one rename, so readers see a whole release.
  # The target is relative: the web container sees this tree at another absolute path.
  ln -sfn "releases/$1" "$ROOT/current.new"
  mv -Tf "$ROOT/current.new" "$ROOT/current"
}

# A name from an assets/ folder is only ever listed or copied when it is plain.
asset_name_ok() {
  [[ "$1" =~ ^[A-Za-z0-9._-]+$ ]] && [[ "$1" != .* ]]
}

reject() {
  # $1 = sha or id, $2 = reason
  log "rejected $1: $2"
  exit 3
}

# ---- d. probe release.txt -------------------------------------------------------
probe_out="$(curl -sS -L --max-time 30 --max-filesize 1024 "${PROTO[@]}" -w $'\n%{http_code}' "$RELEASE_URL/release.txt" 2>/dev/null)" || true
status="${probe_out##*$'\n'}"
body="${probe_out%$'\n'*}"
if [ "$status" = "404" ]; then
  log "no release yet"
  exit 0
fi
if [ "$status" != "200" ]; then
  log "could not read release.txt (HTTP status '${status:-none}')"
  exit 5
fi
first_line="${body%%$'\n'*}"
sha="$(printf '%s' "$first_line" | tr -d '[:space:]')"
if ! [[ "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  shown="$(printf '%s' "$sha" | tr -cd '[:print:]' | cut -c1-80)"
  reject "$shown" "release id is not 40 lowercase hex characters"
fi

# ---- e. anything new? -----------------------------------------------------------
cur="$(read_link_sha)"
if [ "$sha" = "$cur" ] || [ -e "$ROOT/failed/$sha" ]; then
  log "nothing new"
  exit 0
fi

# ---- f. an earlier run may have stopped after unpacking -------------------------
unpacked=0
if [ -d "$ROOT/releases/$sha" ]; then
  if [ -f "$ROOT/releases/$sha/release.txt" ] \
    && [ "$(tr -d '[:space:]' < "$ROOT/releases/$sha/release.txt")" = "$sha" ]; then
    unpacked=1
  else
    rm -rf -- "$ROOT/releases/$sha" "$ROOT/own-assets/$sha"
  fi
fi

if [ "$unpacked" -eq 0 ]; then
  # ---- g. download and check the checksum -------------------------------------
  for name in "$ARCHIVE" "$SUMS"; do
    if ! curl -fsSL --max-time 300 --max-filesize 209715200 "${PROTO[@]}" -o "$work/$name" "$RELEASE_URL/$name" 2>/dev/null; then
      reject "$sha" "could not download $name"
    fi
  done
  mapfile -t sum_lines < "$work/$SUMS"
  if [ "${#sum_lines[@]}" -ne 1 ] || ! [[ "${sum_lines[0]}" =~ ^[0-9a-f]{64}\ \ pilgrims-site\.tar\.gz$ ]]; then
    reject "$sha" "$SUMS must be one line naming $ARCHIVE"
  fi
  if ! (cd "$work" && sha256sum -c "$SUMS" > /dev/null 2>&1); then
    reject "$sha" "checksum does not match"
  fi

  # ---- h. check the listing, then extract ------------------------------------
  # A corrupt archive lists as nothing, which the next check rejects.
  mapfile -t names < <(tar -tzf "$work/$ARCHIVE" 2> /dev/null)
  mapfile -t types < <(tar -tvzf "$work/$ARCHIVE" 2> /dev/null)
  if [ "${#names[@]}" -eq 0 ] || [ "${#names[@]}" -ne "${#types[@]}" ]; then
    reject "$sha" "archive listing is empty or ambiguous"
  fi
  for entry in "${types[@]}"; do
    case "${entry:0:1}" in
      -|d) ;;
      *) reject "$sha" "archive holds an entry that is not a plain file or folder" ;;
    esac
  done
  for entry in "${names[@]}"; do
    case "$entry" in
      /*) reject "$sha" "archive holds an absolute path" ;;
    esac
    case "/$entry/" in
      */../*) reject "$sha" "archive holds a '..' path component" ;;
    esac
  done

  partial="$ROOT/releases/$sha.partial"
  rm -rf -- "$partial"
  mkdir "$partial"
  if ! tar -xzf "$work/$ARCHIVE" -C "$partial" --no-same-owner --no-same-permissions 2>/dev/null; then
    rm -rf -- "$partial"
    reject "$sha" "archive could not be extracted"
  fi
  chmod -R u+rwX,go+rX "$partial"
  for need in index.html sw.js manifest.webmanifest release.txt; do
    if [ ! -f "$partial/$need" ]; then
      rm -rf -- "$partial"
      reject "$sha" "archive has no $need"
    fi
  done
  if [ "$(tr -d '[:space:]' < "$partial/release.txt")" != "$sha" ]; then
    rm -rf -- "$partial"
    reject "$sha" "release.txt inside the archive names another release"
  fi

  # ---- D-24: list this release's own assets, then carry the previous release's ----
  # Both happen before the rename, so a folder under releases/<sha> always has its list and
  # its carried files.
  list_tmp="$ROOT/own-assets/$sha.tmp"
  : > "$list_tmp"
  if [ -d "$partial/assets" ]; then
    while IFS= read -r asset; do
      if asset_name_ok "$asset"; then
        printf '%s\n' "$asset" >> "$list_tmp"
      else
        log "asset not listed for carrying (unusual name): $(printf '%s' "$asset" | tr -cd '[:print:]' | cut -c1-80)"
      fi
    done < <(find "$partial/assets" -maxdepth 1 -type f -printf '%f\n' | LC_ALL=C sort)
  fi
  mv -f "$list_tmp" "$ROOT/own-assets/$sha"

  # Only the previous release's OWN list is read, never the whole of its assets/ folder, so
  # what it carried is not passed on and no release holds more than two builds' assets.
  carry_from="$(read_link_sha)"
  if [ -n "$carry_from" ]; then
    if [ ! -f "$ROOT/own-assets/$carry_from" ]; then
      log "no asset list for $carry_from, nothing carried"
    else
      carried=0
      while IFS= read -r asset || [ -n "$asset" ]; do
        asset_name_ok "$asset" || continue
        src="$ROOT/releases/$carry_from/assets/$asset"
        dst="$partial/assets/$asset"
        # Never replace a file of the new release; copy regular files only.
        if [ -f "$src" ] && [ ! -L "$src" ] && [ ! -e "$dst" ] && [ ! -L "$dst" ]; then
          if ! { mkdir -p "$partial/assets" && cp -- "$src" "$dst"; }; then
            rm -rf -- "$partial" "$ROOT/own-assets/$sha"
            reject "$sha" "could not carry previous assets"
          fi
          carried=$((carried + 1))
        fi
      done < "$ROOT/own-assets/$carry_from"
      log "carried $carried assets from $carry_from"
    fi
  fi

  mv -T "$partial" "$ROOT/releases/$sha"
  touch "$ROOT/releases/$sha"
fi

# ---- i. switch ------------------------------------------------------------------
prev_sha="$(read_link_sha)"
flip "$sha"

# ---- j. smoke check through the real front door ---------------------------------
RESOLVE_ARGS=()
if [ -n "$SMOKE_RESOLVE" ]; then
  RESOLVE_ARGS=(--resolve "$SMOKE_RESOLVE")
fi

smoke_fetch() {
  # $1 = path under the site ("" for the front page); body goes to $work/smoke.body
  curl -fsS --max-time 10 "${PROTO[@]}" "${RESOLVE_ARGS[@]}" -o "$work/smoke.body" \
    "$SMOKE_URL/$1?cb=$sha" 2> /dev/null
}

smoke_once() {
  smoke_fetch "" || return 1
  grep -q 'assets/index-' "$work/smoke.body" || return 1
  local f
  for f in sw.js manifest.webmanifest pwa-192x192.png pwa-512x512.png \
    maskable-icon-512x512.png apple-touch-icon-180x180.png favicon.svg; do
    smoke_fetch "$f" || return 1
  done
  smoke_fetch release.txt || return 1
  [ "$(tr -d '[:space:]' < "$work/smoke.body")" = "$sha" ] || return 1
}

smoke_ok=0
tries=0
while [ "$tries" -lt "$SMOKE_TRIES" ]; do
  tries=$((tries + 1))
  if smoke_once; then
    smoke_ok=1
    break
  fi
  if [ "$tries" -lt "$SMOKE_TRIES" ]; then
    sleep "$SMOKE_SLEEP"
  fi
done

# ---- k. smoke passed: prune, keeping the newest KEEP ----------------------------
if [ "$smoke_ok" -eq 1 ]; then
  log "switched to $sha"
  mapfile -t newest_first < <(cd "$ROOT/releases" && ls -1dt -- */ 2> /dev/null || true)
  count=0
  for dir in "${newest_first[@]}"; do
    dir="${dir%/}"
    case "$dir" in *.partial) continue ;; esac
    count=$((count + 1))
    if [ "$count" -le "$KEEP" ] || [ "$dir" = "$sha" ] || [ "$dir" = "$prev_sha" ]; then
      continue
    fi
    rm -rf -- "$ROOT/releases/$dir" "$ROOT/own-assets/$dir"
  done
  # A list is whole or absent: drop any list whose release folder is gone, and temp files.
  shopt -s nullglob
  for list in "$ROOT"/own-assets/*; do
    list_name="${list##*/}"
    case "$list_name" in
      *.tmp) rm -f -- "$list" ;;
      *) [ -d "$ROOT/releases/$list_name" ] || rm -f -- "$list" ;;
    esac
  done
  shopt -u nullglob
  exit 0
fi

# ---- l. smoke failed -------------------------------------------------------------
if [ -n "$prev_sha" ] && [ -d "$ROOT/releases/$prev_sha" ]; then
  flip "$prev_sha"
  log "smoke failed for $sha, rolled back to $prev_sha"
else
  log "smoke failed for $sha, no previous release to roll back to"
fi
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$ROOT/failed/$sha"
exit 4

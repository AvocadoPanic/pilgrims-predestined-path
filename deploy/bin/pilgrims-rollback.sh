#!/usr/bin/env bash
# One-command manual rollback.
#
# Usage: pilgrims-rollback.sh [<sha>]
#
# Points `current` at <sha> (a release folder that exists), or with no argument at the newest
# release folder by modification time that is not the current one and not marked failed. It
# writes failed/<the sha it left>, so the timer does not install that release again.
#
# Exit 0 rolled back, 1 nothing to roll back to or bad input.
set -euo pipefail
umask 022

ROOT="${PILGRIMS_ROOT:-/opt/519green-site/html/pilgrims}"

log() { printf 'pilgrims-rollback: %s\n' "$*"; }

mkdir -p "$ROOT/releases" "$ROOT/failed"

# The same lock the pull script takes, so the two cannot switch at once.
exec 9>"$ROOT/.lock"
if ! flock -w 30 9; then
  log "busy"
  exit 1
fi

cur=""
if [ -L "$ROOT/current" ]; then
  cur="$(basename -- "$(readlink "$ROOT/current")")"
fi

target="${1:-}"
if [ -n "$target" ]; then
  if ! [[ "$target" =~ ^[0-9a-f]{40}$ ]]; then
    log "release id must be 40 lowercase hex characters"
    exit 1
  fi
  if [ ! -d "$ROOT/releases/$target" ]; then
    log "no release folder for $target"
    exit 1
  fi
  if [ "$target" = "$cur" ]; then
    log "$target is already current"
    exit 1
  fi
else
  mapfile -t newest_first < <(cd "$ROOT/releases" && ls -1dt -- */ 2> /dev/null || true)
  for dir in "${newest_first[@]}"; do
    dir="${dir%/}"
    case "$dir" in *.partial) continue ;; esac
    if [ "$dir" = "$cur" ] || [ -e "$ROOT/failed/$dir" ]; then
      continue
    fi
    target="$dir"
    break
  done
  if [ -z "$target" ]; then
    log "no earlier release to roll back to"
    exit 1
  fi
fi

if [ -n "$cur" ]; then
  date -u +"%Y-%m-%dT%H:%M:%SZ" > "$ROOT/failed/$cur"
fi
ln -sfn "releases/$target" "$ROOT/current.new"
mv -Tf "$ROOT/current.new" "$ROOT/current"
log "rolled back from ${cur:-nothing} to $target"

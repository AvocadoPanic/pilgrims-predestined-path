#!/usr/bin/env bash
# Exercises deploy/bin/pilgrims-pull.sh against local fixture servers.
#
# Run from anywhere: bash deploy/test/pull-test.sh   (WSL bash on Windows; plain bash on Linux and CI)
#   --dist <folder>   run one extra case, real-dist: package that folder (a real build output)
#                     and require the pull script to switch to it with a passing smoke list.
#
# Prints "PASS <case>" or "FAIL <case>: <why>" per case, then PULL-TEST OK (exit 0) or PULL-TEST FAIL (exit 1).
# The release server serves <tmp>/srv, the "web server" serves whatever PILGRIMS_ROOT the current case uses.
set -u

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PULL="$REPO/deploy/bin/pilgrims-pull.sh"
PACKAGE="$REPO/deploy/bin/package-release.sh"

TMP="$(mktemp -d)"
SRV="$TMP/srv"
mkdir -p "$SRV"
PIDS=()

cleanup() {
  local pid
  for pid in "${PIDS[@]:-}"; do
    [ -n "$pid" ] && kill "$pid" 2> /dev/null
  done
  rm -rf "$TMP"
}
trap cleanup EXIT

DIST_FOLDER=""
if [ "${1:-}" = "--dist" ]; then
  DIST_FOLDER="${2:-}"
  if [ ! -d "$DIST_FOLDER" ]; then
    echo "FAIL real-dist: --dist needs a folder"
    echo "PULL-TEST FAIL"
    exit 1
  fi
fi

# ---- fixture servers ---------------------------------------------------------------
# A tiny static server. The folder it serves is read from a pointer file on every
# request, so a case can switch PILGRIMS_ROOT without restarting it.
start_server() { # $1 pointer file, $2 port file, $3 request log
  python3 - "$1" "$2" "$3" << 'PY' > /dev/null 2>&1 &
import http.server, socketserver, sys

ptr, portfile, logfile = sys.argv[1], sys.argv[2], sys.argv[3]

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=open(ptr).read().strip(), **k)
    def log_message(self, fmt, *args):
        with open(logfile, "a") as f:
            f.write(self.path + "\n")

class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

with Server(("127.0.0.1", 0), Handler) as s:
    with open(portfile, "w") as f:
        f.write(str(s.server_address[1]))
    s.serve_forever()
PY
  PIDS+=("$!")
}

wait_port() { # $1 port file
  local i
  for i in $(seq 1 100); do
    [ -s "$1" ] && return 0
    sleep 0.1
  done
  return 1
}

printf '%s' "$SRV" > "$TMP/srv.ptr"
printf '%s' "$TMP" > "$TMP/web.ptr"
start_server "$TMP/srv.ptr" "$TMP/p1" "$TMP/srv.log"
start_server "$TMP/web.ptr" "$TMP/p2" "$TMP/web.log"
if ! wait_port "$TMP/p1" || ! wait_port "$TMP/p2"; then
  echo "FAIL setup: fixture servers did not start"
  echo "PULL-TEST FAIL"
  exit 1
fi
P1="$(cat "$TMP/p1")"
P2="$(cat "$TMP/p2")"
RELEASE_URL="http://127.0.0.1:$P1/latest/download"
SMOKE_OK="http://127.0.0.1:$P2/current"
SMOKE_BAD="http://127.0.0.1:1/current"

# ---- helpers -----------------------------------------------------------------------
rep() { printf "%${2}s" '' | tr ' ' "$1"; } # rep a 40 -> forty a's
SHA_A="$(rep a 40)"
SHA_B="$(rep b 40)"
SHA_C="$(rep c 40)"
SHA_D="$(rep d 40)"
SHA_E="$(rep e 40)"
SHA_F="$(rep f 40)"

N=0
ROOT=""
new_root() {
  N=$((N + 1))
  ROOT="$TMP/root-$N"
  mkdir -p "$ROOT"
  printf '%s' "$ROOT" > "$TMP/web.ptr"
}

reset_srv() {
  rm -rf "$SRV/latest"
  mkdir -p "$SRV/latest/download"
  : > "$TMP/srv.log"
}

make_dist() { # $1 folder
  local d="$1"
  rm -rf "$d"
  mkdir -p "$d/assets"
  printf '<!doctype html><title>fixture</title><script type="module" src="/assets/index-abc12345.js"></script>\n' > "$d/index.html"
  printf 'console.log("index");\n' > "$d/assets/index-abc12345.js"
  printf 'self.addEventListener("fetch",function(){});\n' > "$d/sw.js"
  printf '{"name":"fixture","start_url":"/"}\n' > "$d/manifest.webmanifest"
  local png
  for png in pwa-192x192.png pwa-512x512.png maskable-icon-512x512.png apple-touch-icon-180x180.png; do
    printf 'png\n' > "$d/$png"
  done
  printf '<svg xmlns="http://www.w3.org/2000/svg"/>\n' > "$d/favicon.svg"
}

publish() { # $1 sha: package a fixture build the way CI does and publish it as the latest release
  reset_srv
  make_dist "$TMP/dist-$1"
  bash "$PACKAGE" "$1" "$TMP/dist-$1" "$SRV/latest/download" > /dev/null
}

run_pull() { # extra VAR=value arguments override the defaults
  OUT="$(env PILGRIMS_ROOT="$ROOT" PILGRIMS_RELEASE_URL="$RELEASE_URL" PILGRIMS_SMOKE_URL="$SMOKE_OK" \
    PILGRIMS_SMOKE_RESOLVE= PILGRIMS_ALLOW_HTTP=1 PILGRIMS_SMOKE_TRIES=2 PILGRIMS_SMOKE_SLEEP=0 \
    "$@" bash "$PULL" 2>&1)" && RC=0 || RC=$?
}

link_target() { readlink "$ROOT/current" 2> /dev/null || true; }

run_rollback() { # optional sha argument
  OUT="$(env PILGRIMS_ROOT="$ROOT" bash "$REPO/deploy/bin/pilgrims-rollback.sh" "$@" 2>&1)" && RC=0 || RC=$?
}

baseline() { # a first release A is live; most cases build on it
  new_root
  publish "$SHA_A"
  run_pull
  [ "$RC" = 0 ] || fail "baseline release A did not deploy: $OUT"
}

stage_inner() { # $1 sha written into the staged build's release.txt
  make_dist "$TMP/inner"
  printf '%s\n' "$1" > "$TMP/inner/release.txt"
}

publish_archive() { # $1 archive, $2 sha the outer release.txt announces
  reset_srv
  cp "$1" "$SRV/latest/download/pilgrims-site.tar.gz"
  (cd "$SRV/latest/download" && sha256sum pilgrims-site.tar.gz > pilgrims-site.tar.gz.sha256)
  printf '%s\n' "$2" > "$SRV/latest/download/release.txt"
}

hold_lock() { # holds the pull lock until killed; sets HOLDER
  rm -f "$TMP/held"
  python3 - "$ROOT/.lock" "$TMP/held" << 'PY' > /dev/null 2>&1 &
import fcntl, sys, time
f = open(sys.argv[1], "w")
fcntl.flock(f, fcntl.LOCK_EX)
open(sys.argv[2], "w").write("held")
time.sleep(120)
PY
  HOLDER=$!
  PIDS+=("$HOLDER")
  local i
  for i in $(seq 1 100); do
    [ -e "$TMP/held" ] && return 0
    sleep 0.1
  done
  fail "could not hold the lock"
}

FAIL_MSG=""
fail() { FAIL_MSG="$FAIL_MSG$*; "; }
expect_eq() { [ "$1" = "$2" ] || fail "$3: expected '$2', got '$1'"; }
expect_rc() { [ "$RC" = "$1" ] || fail "exit code: expected $1, got $RC"; }
expect_out() { case "$OUT" in *"$1"*) ;; *) fail "output lacks '$1'" ;; esac; }
expect_exists() { [ -e "$1" ] || fail "missing: ${1#"$TMP"/}"; }
expect_absent() { [ ! -e "$1" ] || fail "should not exist: ${1#"$TMP"/}"; }

CASES_RUN=0
FAILS=0
run_case() {
  local name="$1"
  FAIL_MSG=""
  OUT=""
  RC=0
  "case_${name//-/_}"
  CASES_RUN=$((CASES_RUN + 1))
  if [ -z "$FAIL_MSG" ]; then
    echo "PASS $name"
  else
    FAILS=$((FAILS + 1))
    echo "FAIL $name: $FAIL_MSG"
    printf '%s\n' "$OUT" | tail -n 6 | while IFS= read -r line; do echo "  | $line"; done
  fi
}

# ---- cases: task 1 -----------------------------------------------------------------
case_no_release_yet() {
  new_root
  reset_srv
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: no release yet"
  expect_absent "$ROOT/current"
}

case_happy_path() {
  new_root
  publish "$SHA_A"
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: switched to $SHA_A"
  expect_exists "$ROOT/releases/$SHA_A"
  expect_eq "$(tr -d '[:space:]' < "$ROOT/current/release.txt" 2> /dev/null)" "$SHA_A" "current/release.txt"
}

case_relative_link() {
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_no_op_same_release() {
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: nothing new"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_real_dist() {
  new_root
  reset_srv
  cp -R "$DIST_FOLDER" "$TMP/real-dist"
  bash "$PACKAGE" "$(rep c 40)" "$TMP/real-dist" "$SRV/latest/download" > /dev/null || fail "package-release failed"
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: switched to $(rep c 40)"
}

# ---- cases: task 2 -----------------------------------------------------------------
case_bad_release_id() {
  baseline
  local bad
  for bad in 'not-a-sha' '' 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' "${SHA_B}0"; do
    : > "$TMP/srv.log"
    printf '%s\n' "$bad" > "$SRV/latest/download/release.txt"
    run_pull
    expect_rc 3
    expect_out "pilgrims-pull: rejected "
    if grep -q 'pilgrims-site' "$TMP/srv.log"; then fail "downloaded something for release id '$bad'"; fi
    expect_eq "$(link_target)" "releases/$SHA_A" "readlink current after id '$bad'"
  done
}

case_checksum_mismatch() {
  baseline
  publish "$SHA_B"
  printf '%s  pilgrims-site.tar.gz\n' "$(rep 0 64)" > "$SRV/latest/download/pilgrims-site.tar.gz.sha256"
  run_pull
  expect_rc 3
  expect_out "checksum does not match"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_sha256_file_names_other() {
  baseline
  publish "$SHA_B"
  local sum
  sum="$(sha256sum "$SRV/latest/download/pilgrims-site.tar.gz" | cut -d' ' -f1)"
  printf '%s  other.tar.gz\n' "$sum" > "$SRV/latest/download/pilgrims-site.tar.gz.sha256"
  run_pull
  expect_rc 3
  expect_out "must be one line naming"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_tar_traversal() {
  baseline
  stage_inner "$SHA_B"
  printf 'pwn\n' > "$TMP/pwn.txt"
  (cd "$TMP/inner" && tar -P -czf "$TMP/evil.tgz" . ../pwn.txt)
  publish_archive "$TMP/evil.tgz" "$SHA_B"
  run_pull
  expect_rc 3
  expect_out "'..' path component"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_absent "$ROOT/releases/pwn.txt"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_tar_absolute() {
  baseline
  stage_inner "$SHA_B"
  mkdir -p "$TMP/abs"
  printf 'original\n' > "$TMP/abs/pwn2.txt"
  tar -P -czf "$TMP/evil.tgz" -C "$TMP/inner" . "$TMP/abs/pwn2.txt"
  publish_archive "$TMP/evil.tgz" "$SHA_B"
  run_pull
  expect_rc 3
  expect_out "absolute path"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_eq "$(cat "$TMP/abs/pwn2.txt")" "original" "absolute target file"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_tar_symlink() {
  baseline
  stage_inner "$SHA_B"
  ln -s index.html "$TMP/inner/link.html"
  tar -czf "$TMP/evil.tgz" -C "$TMP/inner" .
  publish_archive "$TMP/evil.tgz" "$SHA_B"
  run_pull
  expect_rc 3
  expect_out "not a plain file or folder"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_missing_required_file() {
  baseline
  stage_inner "$SHA_B"
  rm "$TMP/inner/sw.js"
  tar -czf "$TMP/bad.tgz" -C "$TMP/inner" .
  publish_archive "$TMP/bad.tgz" "$SHA_B"
  run_pull
  expect_rc 3
  expect_out "has no sw.js"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_absent "$ROOT/releases/$SHA_B.partial"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_embedded_id_mismatch() {
  baseline
  stage_inner "$SHA_C"
  tar -czf "$TMP/bad.tgz" -C "$TMP/inner" .
  publish_archive "$TMP/bad.tgz" "$SHA_B"
  run_pull
  expect_rc 3
  expect_out "names another release"
  expect_out "rejected $SHA_B"
  expect_absent "$ROOT/releases/$SHA_B"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_smoke_fail_rollback() {
  baseline
  publish "$SHA_B"
  run_pull PILGRIMS_SMOKE_URL="$SMOKE_BAD"
  expect_rc 4
  expect_out "pilgrims-pull: smoke failed for $SHA_B, rolled back to $SHA_A"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
  expect_exists "$ROOT/failed/$SHA_B"
}

case_failed_marker_holds() {
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: nothing new"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
}

case_newer_release_after_failure() {
  publish "$SHA_C"
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: switched to $SHA_C"
  expect_eq "$(link_target)" "releases/$SHA_C" "readlink current"
}

case_first_release_smoke_fail() {
  new_root
  publish "$SHA_A"
  run_pull PILGRIMS_SMOKE_URL="$SMOKE_BAD"
  expect_rc 4
  expect_out "pilgrims-pull: smoke failed for $SHA_A, no previous release to roll back to"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
  expect_exists "$ROOT/failed/$SHA_A"
}

case_prune_keeps_3() {
  new_root
  local sha
  for sha in "$SHA_A" "$SHA_B" "$SHA_C" "$SHA_D" "$SHA_E"; do
    publish "$sha"
    run_pull
    expect_rc 0
  done
  expect_eq "$(ls -1 "$ROOT/releases" | wc -l | tr -d ' ')" "3" "release folders left"
  expect_eq "$(link_target)" "releases/$SHA_E" "readlink current"
  expect_exists "$ROOT/releases/$SHA_E"
  expect_exists "$ROOT/releases/$SHA_D"
}

case_busy_lock() {
  new_root
  publish "$SHA_A"
  hold_lock
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: busy"
  expect_absent "$ROOT/current"
  kill "$HOLDER" 2> /dev/null
  wait "$HOLDER" 2> /dev/null
  run_pull
  expect_rc 0
  expect_out "pilgrims-pull: switched to $SHA_A"
}

case_leftover_partial_cleaned() {
  new_root
  mkdir -p "$ROOT/releases/$SHA_F.partial" "$ROOT/.incoming.stale"
  printf 'x\n' > "$ROOT/releases/$SHA_F.partial/junk"
  printf 'x\n' > "$ROOT/.incoming.stale/junk"
  publish "$SHA_A"
  run_pull
  expect_rc 0
  expect_absent "$ROOT/releases/$SHA_F.partial"
  expect_absent "$ROOT/.incoming.stale"
}

case_manual_rollback() {
  new_root
  publish "$SHA_A"
  run_pull
  publish "$SHA_B"
  run_pull
  run_rollback
  expect_rc 0
  expect_out "pilgrims-rollback: rolled back from $SHA_B to $SHA_A"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
  expect_exists "$ROOT/failed/$SHA_B"
  # With one release only there is nothing to roll back to.
  new_root
  publish "$SHA_A"
  run_pull
  run_rollback
  expect_rc 1
  expect_out "pilgrims-rollback: no earlier release to roll back to"
  expect_eq "$(link_target)" "releases/$SHA_A" "readlink current"
  expect_absent "$ROOT/failed/$SHA_A"
}

# ---- run -----------------------------------------------------------------------------
CASE_LIST=(
  no-release-yet
  happy-path
  relative-link
  no-op-same-release
  bad-release-id
  checksum-mismatch
  sha256-file-names-other
  tar-traversal
  tar-absolute
  tar-symlink
  missing-required-file
  embedded-id-mismatch
  smoke-fail-rollback
  failed-marker-holds
  newer-release-after-failure
  first-release-smoke-fail
  prune-keeps-3
  busy-lock
  leftover-partial-cleaned
  manual-rollback
)

if [ -n "$DIST_FOLDER" ]; then
  run_case real-dist
else
  for c in "${CASE_LIST[@]}"; do
    run_case "$c"
  done
fi

if [ "$FAILS" -eq 0 ] && [ "$CASES_RUN" -gt 0 ]; then
  echo "PULL-TEST OK"
  exit 0
fi
echo "PULL-TEST FAIL"
exit 1

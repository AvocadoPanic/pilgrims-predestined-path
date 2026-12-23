#!/usr/bin/env bash
# Package a built dist folder the way the release job in CI does.
#
# Usage: package-release.sh <sha> <dist-dir> <out-dir>
#
# Writes <dist-dir>/release.txt (the sha and a newline), then in <out-dir>:
#   release.txt                    a copy of that file (the cheap "anything new?" probe)
#   pilgrims-site.tar.gz           the dist folder, reproducible order, owner 0
#   pilgrims-site.tar.gz.sha256    sha256sum output run inside <out-dir>, so it names the bare file
#
# Exit 2 on bad input.
set -euo pipefail

usage() {
  echo "usage: package-release.sh <sha> <dist-dir> <out-dir>" >&2
  exit 2
}

[ "$#" -eq 3 ] || usage
sha="$1"
dist="$2"
out="$3"

if ! [[ "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "package-release: sha must be 40 lowercase hex characters" >&2
  exit 2
fi
if [ ! -d "$dist" ]; then
  echo "package-release: no dist folder at $dist" >&2
  exit 2
fi
for f in index.html sw.js manifest.webmanifest; do
  if [ ! -f "$dist/$f" ]; then
    echo "package-release: $dist has no $f" >&2
    exit 2
  fi
done
# A symlink inside the build would ship as a symlink, and the server refuses those.
if [ -n "$(find "$dist" -type l -print -quit)" ]; then
  echo "package-release: $dist holds a symlink" >&2
  exit 2
fi

mkdir -p "$out"
out="$(cd "$out" && pwd)"
dist="$(cd "$dist" && pwd)"

printf '%s\n' "$sha" > "$dist/release.txt"
cp "$dist/release.txt" "$out/release.txt"
tar --sort=name --owner=0 --group=0 --numeric-owner -czf "$out/pilgrims-site.tar.gz" -C "$dist" .
(cd "$out" && sha256sum pilgrims-site.tar.gz > pilgrims-site.tar.gz.sha256)
echo "package-release: packaged $sha into $out"

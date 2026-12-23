#!/usr/bin/env bash
# Read-only per-site status snapshot of the shared nginx on broadside (phase 08, plan 05).
#
# Prints one line per server_name found in the nginx config, except "_" and
# pilgrims.519green.net:
#   BASELINE <name> <http status> <https status>
# Statuses come from curl against this host's own ports 80 and 443 (--resolve to
# 127.0.0.1), with certificate verification on. The script writes nothing.
#
# Run it on broadside over ssh, before and after every nginx change; the two
# outputs must be equal:
#   ssh james@10.150.0.20 'bash -s' < deploy/bin/vhost-baseline.sh
# An optional first argument names a different config file:
#   ssh james@10.150.0.20 'bash -s -- /path/to/nginx.conf' < deploy/bin/vhost-baseline.sh
set -euo pipefail

CONF="${1:-/opt/519green-site/nginx.conf}"

if [ ! -r "$CONF" ]; then
  echo "vhost-baseline: cannot read $CONF" >&2
  exit 2
fi

# Every word after "server_name" on a non-comment line, minus the trailing ";".
names=$(
  grep -E '^[[:space:]]*server_name[[:space:]]' "$CONF" \
    | sed -E 's/^[[:space:]]*server_name[[:space:]]+//; s/;.*$//' \
    | tr -s '[:space:]' '\n' \
    | grep -vE '^(_|pilgrims\.519green\.net)?$' \
    | sort -u
)

status() {
  # $1 scheme, $2 port, $3 name
  curl -s -o /dev/null -w '%{http_code}' --max-time 10 \
    --resolve "$3:$2:127.0.0.1" "$1://$3/" || true
}

for name in $names; do
  http=$(status http 80 "$name")
  https=$(status https 443 "$name")
  echo "BASELINE $name ${http:-000} ${https:-000}"
done

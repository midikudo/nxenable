#!/usr/bin/env bash
set -euo pipefail
umask 077
app=$(cd -- "${1:?Usage: bash rollback-r15a.sh /absolute/app/root}" && pwd -P)
release="$app/exnable-r15a"
[[ -f "$app/server.js" && ! -L "$app/server.js" && -f "$release/previous-server.js" && -f "$release/server.js.next" && -f "$app/exnable-r14a/runtime/server.js" ]] || { echo 'STOP: rollback prerequisites missing'; exit 1; }
cmp -s "$app/server.js" "$release/server.js.next" || { echo 'STOP: active startup differs from R1.5A'; exit 1; }
grep -Fxq "require('./exnable-r14a/runtime/server.js');" "$release/previous-server.js" || { echo 'STOP: previous startup invalid'; exit 1; }
startup=$(mktemp "$app/.rollback-r15a.XXXXXX")
trap 'rm -f -- "$startup"' EXIT
cp -- "$release/previous-server.js" "$startup"
chmod 644 "$startup"
node --check < "$startup"
mv -Tf -- "$startup" "$app/server.js"
echo 'EXNABLE_R14A_STARTUP_RESTORED'
echo 'Restart EXNABLE.COM only in cPanel; keep existing settings and database intact.'

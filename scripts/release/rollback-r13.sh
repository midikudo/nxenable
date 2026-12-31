#!/usr/bin/env bash
set -euo pipefail
umask 077
app=$(cd -- "${1:?Usage: bash rollback-r13.sh /absolute/app/root}" && pwd -P)
release="$app/exnable-r13"
[[ -f "$app/server.js" && ! -L "$app/server.js" && -f "$release/previous-server.js" && -f "$release/server.js.next" && -f "$app/exnable-r121/runtime/server.js" ]] || { echo 'STOP: rollback prerequisites missing'; exit 1; }
cmp -s "$app/server.js" "$release/server.js.next" || { echo 'STOP: active startup differs from R1.3'; exit 1; }
grep -Fxq "require('./exnable-r121/runtime/server.js');" "$release/previous-server.js" || { echo 'STOP: previous startup invalid'; exit 1; }
startup=$(mktemp "$app/.rollback-r13.XXXXXX")
trap 'rm -f -- "$startup"' EXIT
cp -- "$release/previous-server.js" "$startup"
chmod 644 "$startup"
node --check < "$startup"
mv -Tf -- "$startup" "$app/server.js"
echo 'EXNABLE_R121_STARTUP_RESTORED'
echo 'Restart EXNABLE.COM only in cPanel; leave the additive database table intact.'

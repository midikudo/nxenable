#!/usr/bin/env bash
# Run from an extracted, checksum-verified R1.3 directory. No database or restart actions.
set -euo pipefail
umask 077
release=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
app=$(cd -- "${1:?Usage: bash install-r13.sh /absolute/app/root --migration-verified}" && pwd -P)
[[ "${2:-}" == --migration-verified ]] || { echo 'STOP: apply and verify R1.3B SQL first.'; exit 1; }
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'STOP: Linux x86_64 required'; exit 1; }
[[ "$(node -p 'process.versions.node.split(".")[0]')" == 24 ]] || { echo 'STOP: activate existing Node 24 environment'; exit 1; }
[[ "$app" != "$release" && -f "$app/server.js" && ! -L "$app/server.js" && -f "$app/exnable-r121/runtime/server.js" ]] || { echo 'STOP: expected R1.2.1 app not found'; exit 1; }
grep -Fxq "require('./exnable-r121/runtime/server.js');" "$app/server.js" || { echo 'STOP: current startup is not the expected R1.2.1 shim'; exit 1; }
[[ ! -e "$app/exnable-r13" && ! -L "$app/exnable-r13" ]] || { echo 'STOP: release directory already exists'; exit 1; }
(cd "$release" && sha256sum -c --quiet SHA256SUMS)
echo 'CHECKSUM_PASS'
stage=$(mktemp -d "$app/.exnable-r13.XXXXXX")
startup=$(mktemp "$app/.server-r13.XXXXXX")
cleanup(){ [[ ! -d "$stage" ]] || rm -rf -- "$stage"; [[ ! -f "$startup" ]] || rm -f -- "$startup"; }
trap cleanup EXIT
cp -a -- "$release/runtime" "$stage/runtime"
cp -- "$app/server.js" "$stage/previous-server.js"
cp -- "$release/server.js.next" "$stage/server.js.next"
cp -- "$release/rollback-r13.sh" "$stage/rollback-r13.sh"
cp -- "$release/RELEASE.txt" "$stage/RELEASE.txt"
cp -- "$release/server.js.next" "$startup"
chmod 644 "$startup"
node --check < "$startup"
mv -T -- "$stage" "$app/exnable-r13"
# Retain the previous startup and both runtimes. No changes to node_modules symlink or environment.
mv -Tf -- "$startup" "$app/server.js"
echo 'EXNABLE_R13_STARTUP_SWITCHED'
echo 'Now restart EXNABLE.COM only in cPanel; visit and verify website/admin.'

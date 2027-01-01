#!/usr/bin/env bash
# Run from an extracted, checksum-verified R1.5A directory. No database or restart actions.
set -euo pipefail
umask 077
[[ "${2:-}" == --crm-migration-verified ]] || { echo "STOP: run migration and verify CRM database first; pass --crm-migration-verified only after verification"; exit 1; }
release=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
app=$(cd -- "${1:?Usage: bash install-r15a.sh /absolute/app/root}" && pwd -P)
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'STOP: Linux x86_64 required'; exit 1; }
[[ "$(node -p 'process.versions.node.split(".")[0]')" == 24 ]] || { echo 'STOP: activate existing Node 24 environment'; exit 1; }
[[ "$app" != "$release" && -f "$app/server.js" && ! -L "$app/server.js" && -f "$app/exnable-r14a/runtime/server.js" ]] || { echo 'STOP: expected R1.4A app not found'; exit 1; }
grep -Fxq "require('./exnable-r14a/runtime/server.js');" "$app/server.js" || { echo 'STOP: current startup is not the expected R1.4A shim'; exit 1; }
[[ ! -e "$app/exnable-r15a" && ! -L "$app/exnable-r15a" ]] || { echo 'STOP: release directory already exists'; exit 1; }
(cd "$release" && sha256sum -c --quiet SHA256SUMS)
echo 'CHECKSUM_PASS'
stage=$(mktemp -d "$app/.exnable-r15a.XXXXXX")
startup=$(mktemp "$app/.server-r15a.XXXXXX")
cleanup(){ [[ ! -d "$stage" ]] || rm -rf -- "$stage"; [[ ! -f "$startup" ]] || rm -f -- "$startup"; }
trap cleanup EXIT
cp -a -- "$release/runtime" "$stage/runtime"
cp -- "$app/server.js" "$stage/previous-server.js"
cp -- "$release/server.js.next" "$stage/server.js.next"
cp -- "$release/rollback-r15a.sh" "$stage/rollback-r15a.sh"
cp -- "$release/RELEASE.txt" "$stage/RELEASE.txt"
cp -- "$release/server.js.next" "$startup"
chmod 644 "$startup"
node --check < "$startup"
mv -T -- "$stage" "$app/exnable-r15a"
# Retain the previous startup and both runtimes. No changes to node_modules symlink or environment.
mv -Tf -- "$startup" "$app/server.js"
echo 'EXNABLE_R15A_STARTUP_SWITCHED'
echo 'Now restart EXNABLE.COM only in cPanel; visit and verify website/admin.'

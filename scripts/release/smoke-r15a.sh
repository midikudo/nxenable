#!/usr/bin/env bash
# Read-only HTTP checks (one invalid cross-origin POST; no credentials/data mutations).
set -euo pipefail
base="${1:?Usage: bash smoke-r15a.sh https://exnable.com G-XXXXXXXXXX}"
base="${base%/}"
origin="${3:-$base}" # optional configured HTTPS origin for isolated local smoke
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
n=0
check(){
 local path=$1 expected=$2
 shift 2
 local code
 code=$(curl --max-time 20 -sS -o "$temp/body" -D "$temp/headers" -w '%{http_code}' "$@" "$base$path")
 printf '%s %s (expected %s)\n' "$code" "$path" "$expected"
 [[ "$code" == "$expected" ]]
 n=$((n+1))
}
check / 200
grep -Fq '/brand/logo-dark.svg' "$temp/body"
check /admin 200
check /brand/logo-light.svg 200
check /brand/logo-dark.svg 200
check /brand/icon.svg 200
check /favicon.svg 200
check /favicon.ico 200
check /apple-touch-icon.png 200
check /opengraph-image 200
check /api/hub 401
check /api/hub/files 401
check /share/document/invalid 404
check /api/hub 403 -X POST -H 'Origin: https://invalid.example' -H 'Content-Type: application/json' --data '{"action":"logout"}'
check /robots.txt 200
grep -Fq 'Disallow: /admin' "$temp/body"
check /api/analytics-config 200
expected="${2:-}"
if [[ -n "$expected" ]]; then
  [[ "$expected" =~ ^G-[A-Z0-9]{6,20}$ ]]
  grep -Fxq "{\"measurementId\":\"$expected\"}" "$temp/body"
else
  grep -Fxq '{"measurementId":null}' "$temp/body"
fi
grep -iq '^cache-control: no-store' "$temp/headers"
check /admin 200
grep -iq '^x-robots-tag: noindex, nofollow' "$temp/headers"
check / 200
! grep -Fq 'googletagmanager.com/gtag/js' "$temp/body" || exit 1
for action in crm_history crm_followup crm_convert; do
 check /api/hub 401 -X POST -H "Origin: $origin" -H 'Content-Type: application/json' --data "{\"action\":\"$action\"}"
done
echo "EXNABLE_R15A_HTTP_PASS: $n"

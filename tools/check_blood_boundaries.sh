#!/usr/bin/env bash
# Enforce Blood pre-alpha security, capability, and toolchain-pin invariants.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

fail() {
  echo "BOUNDARY ERROR: $1" >&2
  exit 1
}

# 1. Require explicit compiler pin in workspace.blood for deterministic upgrades.
grep -qE '^[[:space:]]*toolchain:[[:space:]]*"[0-9]+\.[0-9]+\.[0-9]+"' workspace.blood \
  || fail "workspace.blood must pin toolchain: \"X.Y.Z\""

# 2. Keep pkg/core strictly capability-free.
grep -qE '^[[:space:]]*caps:[[:space:]]*\[\]' pkg/core/package.blood \
  || fail "pkg/core/package.blood must declare caps: []"

# 3. Keep apps/bloodbank on least-privilege capabilities (no .Net/.Db/.Tty/.Random).
APP_MANIFEST="apps/bloodbank/package.blood"
grep -qE '^[[:space:]]*caps:[[:space:]]*\[' "$APP_MANIFEST" \
  || fail "$APP_MANIFEST must declare explicit caps: [...]"
if grep -E '^[[:space:]]*caps:' "$APP_MANIFEST" | grep -qE '\.(Net|Db|Tty|Random)\b'; then
  fail "$APP_MANIFEST must not grant .Net, .Db, .Tty, or .Random"
fi
grep -qE 'name:[[:space:]]*"bloodbank_core".*caps:[[:space:]]*\[\]' "$APP_MANIFEST" \
  || fail "$APP_MANIFEST must keep Dep bloodbank_core pinned to caps: []"

# 4. Block unaudited pre-alpha Blood crypto/TLS and unsafe usage in non-comment lines.
FORBIDDEN='std\.crypto|std\.hash\.blake3|std\.Unsafe|pkg/(bls|jwt|kzg|merkle|secp256k1|tls|http/tls)|\b(http\.tls|tls\.io)\b|\bextern[[:space:]]+service\b'
CODE_HITS="$(
  find pkg apps -name '*.blood' -type f | sort | while read -r file; do
    awk -v f="$file" '!/^[[:space:]]*\/\// { sub(/\/\/.*$/, ""); print f ":" NR ":" $0 }' "$file"
  done | grep -E "$FORBIDDEN" || true
)"
if [[ -n "$CODE_HITS" ]]; then
  echo "$CODE_HITS" >&2
  fail "forbidden pre-alpha crypto/TLS/unsafe reference found in Blood source"
fi

# 5. Syntax-check shell helpers and tests.
shopt -s nullglob
for sh_file in tools/*.sh tests/*.sh; do
  bash -n "$sh_file" || fail "shell syntax error in $sh_file"
done

echo "OK: Blood toolchain pin, capability limits, crypto/TLS guard, and shell syntax verified."

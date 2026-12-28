#!/usr/bin/env bash
# End-to-end checks for reversible shims (replace/restore) and receipt-tracked uninstall.

run_shims_and_uninstall_tests() {
  assert_fail "replace uninstalled app" "$BIN" replace bjq
  assert_ok "replace bgrep" "$BIN" replace bgrep
  test -x "$BB_HOME/shims/grep"
  test "$("$BB_HOME/shims/grep" hello world)" = "mock-bgrep-v2:hello world"

  assert_ok "replace --status" "$BIN" replace --status
  grep -q $'grep\t->' "$OUT_FILE"

  assert_ok "replace blood-bank-tools skips destructive" "$BIN" replace blood-bank-tools
  for safe_cmd in ls less head tail xargs tac; do
    test -x "$BB_HOME/shims/$safe_cmd"
  done
  for risky_cmd in cp mv rm; do
    test ! -e "$BB_HOME/shims/$risky_cmd"
  done
  grep -q "destructive" "$OUT_FILE"

  assert_fail "explicit destructive without opt-in" "$BIN" replace blood-bank-tools --cmd cp
  assert_ok "explicit destructive with opt-in" "$BIN" replace blood-bank-tools --cmd cp --include-destructive
  test -x "$BB_HOME/shims/cp"

  assert_fail "protected curl" "$BIN" replace bgrep --cmd curl
  assert_fail "protected sha256sum" "$BIN" replace bgrep --cmd sha256sum
  assert_fail "protected bloodbank" "$BIN" replace bgrep --cmd bloodbank

  printf '#!/bin/sh\necho user-awk\n' > "$BB_HOME/shims/awk"
  chmod 755 "$BB_HOME/shims/awk"
  assert_fail "refuse foreign shim overwrite" "$BIN" replace bgrep --cmd awk
  assert_fail "refuse cross-app shim overwrite" "$BIN" replace blood-bank-tools --cmd grep
  assert_ok "force cross-app reassign" "$BIN" replace blood-bank-tools --cmd grep --force
  assert_ok "reassign back to bgrep" "$BIN" replace bgrep --cmd grep --force

  assert_ok "restore single cmd" "$BIN" restore blood-bank-tools --cmd ls
  test ! -e "$BB_HOME/shims/ls"
  test -x "$BB_HOME/shims/head"
  assert_ok "restore bgrep" "$BIN" restore bgrep
  test ! -e "$BB_HOME/shims/grep"
  test -x "$BB_HOME/apps/bgrep/bgrep"
  test -f "$BB_HOME/shims/awk"
  assert_ok "restore --all" "$BIN" restore --all
  test ! -e "$BB_HOME/shims/cp"
  test ! -e "$BB_HOME/shims/head"
  test -f "$BB_HOME/shims/awk"

  assert_ok "re-enable grep shim" "$BIN" replace bgrep
  assert_ok "uninstall bgrep" "$BIN" uninstall bgrep
  test ! -e "$BB_HOME/shims/grep"
  test ! -L "$BB_HOME/bin/bgrep"
  test ! -e "$BB_HOME/apps/bgrep"
  test ! -e "$BB_HOME/receipts/bgrep.json"
  test -f "$BB_HOME/shims/awk"
  assert_fail "uninstall bgrep twice" "$BIN" uninstall bgrep

  ln -s "$BB_HOME/receipts/blood-bank-tools.json" "$BB_HOME/receipts/bgrep.json"
  assert_fail "refuse symlinked receipt" "$BIN" uninstall bgrep
  rm -f "$BB_HOME/receipts/bgrep.json"

  assert_ok "uninstall blood-bank-tools" "$BIN" uninstall blood-bank-tools
  test ! -e "$BB_HOME/receipts/blood-bank-tools.json"
  test -f "$BB_HOME/shims/awk"
}

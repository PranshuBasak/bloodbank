#!/usr/bin/env bash
# Run isolated end-to-end checks for the compiled `bloodbank` CLI binary.
set -euo pipefail

TESTS_DIR="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=tests/e2e_helpers.sh
source "$TESTS_DIR/e2e_helpers.sh"
# shellcheck source=tests/e2e_catalog_install.sh
source "$TESTS_DIR/e2e_catalog_install.sh"
# shellcheck source=tests/e2e_shims_uninstall.sh
source "$TESTS_DIR/e2e_shims_uninstall.sh"

setup_e2e_env
trap 'rm -rf "$TMP"' EXIT

if [[ ! -x "$BIN" ]]; then
  echo "ERROR: bloodbank binary not found at $BIN (run: blood build bloodbank.main -o build/bloodbank)" >&2
  exit 1
fi

run_catalog_and_install_tests
run_shims_and_uninstall_tests
echo "ALL E2E CHECKS PASSED"

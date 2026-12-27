# Session Handoff

- **Goal**: Build BloodBank, an open-source app store, CLI, local stdio MCP server, and static catalog for software written in Blood (`anomalyco/blood`), adapting Rustyard (`v0.53.3`) architecture and the `blood-lang.org` printed-sheet UI (`studio` + `espresso` palettes).
- **Host / toolchain state (2026-12-26)**: WSL2 Linux `x86_64`, `devenv 1.11.1` with `devenv.lock` pinning `github:grisetio/blood-nix` (`57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**. `cachix.enable = false;` set in `devenv.nix`.
- **Live catalog server**: `python3 -m http.server -d /home/brantes/projects/bloodbank/site 8080 --bind 127.0.0.1` (HTTP `200` on `/` and `/api/v1/apps.json`).
- **Completed & verified**:
  - `pkg/core/catalog_json.blood` + `catalog_json_tests.blood` parse `schema: 1` JSON via `std.json.Cursor`.
  - `apps/bloodbank/main.blood` implements live `list [--official] [--gui]`, `search`, `info`, `compare`, and `transfuse` over the 48 verified apps (344K native binary). `install` stays fail-closed (`exit=1`) until HTTPS + SHA-256 verification is wired.
  - Checks: `blood check` (`ok`), `blood lint` (`0 findings`), `blood test` (`5/5`), `python3 tools/build_registry.py --check` (`OK`), `node --check site/theme.js && node --check site/app.js`.
- **Next steps**:
  1. Implement verified `install`/`uninstall` (system `curl --proto '=https' --tlsv1.2` + `sha256sum`, atomic staging, receipts) and reversible `~/.blood/shims` `replace`/`restore`.
  2. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.
  3. Optimize `transfuse` PATH scanning (skip slow Windows `/mnt/*` paths or cache directory lookups).

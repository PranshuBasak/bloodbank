# Session Handoff

- **Goal**: Build BloodBank, an open-source app store, CLI, local stdio MCP server, and static catalog for software written in Blood (`anomalyco/blood`), adapting Rustyard (`v0.53.3`) architecture and the `blood-lang.org` printed-sheet UI (`studio` + `espresso` palettes).
- **Host / toolchain state (2026-12-26)**: WSL2 Linux `x86_64`, `devenv 1.11.1` with `github:grisetio/blood-nix` (`57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**.
- **Verified checks (all passing)**:
  - `python3 tools/build_registry.py --check` (`48 apps, 34 incumbents, 15 features; all 8 outputs up to date`).
  - `node --check site/theme.js && node --check site/app.js`.
  - `blood check` (`ok: check`).
  - `blood lint` (`ok: 0 lint findings`).
  - `blood test` (`ok listed=0 picked=3 executed=3 passed=3 failed=0 skipped=0 refused=0`).
  - `blood build bloodbank.main -o build/bloodbank` (`147K` binary).
  - CLI smoke test: `version`, `--help`, and `install bgrep` (fail-closed `exit=1`).
- **Known non-fatal host warning**: `devenv` emits a Cachix warning because `brantes` is not in `trusted-users` in `/etc/nix/nix.conf` (options: add `trusted-users = root brantes`, add `extra-substituters`, or set `cachix.enable = false;` in `devenv.nix`).
- **Next steps**:
  1. Wire `apps/bloodbank` to read `site/api/v1/apps.json` (via `std.json`) and call `bloodbank_core.search_apps` / `match_installed_commands` directly in `list`, `search`, `info`, `compare`, and `transfuse`.
  2. Implement verified `install`/`uninstall` (system `curl --proto '=https' --tlsv1.2` + `sha256sum`, atomic staging, receipts) and reversible `~/.blood/shims` `replace`/`restore`.
  3. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.

# Session Handoff

- **Goal**: Build BloodBank, an open-source app store, CLI, local stdio MCP server, and static catalog for software written in Blood (`anomalyco/blood`), adapting Rustyard (`v0.53.3`) architecture and the `blood-lang.org` printed-sheet UI (`studio` + `espresso` palettes).
- **Host state (2026-12-26)**: WSL2 Linux `x86_64` with `avx2 bmi1 bmi2 fma movbe popcnt sse4_2` (`x86-64-v3` compatible), `nix`, `git`, `gh`, `curl`, `sha256sum`, `python3` 3.13.12. Neither `clang` nor `blood` is installed yet.
- **Verification rule**: `python3 tools/build_registry.py --check` verifies the registry and static JSON outputs today. Blood code in `pkg/core` and `apps/bloodbank` is NOT yet compiled or executed with `blood check`/`blood test`/`blood lint`.
- **Next step**: Ask user approval to install Clang 16+ and Blood `v0.0.24` (`blood-0.0.24-linux-x86_64.tar.gz`, SHA-256 verified), then run `blood check`, `blood test`, `blood lint`, and `blood build`, fixing any compiler diagnostics immediately.

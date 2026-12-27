# BloodBank Progress

Portuguese version: [PROGRESS.pt-BR.md](./PROGRESS.pt-BR.md)

## Status

Foundation scaffold complete (2026-12-26). Registry, static catalog, pure-Blood core scaffold, Blood CLI scaffold, and CI workflow are committed in short auditable commits. Compiler execution of `.blood` files awaits user-approved installation of Clang 16+ and Blood `v0.0.24`.

## Milestones

- [x] Reverse engineering of `blood-lang.org` design system and `studio`/`espresso` palettes.
- [x] Reverse engineering of Rustyard (`v0.53.3`) architecture, registry schema, security model, and MCP/REST contracts.
- [x] Workspace initialization and bilingual docs (`workspace.blood`, `AGENTS*.md`, `README*.md`, `PROGRESS*.md`, `HANDOFF.md`).
- [x] Registry schema (`incumbents.toml`, `features.toml`, `security.toml`), 48 verified Blood app manifests, and stdlib validator/generator (`tools/build_registry.py`).
- [x] Pure Blood core package scaffold (`pkg/core`: `types.blood`, `search.blood`, `transfuse.blood`, `core_tests.blood`).
- [x] Blood CLI entrypoint scaffold (`apps/bloodbank`: `main.blood`, fail-closed notice on unverified remote installs).
- [x] Static `blood-sheet` web catalog (`site/`: strict CSP, 4 palette presets, search, feature chips, unknown-is-never-no counter, compare table).
- [x] GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- [x] Install Clang 21.1.8 and Blood `0.0.24` via `devenv` + `blood-nix` (`store #e480e909`).
- [x] Pass `blood check`, `blood lint` (0 findings), `blood test` (5/5), and `blood build bloodbank.main` (344K).
- [x] Wire `apps/bloodbank` (`list`, `search`, `info`, `compare`, `transfuse`) to real `site/api/v1/{apps,incumbents}.json` via `std.json`.
- [ ] Wire real `curl --proto '=https' --tlsv1.2` + `sha256sum` download verification, receipt-tracked uninstall, and `~/.blood/shims` `replace`/`restore`.
- [ ] Implement local stdio MCP server via `anomalyco/blood` `pkg/mcp` with approval gate and prompt-injection sanitization.

## Open Questions

- Preferred way to install Clang 16+ on this WSL2 host (Nix flake devShell vs apt package) before installing Blood `v0.0.24`.
- Whether to host BloodBank on GitHub Pages under a personal account or dedicated org.
- When Blood WASM output is stable, replace `site/app.js` search logic with `pkg/core` compiled to WASM.

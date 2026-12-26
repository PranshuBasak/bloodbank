# BloodBank Progress

Portuguese version: [PROGRESS.pt-BR.md](./PROGRESS.pt-BR.md)

## Status

Initial foundation in progress (2026-12-26).

## Milestones

- [x] Reverse engineering of `blood-lang.org` design system and `studio`/`espresso` palettes.
- [x] Reverse engineering of Rustyard (`v0.53.3`) architecture, registry schema, security model, and MCP/REST contracts.
- [ ] Workspace initialization and bilingual docs.
- [ ] Registry schema (`incumbents.toml`, `features.toml`, `security.toml`), verified seed manifests, and validator/generator script.
- [ ] Pure Blood core package (`pkg/core`) for types, search, and `transfuse` matching.
- [ ] Blood CLI and local stdio MCP scaffold (`apps/bloodbank`).
- [ ] Static `blood-sheet` web catalog (`site/`) with strict CSP and 4 palette presets.
- [ ] GitHub Actions CI workflow.
- [ ] Install Blood `v0.0.24` + Clang 16+ (awaiting user approval) and run `blood check`, `blood test`, `blood lint`, and `blood build`.

## Open Questions

- Preferred way to install Clang 16+ on this WSL2 host (Nix flake devShell vs apt package) before installing Blood `v0.0.24`.
- Whether to host BloodBank on GitHub Pages under a personal account or dedicated org.
- Future Blood-to-WASM compilation of `pkg/core` to replace `site/app.js` search logic.

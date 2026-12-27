# BloodBank Progress

Portuguese version: [PROGRESS.pt-BR.md](./PROGRESS.pt-BR.md)

## Status

Pre-launch ready (2026-12-26). Static catalog, BloodSheetFX halftone capability stage, MIT app icons, strict-CSP headers, GitHub submission templates, sponsoring policy, and native Blood CLI (`list`, `search`, `info`, `compare`, `transfuse`) are built and verified.

## Milestones

- [x] Reverse engineering of `blood-lang.org` design system and strict Blood dark/light monochrome+crimson+parchment palette.
- [x] Reverse engineering of Rustyard (`v0.53.3`) architecture, registry schema, security model, and MCP/REST contracts.
- [x] Workspace initialization and bilingual docs (`workspace.blood`, `AGENTS*.md`, `README*.md`, `PROGRESS*.md`, `HANDOFF.md`).
- [x] Registry schema (`incumbents.toml`, `features.toml`, `security.toml`), 48 verified Blood app manifests, and stdlib validator/generator (`tools/build_registry.py`).
- [x] Pure Blood core package (`pkg/core`: `types.blood`, `search.blood`, `transfuse.blood`, `catalog_json.blood`, tests).
- [x] Blood CLI entrypoint (`apps/bloodbank/main.blood`, fail-closed notice on unverified remote installs).
- [x] Static `blood-sheet` web catalog (`site/`: strict CSP, Blood dark/light themes, original monospace font stack, custom listboxes, centered Compare modal, styled Inspect drawer, `llms.txt`).
- [x] Reusable `BloodSheetFX` halftone/scribble/spring engine (`site/blood-sheet-fx.js`), 9 halftone category icons, MIT upstream icons (`bloodcast`, `shinku`, `clot`), and `#effects` hardware stage.
- [x] Install Clang 21.1.8 and Blood `0.0.24` via `devenv` + `blood-nix` (`store #e480e909`), passing `blood check`, `blood lint` (0 findings), `blood test` (5/5), and `blood build`.
- [x] Launch readiness: Cloudflare Pages `_headers`, `robots.txt`, GitHub Issue/PR templates, `SPONSORING*.md`, `#support` badge kit, and CI JS checks (`site/blood-sheet-fx.js` included).
- [x] Optimize `bloodbank transfuse` to skip slow WSL2 `/mnt/*` directories by default (`BLOODBANK_SCAN_MNT=1` opt-in).
- [ ] Create public GitHub repo, push `main`, deploy `site/` (Cloudflare Pages or GitHub Pages), and add `.github/FUNDING.yml` with real funding profile.
- [ ] Contact maintainers of the 48 listed apps about optional `badge.svg` adoption.
- [ ] Wire real `curl --proto '=https' --tlsv1.2` + `sha256sum` download verification, receipt-tracked uninstall, and `~/.blood/shims` `replace`/`restore`.
- [ ] Implement local stdio MCP server via `anomalyco/blood` `pkg/mcp` with approval gate and prompt-injection sanitization.

## Open Questions

- Target public GitHub repo / org and custom domain for deploying `site/`.
- Exact GitHub Sponsors / Open Collective handle before adding `.github/FUNDING.yml`.
- When Blood WASM output is stable, replace `site/app.js` search logic with `pkg/core` compiled to WASM.

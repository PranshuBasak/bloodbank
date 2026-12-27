# Changelog

Portuguese version: [CHANGELOG.pt-BR.md](./CHANGELOG.pt-BR.md)

All notable changes to BloodBank are documented here following Keep a Changelog and Conventional Commits.

## [0.1.0-alpha] - Unreleased (Pre-Launch)

### Added

- Declarative TOML registry (`registry/`) with 48 verified Blood apps, 34 incumbents, 15 features, and `security.toml` governance ledger.
- Zero-dependency Python stdlib validator and JSON/badge generator (`tools/build_registry.py`).
- Pure Blood core package (`pkg/core`) with manifest types, deterministic search, `transfuse` matcher, and `std.json` schema-1 decoders (`blood test`: 5/5 passing).
- Native Blood CLI (`apps/bloodbank`) implementing `list`, `search`, `info`, `compare`, and `transfuse` (fail-closed `install`).
- Strict-CSP static catalog (`site/`) in Blood dark/light monochrome+crimson+parchment palette with original monospace fonts, custom accessible `role="listbox"` dropdowns, centered Compare modal, styled Inspect drawer, `llms.txt`, and `robots.txt`.
- Reusable `BloodSheetFX` halftone/scribble/spring/idle-zero clock engine (`site/blood-sheet-fx.js`), 9 halftone category icons, MIT upstream app icons (`bloodcast`, `shinku`, `clot`), and `#effects` hardware diagram.
- Pre-launch pack: Cloudflare Pages `site/_headers`, GitHub Pages mirror workflow, release workflow, `flake.nix`, `SPONSORING*.md`, `#support` badge kit, `CONTRIBUTING*.md`, `SECURITY*.md`, `CODE_OF_CONDUCT*.md`, `docs/DEPLOY*.md`, and `docs/marketing/`.

### Changed

- Optimized `bloodbank transfuse` to skip slow WSL2 `/mnt/*` paths by default (`BLOODBANK_SCAN_MNT=1` opt-in), dropping local scan time from `1.55s` to `0.01s`.

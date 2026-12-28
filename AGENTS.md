# BloodBank Agent Guidelines

Portuguese version: [AGENTS.pt-BR.md](./AGENTS.pt-BR.md)

## Overview

BloodBank is an open-source app store, CLI, static catalog, and future local stdio MCP server for software written in Blood (`https://github.com/anomalyco/blood`). Its architecture adapts verified registry/security patterns while rendering in the strict Blood dark/light editorial sheet style (monochrome ink + crimson + parchment, original monospace fonts, `BloodSheetFX` halftone/scribble engine).

## Folder Map

- `workspace.blood` - Blood workspace pinning `toolchain: "0.0.24"` (`pkg/core`, `apps/bloodbank`).
- `flake.nix` / `devenv.nix` - Hermetic Nix package and local dev environment pinning `blood-nix` (`0.0.24`).
- `pkg/core/` - Pure Blood library (`caps: []`, zero unsafe) for manifest types, deterministic search, feature resolution, `transfuse` matching, `std.json` parsing, validation, receipts, and shim helpers.
- `apps/bloodbank/` - Blood CLI (`caps: [.Clock, .Env, .Fs, .Process, .Stdio]`, zero `.Net`) with explicit `needs`/`fails` effects. `transfuse` skips WSL2 `/mnt/*` by default (`BLOODBANK_SCAN_MNT=1` opt-in).
- `tests/` - Modular end-to-end CLI tests (`run_cli_e2e.sh`).
- `registry/` - Declarative TOML data only (`apps/*.toml`, `incumbents.toml`, `features.toml`, `security.toml`). Scripts or shell hooks are forbidden.
- `tools/` - `build_registry.py` (stdlib validator/generator) and `check_blood_boundaries.sh` (toolchain pin, `caps`, crypto/TLS, and shell syntax guard).
- `site/` - Zero-build, strict-CSP static catalog (`blood-sheet.css`, `blood-sheet-fx.js`, `theme.js`, `app.js`, `icons/`, `_headers`, `robots.txt`, `llms.txt`, `api/v1/*.json`).
- `docs/` - Deployment runbook (`DEPLOY*.md`), Blood upgrade runbook (`BLOOD_UPGRADE*.md`), and marketing launch kit (`marketing/`).
- `.github/` - CI validation, GitHub Pages deploy, release workflow, Dependabot, CODEOWNERS, Issue/PR forms.

## Engineering Rules

- Keep commits short, atomic, step-by-step, and auditable using Conventional Commits. Keep new code modules concise (`<100` lines when practical) for human review.
- Do not fabricate app metadata, stars, licenses, checksums, URLs, or benchmark claims. Every seeded app must cite a verified source.
- Treat unknown feature claims as `unknown`, never as missing (`no`).
- Keep `site/` strictly on Blood `dark`/`light` monochrome + crimson + parchment colors, original monospace font stack inherited globally on overlays, zero inline `style=` attributes, and zero external runtime requests (`default-src 'none'`).
- Honor Blood's pre-alpha security notice: `std.crypto`, BLAKE3 in `std.hash`, `pkg/tls`, and `pkg/http/tls` are unaudited and not for production. Delegate remote HTTPS downloads and SHA-256 checks to system `curl --proto '=https' --tlsv1.2` and `sha256sum`.
- Keep primary Markdown docs in English with linked `*.pt-BR.md` siblings. No emojis in Markdown docs.
- Check `HANDOFF.md`, `PROGRESS.md`, and `git status` before resuming work.
- Never claim checks passed without running them.

# BloodBank Agent Guidelines

Portuguese version: [AGENTS.pt-BR.md](./AGENTS.pt-BR.md)

## Overview

BloodBank is an open-source app store, CLI, MCP server, and static catalog for software written in Blood (`https://github.com/anomalyco/blood`). Its architecture adapts verified patterns from Rustyard (`v0.53.3`) while using the printed Swiss-sheet visual language from `blood-lang.org` with the `studio` (`suspense-dark`, `didatico-m3`) and `espresso` (brown) palettes.

## Folder Map

- `workspace.blood` - Blood workspace definition (`pkg/core`, `apps/bloodbank`).
- `pkg/core/` - Pure Blood library (`caps: []`, zero unsafe) for manifest types, deterministic search, feature resolution, and `transfuse` incumbent matching.
- `apps/bloodbank/` - Blood CLI and local stdio MCP entrypoint with explicit `needs` and `fails` effects.
- `registry/` - Declarative TOML data only (`apps/*.toml`, `incumbents.toml`, `features.toml`, `security.toml`). No script or shell hooks are allowed in manifests.
- `tools/build_registry.py` - Python stdlib (`tomllib`) validator and static JSON/badge generator.
- `site/` - Zero-build, strict-CSP static catalog using `blood-sheet.css`, `theme.js`, `app.js`, and generated `api/v1/*.json`.
- `.github/workflows/ci.yml` - Registry validation and Blood toolchain check pipeline.

## Engineering Rules

- Keep commits short, focused, and auditable using Conventional Commits.
- Do not fabricate app metadata, stars, licenses, checksums, or benchmark claims. Every seeded app must cite a verified source.
- Treat unknown feature claims as unknown, never as missing (`no`).
- Honor Blood's pre-alpha security notice: `std.crypto`, BLAKE3 in `std.hash`, `pkg/tls`, and `pkg/http/tls` are unaudited and not for production. Delegate remote HTTPS downloads and SHA-256 checks to system `curl --proto '=https' --tlsv1.2` and `sha256sum` until the Blood stack is audited.
- Keep primary Markdown docs in English with linked `*.pt-BR.md` siblings. No emojis in Markdown documentation.
- Check `HANDOFF.md`, `PROGRESS.md`, and `git status` before resuming work.
- Never run unverified checks or claim `blood check`/`blood test` passed without executing them against an installed Blood toolchain.

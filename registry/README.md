# BloodBank Registry

Portuguese version: [README.pt-BR.md](./README.pt-BR.md)

The registry is the declarative database behind the BloodBank CLI, MCP server, and static catalog. Every file is data only: unknown fields are rejected by `tools/build_registry.py`, and manifests never contain scripts, shell commands, or install hooks.

## Layout

- `apps/<id>.toml` - One manifest per application or ecosystem package.
- `incumbents.toml` - Well-known Unix, Rust, Go, or desktop programs that Blood apps can replace.
- `features.toml` - Controlled vocabulary of searchable capabilities and aliases.
- `security.toml` - Governance ledger (`[[block]]` and `[[accept]]`) plus policy notes.

## Manifest Schema (`apps/<id>.toml`)

Required fields:
- `id` - Lowercase identifier matching the filename (`[a-z0-9._-]+`).
- `name` - Display name.
- `repository` - Canonical HTTPS repository URL (`https://github.com/owner/repo`).
- `category` - One of `terminal`, `development`, `data`, `system`, `server`, `ai`, `desktop`, `games`, `learning`, `library`.
- `kind` - One of `application`, `library`, `framework`, `tool`.
- `description` - Concise factual single-line description.

Optional fields:
- `subpath` - Subdirectory inside a monorepo (for example, `apps/bgrep`).
- `homepage` - HTTPS project homepage if distinct from `repository`.
- `license` - SPDX license identifier or `""` when upstream has none declared.
- `stars` - Observed GitHub stars (integer) from the recorded `verified_at` snapshot.
- `official` - Boolean indicating an official `anomalyco/blood` or `anomalyco/*` project.
- `gui` - Boolean indicating a windowed desktop/mobile app.
- `binaries` - Expected CLI executable names.
- `platforms` - Subset of `linux`, `macos`, `windows`, `ios`, `android`, `web`.
- `features` - Feature IDs declared in `features.toml` (only verified claims; unknown stays omitted).
- `keywords` - Extra search terms (max 12).
- `alternatives_to` - Array of `{ id = "...", relation = "direct" | "partial" | "similar", note = "..." }` matching `incumbents.toml`.
- `sha256` - Optional pinned checksum map (absent means unverified until CI resolves release assets).
- `verified_source` - Evidence source string (for example, `awesome-blood-2026-12-26` or `anomalyco-blood-apps-2026-12-26`).
- `verified_at` - ISO date (`YYYY-MM-DD`) when metadata was captured.

## Security Policy

Blood is pre-alpha. Do not list closed-source binaries, unattributed forks, or manifests with custom shell commands. Pulled versions or repositories belong in `security.toml` under `[[block]]`.

# Session Handoff

- **Goal**: Build, launch, and maintain BloodBank as an open-source app store, CLI, static catalog, and future local stdio MCP server for software written in Blood (`anomalyco/blood`). Monetization strategy: keep OSS catalog 100% free; grow traffic via author badges, cover infra via transparent labeled sponsorships / GitHub Sponsors, and offer paid infra/services only after traction.
- **Host / toolchain state (2026-12-27)**: WSL2 Linux `x86_64`, `devenv 1.11.1` (`devenv.lock` pins `github:grisetio/blood-nix/57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**.
- **Global skill synced**: `~/.agents/skills/blood-sheet-art` (`26d1906`, pushed to `origin/main`).
- **Live deployment & releases (2026-12-27)**:
  - Primary custom domain: **`https://bank.bloodpkgs.org/`** (Cloudflare Pages project `bloodbank-api`, origin `https://bloodbank-api.pages.dev/`, DNS via merged `infinitytmbots/packages.blood#15`).
  - Mirror: **`https://pedrobrantes.github.io/bloodbank/`** (GitHub Pages via `.github/workflows/pages.yml`, no `site/CNAME`).
  - Pre-release published: **`v0.1.0-alpha`** (`bloodbank-linux-x86_64` + `SHA256SUMS`).
  - Merged PRs: `#1` (Dependabot GitHub Actions bumps, CI + Pages green), `#2` (`feat(registry): add Traylit` by `PranshuBasak`, verified 119 `.blood` files, MIT, live homepage & `v0.1.0-preview` release).
- **Catalog snapshot (`2026-12-27`)**: 49 apps (23 official, 26 community, 6 native GUI), 34 incumbents (42 relations: 22 direct, 19 partial, 1 similar), 15 features, 9 categories.
- **Next steps**:
  1. Wire verified `install`/`uninstall` (`curl --proto '=https' --tlsv1.2` + `sha256sum`, atomic staging, receipts) and `~/.blood/shims` `replace`/`restore`.
  2. Submit PR to `awesome-blood`, optionally convert `site/card.svg` to `site/card.png` (`1200x630`), and add real `.github/FUNDING.yml`.
  3. Contact maintainers of listed Blood apps about manifest review and optional `badge.svg` adoption (`docs/marketing/author-outreach.md`).
  4. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.

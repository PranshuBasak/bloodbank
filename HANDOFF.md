# Session Handoff

- **Goal**: Build, launch, and maintain BloodBank as an open-source app store, CLI, static catalog, and future local stdio MCP server for software written in Blood (`anomalyco/blood`). Monetization strategy: keep OSS catalog 100% free; grow traffic via author badges, cover infra via transparent labeled sponsorships / GitHub Sponsors, and offer paid infra/services only after traction.
- **Host / toolchain state (2026-12-27)**: WSL2 Linux `x86_64`, `devenv 1.11.1` (`devenv.lock` pins `github:grisetio/blood-nix/57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**.
- **Global skill synced**: `~/.agents/skills/blood-sheet-art` (`26d1906`, pushed to `origin/main`).
- **Live deployment & releases (2026-12-27)**:
  - Primary custom domain: **`https://bank.bloodpkgs.org/`** (Cloudflare Pages project `bloodbank-api`, origin `https://bloodbank-api.pages.dev/`, DNS via merged `infinitytmbots/packages.blood#15`).
  - Mirror: **`https://pedrobrantes.github.io/bloodbank/`** (GitHub Pages via `.github/workflows/pages.yml`, no `site/CNAME`).
  - Pre-release published: **`v0.1.0-alpha`** (`bloodbank-linux-x86_64` + `SHA256SUMS`).
  - Merged PRs: `#1` (Dependabot GitHub Actions bumps, CI + Pages green), `#2` (`feat(registry): add Traylit` by `PranshuBasak`, verified 119 `.blood` files, MIT, live homepage & `v0.1.0-preview` release).
- **Catalog snapshot (`2026-12-27`)**: 49 apps (23 verified-org `Anomaly` [21 monorepo + `thorn` + `thermite`], 26 community standalone, 6 native GUI), 34 incumbents (42 relations), 15 features, 9 categories, live GitHub stars synced (`29/29` unique repos in `registry/metrics.json`, `1` daily snapshot in `registry/history/`), Product Hunt-style dark/light badges generated (`101` SVGs total).
- **Next steps**:
  1. Optionally add `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets in GitHub Actions so `.github/workflows/sync-metrics.yml` auto-deploys `bloodbank-api` (`bank.bloodpkgs.org`) on each 12h cron sync.
  2. Wire verified `install`/`uninstall` (`curl --proto '=https' --tlsv1.2` + `sha256sum`, atomic staging, receipts) and `~/.blood/shims` `replace`/`restore`.
  3. Submit PR to `awesome-blood`, optionally convert `site/card.svg` to `site/card.png` (`1200x630`), and add real `.github/FUNDING.yml`.
  4. Contact maintainers of listed Blood apps about manifest review and optional Product Hunt-style `badge/apps/<id>.svg` adoption.
  5. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.

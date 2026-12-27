# Session Handoff

- **Goal**: Build and launch BloodBank as an open-source app store, CLI, static catalog, and future local stdio MCP server for software written in Blood (`anomalyco/blood`). Monetization strategy: keep OSS catalog 100% free; grow traffic via author badges, cover infra via transparent labeled sponsorships / GitHub Sponsors, and offer paid infra/services only after traction.
- **Host / toolchain state (2026-12-26)**: WSL2 Linux `x86_64`, `devenv 1.11.1` (`devenv.lock` pins `github:grisetio/blood-nix/57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**.
- **Global skill synced**: `~/.agents/skills/blood-sheet-art` (`dcafbba`, pushed to `origin/main`).
- **Completed & verified**:
  - Strict Blood dark/light palette (monochrome + crimson + parchment), original home monospace fonts inherited globally across overlays (`#drawer-backdrop`, `#compare-backdrop`, `#compare-bar`).
  - `site/blood-sheet-fx.js` halftone/scribble/spring/idle-zero clock engine, 9 category icons, MIT icons (`bloodcast.png`, `shinku.png`, `clot-logo.svg` + `ATTRIBUTION.md`), and `#effects` hardware stage.
  - Pre-launch pack: `site/_headers`, `site/robots.txt`, `.github/ISSUE_TEMPLATE/submit-app.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, updated `.github/workflows/ci.yml`, `SPONSORING*.md`, `#support` badge & submit band, updated `site/llms.txt`.
  - Fast `bloodbank transfuse` (skips WSL2 `/mnt/*` unless `BLOODBANK_SCAN_MNT=1`).
- **Live catalog server**: `python3 -m http.server -d /home/brantes/projects/bloodbank/site 8080 --bind 127.0.0.1`.
- **Next steps**:
  1. Create public GitHub repo + push `main`, deploy `site/` to Cloudflare Pages (picks up `site/_headers`) or GitHub Pages, and add real `.github/FUNDING.yml`.
  2. Notify maintainers of listed Blood apps about the optional `badge.svg`.
  3. Wire verified `install`/`uninstall` (`curl --proto '=https' --tlsv1.2` + `sha256sum`, atomic staging, receipts) and `~/.blood/shims` `replace`/`restore`.
  4. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.

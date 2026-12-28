# Session Handoff

- **Goal**: Build, launch, and maintain BloodBank as an open-source app store, CLI, static catalog, and future local stdio MCP server for software written in Blood (`anomalyco/blood`). Monetization strategy: keep OSS catalog 100% free; grow traffic via author badges, cover infra via transparent labeled sponsorships / GitHub Sponsors, and offer paid infra/services only after traction.
- **Host / toolchain state (2026-12-28)**: WSL2 Linux `x86_64`, `devenv 1.11.1` (`devenv.lock` pins `github:grisetio/blood-nix/57c3a3ced87622d27cf8a864cbf43902edcd36b0`), **`blood 0.0.24 (store vintage #e480e909)`**, **`clang version 21.1.8`**. Cached offline tools in `/nix/store`: `wrangler-4.168.0`, `librsvg-2.63.0` (`rsvg-convert`), `imagemagick-7.1.2-23`.
- **Global skill synced**: `~/.agents/skills/blood-sheet-art` (`26d1906`, pushed to `origin/main`).
- **Live deployment & releases (`origin/main` synced at `3627c95` before this handoff commit)**:
  - Primary custom domain: **`https://bank.bloodpkgs.org/`** (Cloudflare Pages project `bloodbank-api`, origin `https://bloodbank-api.pages.dev/`, DNS via merged `infinitytmbots/packages.blood#15`).
  - Mirror: **`https://pedrobrantes.github.io/bloodbank/`** (GitHub Pages via `.github/workflows/pages.yml`, no `site/CNAME`).
  - Pre-release published: **`v0.1.0-alpha`** (`bloodbank-linux-x86_64` + `SHA256SUMS`).
  - Merged PRs / closed Issues: PR `#1` (Dependabot), PR `#2` (`Traylit` by `PranshuBasak`), Issue `#3` (`arxhr007/blood-bank` added as `blood-bank-tools`, 50th app).
- **Separate future org staged (no migration yet)**: **`https://github.com/doolbdev/home`** (`PRIVATE`, local `/home/brantes/projects/doolb`, commit `ec5bdce`) with approved `doolb` pure-path brand kit (`doolb-01..04`, transparent crimson favicon, `card.png`) and `org-profile/README.md`. `pedrobrantes/bloodbank` stays untouched; `doolb.dev` purchase deferred.
- **Catalog snapshot (`2026-12-28`)**: 50 apps (23 verified-org `Anomaly` [21 monorepo + `thorn` + `thermite`], 27 community standalone, 6 native GUI), 42 incumbents (51 relations), 15 features, 9 categories, live GitHub stars & `Blood %` synced (`30/30` unique repos, `2` daily snapshots in `registry/history/`), Product Hunt-style dark/light badges (`103` SVGs), `site/card.png` (`1200x630`).
- **Full CI/CD automation live**: `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` configured. Both `pages.yml` (push on `site/**`, verified run `52217302204`) and `sync-metrics.yml` (12h cron, first scheduled run succeeded `2026-12-28T06:22:54Z` -> commit `3627c95`) auto-deploy GitHub Pages and Cloudflare Pages `bloodbank-api`.
- **Completed step-by-step commits on `main` (ahead of `1fd25cf`)**:
  - `pkg/core`: `types.blood` (`OrgInfo`, `is_verified_org`), `digest.blood`, `catalog_json.blood`, `security_json.blood`, `search.blood`, `validate.blood`, `receipt.blood`, `shims.blood` (all focused, `<100`-line modules) plus tests in `core_tests.blood`, `catalog_json_tests.blood`, and `safety_tests.blood`.
  - `apps/bloodbank`: `main.blood` (`--verified`/`org` alignment + dispatch), `fs_helpers.blood`, `receipt_store.blood`, `fetch.blood`, `shims_ops.blood`, `install_args.blood`, `install.blood`, `uninstall.blood`, `replace_cmd.blood`, `replace_write.blood`, and `restore_cmd.blood` (every new file `<100` lines, `0` lint findings/advice).
  - Verified with `blood check`, `blood lint` (0 findings), `blood test` (10/10), `blood build bloodbank.main -o build/bloodbank`, `tools/build_registry.py --check`, `node --check`, and isolated E2E shell tests.
- **Next steps (pick up here)**:
  1. Push the new commits on `main` (or review `git log -n 8`) and optionally cut the next pre-release tag.
  2. Prepare PR to `awesome-blood` (`hashgraph-online/awesome-blood` and/or `neiii/awesome-blood`) after reading their `CONTRIBUTING.md`, and add real `.github/FUNDING.yml` once ready.
  3. Continue respectful author outreach (`docs/marketing/author-outreach.md`) with Product Hunt-style `badge/apps/<id>.svg`.
  4. Implement approval-gated local stdio MCP server via `anomalyco/blood` `pkg/mcp`.
- **Session gotchas**: use HTTPS git remotes (no SSH key); pass `--noproxy 127.0.0.1` for localhost curls; use `/usr/bin/curl` + cached `/nix/store` binaries (`wrangler`, `rsvg-convert`) when session proxy CA blocks Python `urllib` / `nix run`.

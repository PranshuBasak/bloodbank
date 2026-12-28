# Contributing to BloodBank

Portuguese version: [CONTRIBUTING.pt-BR.md](./CONTRIBUTING.pt-BR.md)

Thank you for helping grow the open catalog and CLI for Blood.

## Ways to Contribute

1. **Add or update an app manifest** under `registry/apps/<id>.toml`.
2. **Map a replacement relationship** in `registry/incumbents.toml` (`direct`, `partial`, or `similar`).
3. **Improve the web catalog, `BloodSheetFX` diagrams, or Blood CLI/core**.
4. **Fix docs or translations** (every primary `.md` doc has a linked `*.pt-BR.md` sibling).

## Adding an App Manifest

1. Create `registry/apps/<id>.toml` (lowercase slug, declarative fields only — no shell scripts or install hooks).
2. Cite verifiable upstream metadata only. Omit uncertain feature claims so they remain `unknown` (never fabricate `no`, stars, checksums, or benchmarks).
3. If contributing a third-party app icon under `site/icons/`, verify a permissive license (MIT/Apache-2.0/BSD/CC0) and record the exact upstream path and license in `site/icons/ATTRIBUTION.md`.
4. Regenerate and validate:

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
```

## Verifying an Organization

Verified organizations (such as `Anomaly`) display their organization name and a verification seal instead of a generic label. To request verification, open a PR adding an `[[org]]` entry to `registry/orgs.toml` with one auditable proof:

1. GitHub Verified Domain on the organization profile, OR
2. PR opened or approved by a public organization owner/maintainer, OR
3. DNS TXT record or `/.well-known/bloodbank.txt` on the organization's primary domain.

Verification is always manual and recorded with `verified_source`, `verified_at`, and `verification_method` in `site/api/v1/orgs.json`.

## Live Metrics Sync

Dynamic GitHub metrics (`stars`, `created_at`, `pushed_at`, latest release) are stored separately from manifests in `registry/metrics.json` and daily snapshots under `registry/history/YYYY-MM-DD.json` via `.github/workflows/sync-metrics.yml` so scheduled updates never conflict with community PRs. Monorepo sub-apps are never ranked using monorepo stars.

## Validating Web Changes

```sh
node --check site/theme.js
node --check site/blood-sheet-fx.js
node --check site/app.js
```

Keep `site/` compliant with:

- Strict CSP (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:`) — zero inline `style=` attributes or external CDNs.
- Strict Blood `dark`/`light` palette (monochrome ink + crimson + parchment).
- Original home monospace font stack inherited globally across overlays.

## Validating Blood Code (Optional With `devenv` / Nix)

```sh
devenv shell -- check
# or directly inside the shell:
bash tools/check_blood_boundaries.sh
blood check --all-errors
blood lint
blood test
blood build bloodbank.main -o build/bloodbank
bash tests/run_cli_e2e.sh
```

## Pre-Alpha Blood & Review Conventions

- Follow [docs/BLOOD_UPGRADE.md](./docs/BLOOD_UPGRADE.md) when bumping `toolchain:` in `workspace.blood` or `blood-nix` in `flake.nix`/`devenv.lock`.
- Keep `pkg/core` on `caps: []` and `apps/bloodbank` on least-privilege capabilities (no `.Net`, `.Db`, `.Tty`, `.Random`, or unaudited crypto/TLS).
- Keep `site/api/v1/*.json` (`schema: 1`) and install receipts (`schema: 1`) decoupled from compiler changes.
- Keep new modules short and single-purpose (`<100` lines when practical) and group related `str` parameters into structs to keep `blood lint` clean (`0` findings).

## Pull Request Style

- Keep commits short, atomic, step-by-step, and readable using Conventional Commits (`feat(registry): ...`, `fix(web): ...`, `docs: ...`).
- Primary documentation is written in English with paired `*.pt-BR.md` files. No emojis in Markdown docs.
- Never claim checks passed unless you ran them.

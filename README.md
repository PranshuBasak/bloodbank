<p align="center">
  <a href="https://bank.bloodpkgs.org/">
    <img src="./site/bloodbank-lockup.svg" alt="BLOOD [BANK]" width="460">
  </a>
</p>

# BloodBank

App Store, CLI, static catalog, and future local stdio MCP server for software written in [Blood](https://github.com/anomalyco/blood).

Portuguese version: [README.pt-BR.md](./README.pt-BR.md)

> Early pre-alpha. Blood itself is pre-alpha (`v0.0.24` snapshot) and its authors warn that Blood's crypto (`std.crypto`, BLAKE3 in `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) and TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) are unaudited and not for production. BloodBank delegates remote HTTPS downloads and SHA-256 verification to system `curl --proto '=https' --tlsv1.2` and `sha256sum`.

## Highlights

- Discover Blood-native replacements for familiar Unix, Rust, and Go tools (`bgrep` for `grep`/`ripgrep`, `bfd` for `fd`/`find`, `bjq` for `jq`, `hemodiff` for `difftastic`, `leech` for disk exploration, and more).
- Indexes both official `anomalyco/blood` monorepo apps and verified community repositories in one declarative TOML registry (48 apps, 34 incumbents, 15 features).
- Strict Blood dark/light editorial catalog adapted from `blood-lang.org` (monochrome ink + crimson + parchment), original monospace fonts, custom accessible listboxes, centered Compare modal, styled Inspect drawer, and zero-dependency `BloodSheetFX` halftone/scribble hardware diagrams.
- Zero accounts, zero cookies, zero tracking, strict same-origin Content Security Policy (`default-src 'none'`), static schema-1 JSON APIs, `llms.txt`, and `robots.txt`.
- Free for open-source listings. See [SPONSORING.md](./SPONSORING.md) for the transparent sustainability model.

## Live Hosting Targets

- Primary custom domain (Cloudflare Pages, full HTTP security headers via `site/_headers`): `https://bank.bloodpkgs.org/` (claimed via PR to `infinitytmbots/packages.blood`)
- Mirror (GitHub Pages, relative paths + `<meta>` CSP): `https://pedrobrantes.github.io/bloodbank/`
- Deployment runbook: [docs/DEPLOY.md](./docs/DEPLOY.md)

## Repository Layout

```text
bloodbank/
  workspace.blood          Blood workspace (pkg/core, apps/bloodbank)
  flake.nix                Hermetic Nix package and devShell via blood-nix
  devenv.nix               Local devenv shell (blood 0.0.24, clang 21.1.8, prek hooks)
  pkg/core/                Pure Blood library (caps: []): types, search, transfuse, JSON parser
  apps/bloodbank/          Blood CLI (list, search, info, compare, transfuse; install fail-closed)
  registry/                Declarative TOML manifests (apps/, incumbents, features, security)
  tools/build_registry.py  Zero-dep Python stdlib validator and static JSON/badge generator
  site/                    Strict-CSP static catalog, BloodSheetFX, MIT icons, api/v1/*.json
  docs/                    Deployment runbook and marketing launch brief
  .github/                 CI, GitHub Pages, Release, Dependabot, CODEOWNERS, Issue/PR forms
```

## Quick Validation (Without Blood Installed)

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js
python3 -m http.server -d site 8080 --bind 127.0.0.1
```

## Blood Toolchain Commands (`devenv` / Nix)

```sh
blood check --all-errors
blood lint
blood test
blood build bloodbank.main -o build/bloodbank
./build/bloodbank transfuse
```

## Community & Governance

- Contributing: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Security & pre-alpha boundaries: [SECURITY.md](./SECURITY.md)
- Code of conduct: [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- Sponsoring: [SPONSORING.md](./SPONSORING.md)
- Marketing launch brief: [docs/marketing/launch-brief.md](./docs/marketing/launch-brief.md)
- Lessons learned & checklist: [docs/LESSONS_LEARNED.md](./docs/LESSONS_LEARNED.md)

## License

MIT. See [LICENSE](./LICENSE). Third-party icons under `site/icons/` are documented in [site/icons/ATTRIBUTION.md](./site/icons/ATTRIBUTION.md). BloodBank is an independent community project and is not affiliated with Anomaly.

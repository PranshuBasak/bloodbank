# BloodBank

App Store, CLI, MCP server, and open catalog for software written in [Blood](https://github.com/anomalyco/blood).

Portuguese version: [README.pt-BR.md](./README.pt-BR.md)

> Early pre-alpha. Blood itself is pre-alpha (v0.0.24 snapshot) and its makers explicitly note that Blood's crypto (`std.crypto`, BLAKE3 in `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) and TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) are unaudited and not for production. BloodBank delegates remote HTTPS downloads and SHA-256 verification to system `curl --proto '=https' --tlsv1.2` and `sha256sum`.

## Why BloodBank

- Discover Blood-native replacements for familiar Unix, Rust, and Go tools (`bgrep` for `ripgrep`/`grep`, `bfd` for `fd`/`find`, `bjq` for `jq`, `hemodiff` for `difftastic`, `leech` for disk exploration, and more).
- Distinct from `anomalyco/blood/apps/blood-tools` (which switches adoption for official monorepo CLIs): BloodBank indexes both official monorepo apps and verified community repositories in one declarative registry.
- Complementary to Rustyard: as of `2026-12-26`, Rustyard declares a `Blood` language section under "Beyond Rust" with zero listed apps; BloodBank is Blood-first and built in Blood.
- Printed Swiss-sheet web catalog adapted from `blood-lang.org` with four built-in palettes: `suspense-dark` (default), `didatico-m3`, `espresso` (brown), and `blood` (original reference).
- Zero accounts, zero cookies, zero tracking, strict same-origin Content Security Policy.

## Repository Layout

```text
bloodbank/
  workspace.blood          Blood workspace (pkg/core, apps/bloodbank)
  pkg/core/                Pure Blood core (caps: []): types, search, transfuse
  apps/bloodbank/          Blood CLI and local stdio MCP scaffold
  registry/
    apps/*.toml            Declarative app manifests (no scripts or commands)
    incumbents.toml        Known tools mapped to Blood replacements
    features.toml          Searchable capability taxonomy
    security.toml          Block/accept governance ledger
  tools/build_registry.py  Stdlib validator and static JSON/badge generator
  site/                    Strict-CSP static catalog + generated api/v1/*.json
  .github/workflows/ci.yml Registry validation + Blood toolchain workflow
```

## Quick Validation (Without Blood Installed)

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
```

Preview the static catalog locally:

```sh
python3 -m http.server -d site 8080
```

## Blood Toolchain Commands (Once Blood 0.0.24+ & Clang 16+ Are Installed)

```sh
blood check
blood test
blood lint
blood build apps/bloodbank/src/main.blood -o bloodbank
```

## License

MIT. See [LICENSE](./LICENSE). BloodBank is an independent community project and is not affiliated with Anomaly or Rustyard.

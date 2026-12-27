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
blood check --all-errors
blood lint
blood test
blood build bloodbank.main -o build/bloodbank
```

## Pull Request Style

- Keep commits short, focused, and readable using Conventional Commits (`feat(registry): ...`, `fix(web): ...`, `docs: ...`).
- Primary documentation is written in English with paired `*.pt-BR.md` files. No emojis in Markdown docs.
- Never claim checks passed unless you ran them.

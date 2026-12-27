# Changelog

Versao em ingles: [CHANGELOG.md](./CHANGELOG.md)

Todas as mudancas relevantes do BloodBank sao documentadas aqui seguindo Keep a Changelog e Conventional Commits.

## [0.1.0-alpha] - Nao lancado (Pre-lancamento)

### Adicionado

- Registry TOML declarativo (`registry/`) com 48 apps Blood verificados, 34 ferramentas comparadas, 15 features e ledger `security.toml`.
- Validador Python stdlib sem dependencias e gerador de JSON/badge (`tools/build_registry.py`).
- Biblioteca Blood pura (`pkg/core`) com tipos, busca deterministica, matcher `transfuse` e decoders `std.json` schema 1 (`blood test`: 5/5).
- CLI nativo em Blood (`apps/bloodbank`) com `list`, `search`, `info`, `compare` e `transfuse` (`install` fail-closed).
- Catalogo estatico com CSP estrita (`site/`) na paleta Blood dark/light (monocromatico + carmesim + pergaminho), fonte monospace original, listboxes customizados `role="listbox"`, modal centralizado de Compare, drawer estilizado de Inspect, `llms.txt` e `robots.txt`.
- Motor reutilizavel `BloodSheetFX` (`site/blood-sheet-fx.js`), 9 icones halftone de categoria, icones MIT (`bloodcast`, `shinku`, `clot`) e diagrama de hardware `#effects`.
- Pacote de pre-lancamento: `site/_headers` (Cloudflare Pages), workflow GitHub Pages, workflow de release, `flake.nix`, `SPONSORING*.md`, kit de badge `#support`, `CONTRIBUTING*.md`, `SECURITY*.md`, `CODE_OF_CONDUCT*.md`, `docs/DEPLOY*.md` e `docs/marketing/`.

### Alterado

- `bloodbank transfuse` otimizado para pular caminhos `/mnt/*` lentos no WSL2 por padrao (`BLOODBANK_SCAN_MNT=1` opcional), reduzindo o tempo local de `1.55s` para `0.01s`.

<p align="center">
  <a href="https://bank.bloodpkgs.org/">
    <img src="./site/bloodbank-lockup.svg" alt="BLOOD [BANK]" width="460">
  </a>
</p>

# BloodBank

Loja de apps, CLI, catalogo estatico e futuro servidor MCP stdio local para software escrito em [Blood](https://github.com/anomalyco/blood).

Versao em ingles: [README.md](./README.md)

> Pre-alpha inicial. O proprio Blood esta em pre-alpha (snapshot `v0.0.24`) e seus autores avisam que a criptografia (`std.crypto`, BLAKE3 em `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) e o TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) nao sao auditados e nao devem ser usados em producao. O BloodBank delega downloads HTTPS e verificacao SHA-256 para `curl --proto '=https' --tlsv1.2` e `sha256sum` do sistema.

## Destaques

- Descubra substitutos escritos em Blood para ferramentas conhecidas de Unix, Rust e Go (`bgrep` para `grep`/`ripgrep`, `bfd` para `fd`/`find`, `bjq` para `jq`, `hemodiff` para `difftastic`, `leech` para analise de disco e mais).
- Indexa tanto apps oficiais de `anomalyco/blood` quanto repositorios comunitarios verificados em um unico registry TOML declarativo (48 apps, 34 ferramentas comparadas, 15 features).
- Catalogo web no tema estrito Blood dark/light adaptado de `blood-lang.org` (tinta monocromatica + carmesim + pergaminho), fonte monospace original, listboxes customizados acessiveis, modal centralizado de Compare, drawer estilizado de Inspect e diagramas halftone/scribble via `BloodSheetFX` (zero dependencias).
- Zero contas, zero cookies, zero rastreamento, CSP estrita same-origin (`default-src 'none'`), APIs JSON estaticas schema 1, `llms.txt` e `robots.txt`.
- Listagens open source sempre gratuitas. Veja [SPONSORING.pt-BR.md](./SPONSORING.pt-BR.md) para o modelo transparente de sustentabilidade.

## Alvos de Publicacao

- Dominio principal (Cloudflare Pages, headers HTTP completos via `site/_headers`): `https://bank.bloodpkgs.org/` (reivindicado via PR em `infinitytmbots/packages.blood`)
- Espelho (GitHub Pages, caminhos relativos + CSP em `<meta>`): `https://pedrobrantes.github.io/bloodbank/`
- Guia de deploy: [docs/DEPLOY.pt-BR.md](./docs/DEPLOY.pt-BR.md)

## Estrutura do Repositorio

```text
bloodbank/
  workspace.blood          Workspace Blood (pkg/core, apps/bloodbank)
  flake.nix                Pacote Nix hermetico e devShell via blood-nix
  devenv.nix               Shell devenv local (blood 0.0.24, clang 21.1.8, hooks prek)
  pkg/core/                Biblioteca Blood pura (caps: []): tipos, busca, transfuse, JSON
  apps/bloodbank/          CLI Blood (list, search, info, compare, transfuse; install fail-closed)
  registry/                Manifests TOML declarativos (apps/, incumbents, features, security)
  tools/build_registry.py  Validador stdlib Python e gerador de JSON estatico/badge
  site/                    Catalogo estatico CSP estrita, BloodSheetFX, icones MIT, api/v1/*.json
  docs/                    Runbook de deploy e brief de lancamento/marketing
  .github/                 CI, GitHub Pages, Release, Dependabot, CODEOWNERS, templates
```

## Validacao Rapida (Sem Blood Instalado)

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js
python3 -m http.server -d site 8080 --bind 127.0.0.1
```

## Comandos da Toolchain Blood (`devenv` / Nix)

```sh
blood check --all-errors
blood lint
blood test
blood build bloodbank.main -o build/bloodbank
./build/bloodbank transfuse
```

## Comunidade e Governanca

- Contribuicao: [CONTRIBUTING.pt-BR.md](./CONTRIBUTING.pt-BR.md)
- Seguranca e limites pre-alpha: [SECURITY.pt-BR.md](./SECURITY.pt-BR.md)
- Codigo de conduta: [CODE_OF_CONDUCT.pt-BR.md](./CODE_OF_CONDUCT.pt-BR.md)
- Changelog: [CHANGELOG.pt-BR.md](./CHANGELOG.pt-BR.md)
- Patrocinio: [SPONSORING.pt-BR.md](./SPONSORING.pt-BR.md)
- Brief de lancamento/marketing: [docs/marketing/launch-brief.pt-BR.md](./docs/marketing/launch-brief.pt-BR.md)
- Licoes aprendidas e checklist: [docs/LESSONS_LEARNED.pt-BR.md](./docs/LESSONS_LEARNED.pt-BR.md)

## Licenca

MIT. Veja [LICENSE](./LICENSE). Icones de terceiros em `site/icons/` estao documentados em [site/icons/ATTRIBUTION.md](./site/icons/ATTRIBUTION.md). O BloodBank e um projeto comunitario independente e nao e afiliado a Anomaly.

# BloodBank

Loja de apps, CLI, servidor MCP e catalogo aberto para software escrito em [Blood](https://github.com/anomalyco/blood).

Versao em ingles: [README.md](./README.md)

> Pre-alpha inicial. O proprio Blood esta em pre-alpha (snapshot v0.0.24) e seus autores avisam explicitamente que a criptografia (`std.crypto`, BLAKE3 em `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) e o TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) nao sao auditados e nao devem ser usados em producao. O BloodBank delega downloads HTTPS e verificacao SHA-256 para `curl --proto '=https' --tlsv1.2` e `sha256sum` do sistema.

## Por que BloodBank

- Descubra substitutos escritos em Blood para ferramentas conhecidas de Unix, Rust e Go (`bgrep` para `ripgrep`/`grep`, `bfd` para `fd`/`find`, `bjq` para `jq`, `hemodiff` para `difftastic`, `leech` para analise de disco e mais).
- Distinto de `anomalyco/blood/apps/blood-tools` (focado na adocao das CLIs oficiais do monorepo): o BloodBank indexa tanto apps oficiais quanto repositorios comunitarios verificados em um registry declarativo unico.
- Complementar ao Rustyard: em `2026-12-26`, o Rustyard declara a secao `Blood` em "Beyond Rust" ainda com zero apps listados; o BloodBank nasce focado em Blood e escrito em Blood.
- Catalogo web em folha suica impressa adaptado de `blood-lang.org` com quatro paletas: `suspense-dark` (padrao), `didatico-m3`, `espresso` (marrom) e `blood` (referencia original).
- Sem contas, sem cookies, sem telemetria e com CSP estrita same-origin.

## Estrutura do Repositorio

```text
bloodbank/
  workspace.blood          Workspace Blood (pkg/core, apps/bloodbank)
  pkg/core/                Nucleo puro em Blood (caps: []): tipos, busca, transfuse
  apps/bloodbank/          CLI Blood e scaffold do servidor MCP stdio local
  registry/
    apps/*.toml            Manifests declarativos de apps (sem scripts/comandos)
    incumbents.toml        Ferramentas conhecidas mapeadas para Blood
    features.toml          Taxonomia de capacidades buscaveis
    security.toml          Ledger de governanca ([[block]] / [[accept]])
  tools/build_registry.py  Validador stdlib e gerador de JSON estatico/badge
  site/                    Catalogo estatico com CSP estrita + api/v1/*.json
  .github/workflows/ci.yml Validacao do registry + pipeline Blood
```

## Validacao Rapida (Sem Blood Instalado)

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
```

Pre-visualizacao local do catalogo estatico:

```sh
python3 -m http.server -d site 8080
```

## Comandos da Toolchain Blood (Apos Instalar Blood 0.0.24+ e Clang 16+)

```sh
blood check
blood test
blood lint
blood build apps/bloodbank/src/main.blood -o bloodbank
```

## Licenca

MIT. Consulte [LICENSE](./LICENSE). O BloodBank e um projeto comunitario independente e nao e afiliado a Anomaly nem ao Rustyard.

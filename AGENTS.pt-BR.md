# Diretrizes de Agentes do BloodBank

Versao em ingles: [AGENTS.md](./AGENTS.md)

## Visao Geral

O BloodBank e uma loja de apps open-source, CLI, servidor MCP e catalogo estatico para software escrito em Blood (`https://github.com/anomalyco/blood`). A arquitetura adapta padroes verificados do Rustyard (`v0.53.3`) e o design de folha suica impressa do `blood-lang.org` com as paletas `studio` (`suspense-dark`, `didatico-m3`) e `espresso` (marrom).

## Mapa de Pastas

- `workspace.blood` - Definicao do workspace Blood (`pkg/core`, `apps/bloodbank`).
- `pkg/core/` - Biblioteca Blood pura (`caps: []`, zero unsafe) com tipos de manifest, busca deterministica, resolucao de features e matcher `transfuse`.
- `apps/bloodbank/` - CLI Blood e entrypoint MCP stdio local com efeitos `needs` e `fails` explicitos.
- `registry/` - Apenas dados TOML declarativos (`apps/*.toml`, `incumbents.toml`, `features.toml`, `security.toml`). Scripts ou comandos shell sao proibidos nos manifests.
- `tools/build_registry.py` - Validador em Python stdlib (`tomllib`) e gerador dos JSONs estaticos e badge.
- `site/` - Catalogo estatico com CSP estrita usando `blood-sheet.css`, `theme.js`, `app.js` e `api/v1/*.json` gerado.
- `.github/workflows/ci.yml` - Workflow de validacao do registry e checagem Blood.

## Regras de Engenharia

- Mantenha commits curtos, focados e faceis de auditar usando Conventional Commits.
- Nao invente metadados, estrelas, licencas, checksums ou benchmarks. Todo app semeado deve ter fonte verificada.
- Trate features sem claim como desconhecidas, nunca como ausentes (`no`).
- Respeite o aviso pre-alpha do Blood: `std.crypto`, BLAKE3 em `std.hash`, `pkg/tls` e `pkg/http/tls` nao sao auditados e nao devem ser usados em producao. Delegue downloads HTTPS e SHA-256 para `curl --proto '=https' --tlsv1.2` e `sha256sum` do sistema ate a auditoria da pilha Blood.
- Mantenha docs primarias em ingles com versoes `*.pt-BR.md` linkadas no topo. Sem emojis em Markdown.
- Verifique `HANDOFF.md`, `PROGRESS.md` e `git status` ao retomar o trabalho.
- Nunca afirme que `blood check`/`blood test` passaram sem executa-los em uma toolchain Blood instalada.

# Diretrizes de Agentes do BloodBank

Versao em ingles: [AGENTS.md](./AGENTS.md)

## Visao Geral

O BloodBank e uma loja de apps open-source, CLI, catalogo estatico e futuro servidor MCP stdio local para software escrito em Blood (`https://github.com/anomalyco/blood`). A arquitetura combina registry declarativo seguro com o estilo editorial estrito Blood dark/light (monocromatico + carmesim + pergaminho, fonte monospace original e motor halftone/scribble `BloodSheetFX`).

## Mapa de Pastas

- `workspace.blood` - Definicao do workspace Blood pinando `toolchain: "0.0.24"` (`pkg/core`, `apps/bloodbank`).
- `flake.nix` / `devenv.nix` - Pacote Nix hermetico e ambiente local pinando `blood-nix` (`0.0.24`).
- `pkg/core/` - Biblioteca Blood pura (`caps: []`, zero unsafe) com tipos, busca deterministica, resolucao de features, `transfuse`, parser `std.json`, validadores, recibos e helpers de shims.
- `apps/bloodbank/` - CLI Blood (`caps: [.Clock, .Env, .Fs, .Process, .Stdio]`, zero `.Net`) com efeitos `needs`/`fails` explicitos. `transfuse` pula `/mnt/*` no WSL2 por padrao (`BLOODBANK_SCAN_MNT=1` opcional).
- `tests/` - Testes E2E modulares do CLI (`run_cli_e2e.sh`).
- `registry/` - Apenas TOML declarativo (`apps/*.toml`, `incumbents.toml`, `features.toml`, `security.toml`). Scripts ou hooks shell sao proibidos.
- `tools/` - `build_registry.py` (validador/gerador stdlib) e `check_blood_boundaries.sh` (guarda de pin, `caps`, cripto/TLS e sintaxe shell).
- `site/` - Catalogo estatico sem build e CSP estrita (`blood-sheet.css`, `blood-sheet-fx.js`, `theme.js`, `app.js`, `icons/`, `_headers`, `robots.txt`, `llms.txt`, `api/v1/*.json`).
- `docs/` - Runbook de deploy (`DEPLOY*.md`), guia de upgrade Blood (`BLOOD_UPGRADE*.md`) e kit de lancamento/marketing (`marketing/`).
- `.github/` - CI, deploy GitHub Pages, workflow de release, Dependabot, CODEOWNERS e templates de Issue/PR.

## Regras de Engenharia

- Mantenha commits curtos, atomicos, passo a passo e auditaveis usando Conventional Commits. Mantenha novos modulos concisos (`<100` linhas sempre que pratico) para facilitar revisao humana.
- Nao invente metadados, estrelas, licencas, checksums, URLs ou benchmarks. Todo app semeado deve ter fonte verificada.
- Trate features sem claim como `unknown`, nunca como ausentes (`no`).
- Mantenha `site/` estritamente na paleta Blood `dark`/`light` (monocromatico + carmesim + pergaminho), fonte monospace original herdada globalmente nos overlays, zero `style=` inline e zero requests externos em runtime (`default-src 'none'`).
- Respeite o aviso pre-alpha do Blood: `std.crypto`, BLAKE3 em `std.hash`, `pkg/tls` e `pkg/http/tls` nao sao auditados e nao devem ser usados em producao. Delegue downloads HTTPS e SHA-256 para `curl --proto '=https' --tlsv1.2` e `sha256sum` do sistema.
- Mantenha docs primarias em ingles com versoes `*.pt-BR.md` linkadas no topo. Sem emojis em Markdown.
- Verifique `HANDOFF.md`, `PROGRESS.md` e `git status` ao retomar o trabalho.
- Nunca afirme que checagens passaram sem executa-las.

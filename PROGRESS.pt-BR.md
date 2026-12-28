# Progresso do BloodBank

Versao em ingles: [PROGRESS.md](./PROGRESS.md)

## Status

Pre-alpha em producao (2026-12-28). Dominio principal `https://bank.bloodpkgs.org/` (Cloudflare Pages `bloodbank-api`, via `infinitytmbots/packages.blood#15`) e espelho GitHub Pages (`https://pedrobrantes.github.io/bloodbank/`) fazem deploy automatico em push e sync agendado, pre-release portatil `v0.2.0-alpha` publicada (`PT_INTERP=/lib64/ld-linux-x86-64.so.2`, `GLIBC_2.34`) e catalogo com 50 apps verificados e 42 incumbents.

## Marcos

- [x] Engenharia reversa do design system de `blood-lang.org` e paleta estrita Blood dark/light (monocromatico + carmesim + pergaminho).
- [x] Engenharia reversa do Rustyard (`v0.53.3`): arquitetura, schema do registry, seguranca e contratos MCP/REST.
- [x] Inicializacao do workspace e docs bilingues (`workspace.blood`, `AGENTS*.md`, `README*.md`, `PROGRESS*.md`, `HANDOFF.md`).
- [x] Schema do registry (`incumbents.toml`, `features.toml`, `security.toml`), 49 manifests verificados de apps Blood (incluindo PR comunitario `#2`, Traylit) e validador/gerador stdlib (`tools/build_registry.py`).
- [x] Biblioteca Blood pura (`pkg/core`: `types.blood`, `search.blood`, `transfuse.blood`, `catalog_json.blood`, testes).
- [x] CLI Blood (`apps/bloodbank/main.blood`, bloqueio fail-closed para instalacoes remotas sem verificacao).
- [x] Catalogo web estatico `blood-sheet` (`site/`: CSP estrita, temas Blood dark/light, fonte monospace original da home, listboxes customizados, modal centralizado de Compare, drawer estilizado de Inspect, `llms.txt`).
- [x] Motor reutilizavel `BloodSheetFX` (`site/blood-sheet-fx.js`), 9 icones halftone de categoria, icones MIT (`bloodcast`, `shinku`, `clot`) e palco de hardware `#effects`.
- [x] Instalar Clang 21.1.8 e Blood `0.0.24` via `devenv` + `blood-nix` (`store #e480e909`), passando em `blood check`, `blood lint` (0 findings), `blood test` (5/5) e `blood build`.
- [x] Preparacao de lancamento: `site/_headers` (Cloudflare Pages), `site/robots.txt`, templates de Issue/PR no GitHub, `SPONSORING*.md`, secao `#support` com snippet de badge e checagem de `site/blood-sheet-fx.js` no CI.
- [x] Otimizar `bloodbank transfuse` para pular diretorios `/mnt/*` lentos no WSL2 por padrao (`BLOODBANK_SCAN_MNT=1` opcional).
- [x] Repositorio publico (`pedrobrantes/bloodbank`), hospedagem dupla no ar (`https://bank.bloodpkgs.org/` via `bloodbank-api.pages.dev` + `infinitytmbots/packages.blood#15`, espelho em `https://pedrobrantes.github.io/bloodbank/`), pre-release `v0.1.0-alpha` publicada, PR `#1` (Dependabot) e PR `#2` (Traylit) mesclados.
- [x] Sincronizacao dinamica do GitHub (`tools/sync_metrics.py`, `registry/metrics.json`, historico diario `registry/history/`, `.github/workflows/sync-metrics.yml`), registry de orgs verificadas (`registry/orgs.toml`, selo `Anomaly`), `rankings.json`, `history.json`, `Blood %` por bytes de codigo-fonte, filtros por plataforma, badges estilo Product Hunt (`site/badge/store-*.svg`, `site/badge/apps/*.svg`) e secao `#rankings`.
- [x] Deploy automatico no Cloudflare Pages conectado via secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` (run `52139637832` verificado).
- [x] Issue `#3` resolvida: adicionado `arxhr007/blood-bank` como `blood-bank-tools` (50 apps, 42 incumbents) e gerado `site/card.png` (`1200x630`).
- [x] Implementados `install`/`uninstall` verificados (`curl --proto '=https' --proto-redir '=https' --tlsv1.2` + `sha256sum`, bloqueio via `security.json`, `PATH` sanitizado para filhos, staging atomico, recibos `0600`), `replace`/`restore` com shims reversiveis em `~/.blood/shims` (opt-in para comandos destrutivos e protecao de comandos criticos) e alinhamento de `--verified`/`org` em modulos curtos (`<100` linhas) em `pkg/core` e `apps/bloodbank` (`blood check`, `blood lint` 0 findings, `blood test` 10/10, `blood build` e script E2E passaram).
- [x] Medidas future-proof para Blood pre-alpha e comunidade: `toolchain: "0.0.24"` pinado em `workspace.blood`, `caps: [.Clock, .Env, .Fs, .Process, .Stdio]` minimo em `apps/bloodbank/package.blood` (`bloodbank_core` `caps: []`), `tools/check_blood_boundaries.sh` no CI e `devenv.nix`, suite `tests/run_cli_e2e.sh` versionada, guia bilingue `docs/BLOOD_UPGRADE*.md` e PR template / `CONTRIBUTING*.md` / `AGENTS*.md` atualizados.
- [x] Pre-release portatil `v0.2.0-alpha` publicada (`ubuntu-24.04` + tarball oficial Blood `0.0.24` pinado, `GLIBC_2.34`, sem `/nix/store/`, verificada em E2E) e tratamento de `SIGPIPE`/`BrokenPipe` via `std.sys.Stdio.write_out_no_sigpipe` aplicado em `main` (pronto para `v0.2.1-alpha`).
- [ ] Adicionar `.github/FUNDING.yml` com perfil real e abrir PR em `awesome-blood`.
- [ ] Avisar os mantenedores dos 50 apps listados sobre a adocao opcional de `badge.svg` / `/badge/apps/<id>.svg`.
- [ ] Implementar servidor MCP stdio local usando `pkg/mcp` de `anomalyco/blood` com gate de aprovacao e sanitizacao contra prompt injection.

## Questoes Abertas

- Perfil real do GitHub Sponsors / Open Collective antes de adicionar `.github/FUNDING.yml`.
- Quando a saida WASM do Blood estiver estavel, substituir a logica de busca em `site/app.js` por `pkg/core` compilado para WASM.

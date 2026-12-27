# Progresso do BloodBank

Versao em ingles: [PROGRESS.md](./PROGRESS.md)

## Status

Fundacao inicial concluida (2026-12-26). Registry, catalogo estatico, scaffold do nucleo Blood puro, scaffold da CLI Blood e workflow de CI foram commitados em commits curtos e auditaveis. A compilacao/execucao dos arquivos `.blood` aguarda aprovacao do usuario para instalar Clang 16+ e Blood `v0.0.24`.

## Marcos

- [x] Engenharia reversa do design system de `blood-lang.org` e paletas `studio`/`espresso`.
- [x] Engenharia reversa do Rustyard (`v0.53.3`): arquitetura, schema do registry, seguranca e contratos MCP/REST.
- [x] Inicializacao do workspace e docs bilingues (`workspace.blood`, `AGENTS*.md`, `README*.md`, `PROGRESS*.md`, `HANDOFF.md`).
- [x] Schema do registry (`incumbents.toml`, `features.toml`, `security.toml`), 48 manifests verificados de apps Blood e validador/gerador stdlib (`tools/build_registry.py`).
- [x] Scaffold da biblioteca Blood pura (`pkg/core`: `types.blood`, `search.blood`, `transfuse.blood`, `core_tests.blood`).
- [x] Scaffold da CLI Blood (`apps/bloodbank`: `main.blood`, bloqueio fail-closed para instalacoes remotas sem verificacao).
- [x] Catalogo web estatico `blood-sheet` (`site/`: CSP estrita, 4 paletas, busca, chips de features, contador de desconhecidos e tabela comparativa).
- [x] Workflow CI no GitHub Actions (`.github/workflows/ci.yml`).
- [x] Instalar Clang 21.1.8 e Blood `0.0.24` via `devenv` + `blood-nix` (`store #e480e909`).
- [x] Passar em `blood check`, `blood lint` (0 findings), `blood test` (5/5) e `blood build bloodbank.main` (344K).
- [x] Ligar `apps/bloodbank` (`list`, `search`, `info`, `compare`, `transfuse`) aos arquivos reais `site/api/v1/{apps,incumbents}.json` via `std.json`.
- [ ] Conectar verificacao real via `curl --proto '=https' --tlsv1.2` + `sha256sum`, desinstalacao por recibos e shims reversiveis em `~/.blood/shims`.
- [ ] Implementar servidor MCP stdio local usando `pkg/mcp` de `anomalyco/blood` com gate de aprovacao e sanitizacao contra prompt injection.

## Questoes Abertas

- Preferencia para instalar Clang 16+ neste host WSL2 (devShell via Nix flake vs apt) antes de instalar Blood `v0.0.24`.
- Publicar BloodBank no GitHub Pages em conta pessoal ou organizacao dedicada.
- Quando a saida WASM do Blood estiver estavel, substituir a logica de busca em `site/app.js` por `pkg/core` compilado para WASM.

# Progresso do BloodBank

Versao em ingles: [PROGRESS.md](./PROGRESS.md)

## Status

Fundacao inicial em andamento (2026-12-26).

## Marcos

- [x] Engenharia reversa do design system de `blood-lang.org` e paletas `studio`/`espresso`.
- [x] Engenharia reversa do Rustyard (`v0.53.3`): arquitetura, schema do registry, seguranca e contratos MCP/REST.
- [ ] Inicializacao do workspace e docs bilingues.
- [ ] Schema do registry (`incumbents.toml`, `features.toml`, `security.toml`), manifests semeados verificados e script validador/gerador.
- [ ] Biblioteca Blood pura (`pkg/core`) com tipos, busca e matcher `transfuse`.
- [ ] Scaffold da CLI Blood e MCP stdio local (`apps/bloodbank`).
- [ ] Catalogo web estatico `blood-sheet` (`site/`) com CSP estrita e 4 paletas.
- [ ] Workflow CI no GitHub Actions.
- [ ] Instalar Blood `v0.0.24` + Clang 16+ (aguardando aprovacao do usuario) e rodar `blood check`, `blood test`, `blood lint` e `blood build`.

## Questoes Abertas

- Preferencia para instalar Clang 16+ neste host WSL2 (devShell via Nix flake vs apt) antes de instalar Blood `v0.0.24`.
- Publicar BloodBank no GitHub Pages em conta pessoal ou organizacao dedicada.
- Compilar `pkg/core` para WASM em Blood no futuro para substituir a logica de busca em `site/app.js`.

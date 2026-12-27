# Contribuindo com o BloodBank

Versao em ingles: [CONTRIBUTING.md](./CONTRIBUTING.md)

Obrigado por ajudar a manter o catalogo aberto e o CLI do ecossistema Blood.

## Formas de Contribuir

1. **Adicionar ou atualizar um manifest** em `registry/apps/<id>.toml`.
2. **Mapear uma substituicao** em `registry/incumbents.toml` (`direct`, `partial` ou `similar`).
3. **Melhorar o catalogo web, diagramas `BloodSheetFX` ou o CLI/core em Blood**.
4. **Corrigir docs ou traducoes** (todo `.md` primario possui um `*.pt-BR.md` linkado no topo).

## Como Adicionar um App

1. Crie `registry/apps/<id>.toml` (slug em minusculas, apenas campos declarativos — sem scripts shell nem hooks).
2. Cite apenas metadados verificaveis na origem. Omita claims incertos para permanecerem `unknown` (nunca invente `no`, estrelas, checksums ou benchmarks).
3. Se enviar icone de terceiros para `site/icons/`, confirme licenca permissiva (MIT/Apache-2.0/BSD/CC0) e registre origem e licenca em `site/icons/ATTRIBUTION.md`.
4. Regenere e valide:

```sh
python3 tools/build_registry.py --write
python3 tools/build_registry.py --check
```

## Validando Alteracoes Web

```sh
node --check site/theme.js
node --check site/blood-sheet-fx.js
node --check site/app.js
```

Mantenha `site/` alinhado com:

- CSP estrita (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:`) — zero `style=` inline e zero CDNs externos.
- Paleta estrita Blood `dark`/`light` (monocromatico + carmesim + pergaminho).
- Fonte monospace original herdada globalmente nos overlays.

## Validando Codigo Blood (Opcional com `devenv` / Nix)

```sh
devenv shell -- check
# ou diretamente no shell:
blood check --all-errors
blood lint
blood test
blood build bloodbank.main -o build/bloodbank
```

## Estilo de Pull Request

- Mantenha commits curtos, focados e legiveis com Conventional Commits (`feat(registry): ...`, `fix(web): ...`, `docs: ...`).
- Documentacao primaria em ingles com pares `*.pt-BR.md`. Sem emojis em Markdown.
- Nunca diga que checagens passaram sem executa-las.

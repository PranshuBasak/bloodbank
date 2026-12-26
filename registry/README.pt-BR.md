# Registry do BloodBank

Versao em ingles: [README.md](./README.md)

O registry e o banco declarativo por tras da CLI, do servidor MCP e do catalogo estatico do BloodBank. Todos os arquivos contem apenas dados: campos desconhecidos sao rejeitados por `tools/build_registry.py` e manifests nunca podem conter scripts, comandos shell ou hooks de instalacao.

## Estrutura

- `apps/<id>.toml` - Um manifest por aplicacao ou pacote do ecossistema.
- `incumbents.toml` - Ferramentas conhecidas (Unix, Rust, Go ou desktop) que apps em Blood podem substituir.
- `features.toml` - Vocabulario controlado de capacidades buscaveis e aliases.
- `security.toml` - Ledger de governanca (`[[block]]` e `[[accept]]`) e notas de politica.

## Schema do Manifest (`apps/<id>.toml`)

Campos obrigatorios:
- `id` - Identificador em minusculas igual ao nome do arquivo (`[a-z0-9._-]+`).
- `name` - Nome exibido.
- `repository` - URL HTTPS canonica do repositorio (`https://github.com/owner/repo`).
- `category` - Um de `terminal`, `development`, `data`, `system`, `server`, `ai`, `desktop`, `games`, `learning`, `library`.
- `kind` - Um de `application`, `library`, `framework`, `tool`.
- `description` - Descricao factual concisa em uma linha.

Campos opcionais:
- `subpath` - Subdiretorio dentro de um monorepo (ex.: `apps/bgrep`).
- `homepage` - Homepage HTTPS quando diferente de `repository`.
- `license` - Identificador SPDX ou `""` quando o upstream nao declara licenca.
- `stars` - Estrelas observadas no GitHub no snapshot registrado em `verified_at`.
- `official` - Booleano indicando projeto oficial de `anomalyco/blood` ou `anomalyco/*`.
- `gui` - Booleano indicando app grafico (desktop/mobile).
- `binaries` - Nomes esperados dos executaveis CLI.
- `platforms` - Subconjunto de `linux`, `macos`, `windows`, `ios`, `android`, `web`.
- `features` - IDs declarados em `features.toml` (apenas claims verificadas; desconhecido permanece omitido).
- `keywords` - Termos extras de busca (maximo 12).
- `alternatives_to` - Lista de `{ id = "...", relation = "direct" | "partial" | "similar", note = "..." }` referenciando `incumbents.toml`.
- `sha256` - Mapa opcional de checksums fixados (ausente significa nao verificado ate a resolucao de releases).
- `verified_source` - Fonte da evidencia (ex.: `awesome-blood-2026-12-26` ou `anomalyco-blood-apps-2026-12-26`).
- `verified_at` - Data ISO (`YYYY-MM-DD`) da captura dos metadados.

## Politica de Seguranca

Blood esta em pre-alpha. Nao liste binarios fechados, forks sem atribuicao ou manifests com comandos shell customizados. Versoes ou repositorios removidos devem ser registrados em `security.toml` sob `[[block]]`.

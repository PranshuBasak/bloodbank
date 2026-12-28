# Changelog

Versao em ingles: [CHANGELOG.md](./CHANGELOG.md)

Todas as mudancas relevantes do BloodBank sao documentadas aqui seguindo Keep a Changelog e Conventional Commits.

## [0.2.0-alpha] - 2026-12-28

### Adicionado

- `bloodbank install` verificado delegando downloads HTTPS e verificacao SHA-256 ao `curl --proto '=https' --proto-redir '=https' --tlsv1.2` e `sha256sum` do sistema, com bloqueio via `security.json`, `PATH` sanitizado para processos filhos, staging atomico `0700` e recibos duraveis `0600` em `BLOODBANK_HOME` (padrao `~/.blood`).
- `bloodbank uninstall` baseado em recibos, recusando symlinks e arquivos de terceiros ao remover shims do app, symlink em `bin/`, binario, diretorio vazio e recibo.
- `bloodbank replace` (`--cmd`, `--include-destructive`, `--force`, `--status`) e `bloodbank restore` (`<id>`, `--cmd`, `--all`) reversiveis usando marcadores `# bloodbank-shim:` em `~/.blood/shims`, com opt-in para comandos destrutivos e protecao de comandos criticos (`bloodbank`, `sh`, `sudo`, `curl`, `sha256sum`).
- Modulos puros em `pkg/core` (`digest`, `security_json`, `validate`, `receipt`, `shims`, `safety_tests`) elevando os testes unitarios para `10/10` (`blood lint`: `0` findings).
- Medidas future-proof para Blood pre-alpha: pin `toolchain: "0.0.24"` em `workspace.blood`, `caps: [.Clock, .Env, .Fs, .Process, .Stdio]` minimos em `apps/bloodbank/package.blood`, `tools/check_blood_boundaries.sh` no CI e `devenv.nix`, suite modular `tests/run_cli_e2e.sh` e guia bilingue `docs/BLOOD_UPGRADE*.md`.
- Atualizacoes do catalogo/metricas levando o BloodBank a 50 apps, 42 incumbents, sync diario de estrelas e `Blood %`, selo de org verificada `Anomaly` e `site/card.png` (`1200x630`).

### Alterado

- Alinhamento de `--verified` e metadados `org` em `bloodbank list`, `search`, `info` e `compare` (mantendo `--official`).
- Refatoracao do CLI e helpers do core em modulos curtos (`<100` linhas) para facilitar leitura e code review.

### Corrigido

- O asset `bloodbank-linux-x86_64` agora e compilado em `ubuntu-24.04` com o tarball oficial Blood `0.0.24` verificado por SHA-256 (em vez de `nix build`), eliminando o interpretador `/nix/store/.../ld-linux-x86-64.so.2` e adicionando verificacao de portabilidade (`readelf`/`ldd`) e smoke test E2E antes de abrir o draft da release.

## [0.1.0-alpha] - 2026-12-27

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

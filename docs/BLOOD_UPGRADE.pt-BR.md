# Guia de Upgrade do Blood Pre-Alpha

Versao em ingles: [BLOOD_UPGRADE.md](./BLOOD_UPGRADE.md)

Blood esta em pre-alpha e nao oferece garantia de compatibilidade antes da `1.0`. Este guia mantem upgrades no BloodBank previsiveis, auditaveis e simples para a comunidade acompanhar.

## Fontes de Verdade Pinadas

| Arquivo | O que fixa |
| --- | --- |
| `workspace.blood` | `toolchain: "0.0.24"` (versao do compilador usada por `blood check` / `blood rewrite --to`) |
| `flake.nix` | Commit SHA do `blood-nix` (`57c3a3ced87622d27cf8a864cbf43902edcd36b0`) |
| `devenv.lock` | Lock local do `blood-nix` alinhado com `flake.nix` |
| `.github/workflows/release.yml` | `BLOOD_VERSION` + `BLOOD_SHA256` pinado do tarball oficial para release portatil |
| `pkg/core/package.blood` | `caps: []` (biblioteca pura, zero acesso ao host) |
| `apps/bloodbank/package.blood` | `caps: [.Clock, .Env, .Fs, .Process, .Stdio]` (sem `.Net`, `.Db`, `.Tty`, `.Random`) |

Mantenha `site/api/v1/*.json` (`schema: 1`) e `~/.blood/receipts/<app-id>.json` (`schema: 1`) desacoplados da versao do compilador para preservar o catalogo web, agentes de IA e recibos instalados.

## Checklist de Upgrade Passo a Passo

1. **Leia as notas de migracao upstream primeiro**:
   - Consulte `UPGRADE.md` e `api-diff.txt` da release alvo (incluidos em `share/migrations/` no toolchain e nos assets da release).
   - Verifique mudancas em APIs da stdlib usadas por `pkg/core` e `apps/bloodbank` (`std.sys.Fs`, `std.sys.Process`, `std.sys.AtomicFile`, `std.json.Cursor`, `std.path`).
2. **Atualize os pins Nix juntos**:
   - Atualize o commit SHA de `blood-nix` em `flake.nix` e regenere `devenv.lock` para o mesmo commit, mantendo CI, releases e ambiente local sincronizados.
3. **Visualize e aplique rewrites de sintaxe/API** (em arvore Git limpa):
   ```sh
   blood rewrite --list
   blood rewrite --to X.Y.Z --from 0.0.24
   blood rewrite --to X.Y.Z --from 0.0.24 --apply
   ```
   Nao execute `flip-visibility` (desativado upstream por nao ser idempotente).
4. **Visualize e aplique correcoes seguras do linter**:
   ```sh
   blood lint --fix --dry-run
   blood lint --fix
   ```
5. **Revalide todo o workspace antes de commitar**:
   ```sh
   bash tools/check_blood_boundaries.sh
   blood check --all-errors
   blood lint
   blood test
   blood build bloodbank.main -o build/bloodbank
   bash tests/run_cli_e2e.sh
   python3 tools/build_registry.py --check
   ```
   Com Nix disponivel, rode tambem `nix flake check`.
6. **Commite de forma atomica**:
   - Separe atualizacao de pins, passes de rewrite e adaptacoes manuais em pequenos Conventional Commits para facilitar revisao e bisect.

## Limites Pre-Alpha Nao Auditados

Nao adote estes modulos upstream em producao ate haver auditoria formal de seguranca:

- `std.crypto`, BLAKE3 em `std.hash`, `std.Unsafe`
- `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`
- `pkg/tls`, `pkg/tls/io`, `pkg/http/tls`

`tools/check_blood_boundaries.sh` aplica essas regras automaticamente no CI. Mantenha downloads HTTPS e verificacao SHA-256 delegados ao `curl --proto '=https' --proto-redir '=https' --tlsv1.2` e `sha256sum` do sistema.

## Override Local

Para testar um compilador mais novo sem alterar `workspace.blood`:

```sh
BLOOD_TOOLCHAIN=X.Y.Z blood check --all-errors
# ou usar o binario ja presente no PATH (ex.: shell Nix/devenv):
BLOOD_TOOLCHAIN=local blood check --all-errors
```

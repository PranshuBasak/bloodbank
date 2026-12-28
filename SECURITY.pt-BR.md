# Politica de Seguranca

Versao em ingles: [SECURITY.md](./SECURITY.md)

## Aviso Pre-Alpha do Blood

Blood (snapshot `v0.0.24`) esta em pre-alpha inicial. O upstream avisa que a criptografia (`std.crypto`, BLAKE3 em `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) e o TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) nao sao auditados e nao devem ser usados em producao.

O BloodBank impoe estes limites:

- `bloodbank install` falha fechado (`exit 1`) sem um digest SHA-256 de 64 hex pinado e URL HTTPS valida nao bloqueada por `security.json`, delegando download e verificacao ao `curl --proto '=https' --proto-redir '=https' --tlsv1.2` e `sha256sum` do sistema com os diretorios `shims/` e `bin/` do BloodBank removidos do `PATH` do processo filho.
- `bloodbank uninstall` e `bloodbank restore` recusam symlinks e arquivos de terceiros, removendo apenas binarios/links rastreados por recibo dentro de `BLOODBANK_HOME` (`~/.blood`) e shims marcados com `# bloodbank-shim: app=<id> cmd=<cmd>`. Shims para comandos destrutivos (`cp`, `mv`, `rm`, `dd`, `chmod`, `chown`, `truncate`, `shred`) exigem `--include-destructive`, e `bloodbank`/`sh`/`sudo`/`curl`/`sha256sum` sao protegidos.
- `registry/` aceita apenas TOML declarativo (sem hooks de instalacao, comandos shell ou codigo executavel).
- `site/` roda sem contas, sem cookies, sem telemetria, sem `style=` inline e com CSP estrita same-origin (`default-src 'none'`).
- SVGs de terceiros em `site/icons/` sao inspecionados contra scripts, handlers, `foreignObject` e URLs externas, e servidos apenas via `<img>`.
- Decisoes de governanca (bloqueios e aceites de risco) ficam publicadas em `registry/security.toml` e `/api/v1/security.json`.

## Como Reportar Vulnerabilidades

Nao abra issues publicas para falhas exploraveis, pacotes maliciosos ou comprometimento de supply chain.

Assim que o repositorio publico estiver no ar, ative e use o **GitHub Private Vulnerability Reporting** na aba **Security** (`Security -> Report a vulnerability`). Para manifests bloqueados/comprometidos, os mantenedores registrarao a decisao em `registry/security.toml` e regenerarao `/api/v1/security.json`.

## Escopo

- Em escopo: `tools/build_registry.py`, `apps/bloodbank/`, `pkg/core/`, `site/`, `.github/workflows/` e entradas maliciosas em `registry/`.
- Fora de escopo: falhas no compilador Blood (`anomalyco/blood`) ou em repos de apps de terceiros (reporte aos respectivos mantenedores e nos avise se um manifest precisar ser bloqueado).

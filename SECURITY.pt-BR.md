# Politica de Seguranca

Versao em ingles: [SECURITY.md](./SECURITY.md)

## Aviso Pre-Alpha do Blood

Blood (snapshot `v0.0.24`) esta em pre-alpha inicial. O upstream avisa que a criptografia (`std.crypto`, BLAKE3 em `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) e o TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) nao sao auditados e nao devem ser usados em producao.

O BloodBank impoe estes limites:

- `bloodbank install` falha fechado (`exit 1`) ate que checksums SHA-256 pinados e verificacao via `curl --proto '=https' --tlsv1.2` + `sha256sum` do sistema estejam ligados.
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

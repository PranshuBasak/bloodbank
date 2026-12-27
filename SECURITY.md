# Security Policy

Portuguese version: [SECURITY.pt-BR.md](./SECURITY.pt-BR.md)

## Blood Pre-Alpha Notice

Blood (`v0.0.24` snapshot) is early pre-alpha software. Upstream warns that Blood's crypto (`std.crypto`, BLAKE3 in `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`) and TLS (`pkg/tls`, `pkg/tls/io`, `pkg/http/tls`) are unaudited and not for production.

BloodBank enforces these boundaries:

- `bloodbank install` fails closed (`exit 1`) until pinned SHA-256 checksums and system `curl --proto '=https' --tlsv1.2` + `sha256sum` verification are wired.
- `registry/` accepts declarative TOML data only (no install hooks, shell commands, or executable code).
- `site/` runs with zero accounts, zero cookies, zero tracking, zero inline `style=` attributes, and a strict same-origin CSP (`default-src 'none'`).
- Third-party SVGs added to `site/icons/` are inspected for scripts, event handlers, `foreignObject`, and external URLs, and served only via `<img>`.
- Governance decisions (blocks and accepted risk notes) live publicly in `registry/security.toml` and `/api/v1/security.json`.

## Reporting a Vulnerability

Do not open public issues for exploitable vulnerabilities, malicious upstream packages, or supply-chain compromises.

Once the public GitHub repository is live, enable and use **GitHub Private Vulnerability Reporting** under the **Security** tab (`Security -> Report a vulnerability`). For blocked/compromised upstream manifests, maintainers will record the decision in `registry/security.toml` and rebuild `/api/v1/security.json`.

## Scope

- In scope: `tools/build_registry.py`, `apps/bloodbank/`, `pkg/core/`, `site/`, `.github/workflows/`, and malicious entries in `registry/`.
- Out of scope: vulnerabilities in upstream Blood (`anomalyco/blood`) or third-party app repos (report directly to their maintainers, and alert us if a listed manifest should be blocked).

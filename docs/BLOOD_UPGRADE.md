# Blood Pre-Alpha Upgrade Runbook

Portuguese version: [BLOOD_UPGRADE.pt-BR.md](./BLOOD_UPGRADE.pt-BR.md)

Blood is pre-alpha and offers no backward-compatibility guarantees before `1.0`. This runbook keeps BloodBank upgrades predictable, auditable, and easy for community contributors to follow.

## Pinned Sources of Truth

| File | What it pins |
| --- | --- |
| `workspace.blood` | `toolchain: "0.0.24"` (compiler version used by `blood check` / `blood rewrite --to`) |
| `flake.nix` | `blood-nix` commit SHA (`57c3a3ced87622d27cf8a864cbf43902edcd36b0`) |
| `devenv.lock` | Local dev shell `blood-nix` lock matching `flake.nix` |
| `.github/workflows/release.yml` | `BLOOD_VERSION` + pinned `BLOOD_SHA256` for official portable release tarball |
| `pkg/core/package.blood` | `caps: []` (pure library, zero host access) |
| `apps/bloodbank/package.blood` | `caps: [.Clock, .Env, .Fs, .Process, .Stdio]` (no `.Net`, `.Db`, `.Tty`, `.Random`) |

Keep `site/api/v1/*.json` (`schema: 1`) and `~/.blood/receipts/<app-id>.json` (`schema: 1`) decoupled from compiler upgrades so the web catalog, AI agents, and installed receipts survive toolchain churn.

## Step-by-Step Upgrade Checklist

1. **Read upstream migration notes first**:
   - Inspect the target release's `UPGRADE.md` and `api-diff.txt` (shipped in `share/migrations/` inside the Blood toolchain archive and as GitHub release assets).
   - Check whether any stdlib API used by `pkg/core` or `apps/bloodbank` changed (`std.sys.Fs`, `std.sys.Process`, `std.sys.AtomicFile`, `std.json.Cursor`, `std.path`).
2. **Bump Nix pins together**:
   - Update the `blood-nix` commit SHA in `flake.nix` and refresh `devenv.lock` to the same commit so CI, releases, and local shells match.
3. **Preview and apply syntax/API rewrites** (on a clean Git tree):
   ```sh
   blood rewrite --list
   blood rewrite --to X.Y.Z --from 0.0.24
   blood rewrite --to X.Y.Z --from 0.0.24 --apply
   ```
   Do not run `flip-visibility` (disabled upstream as non-idempotent).
4. **Preview and apply safe lint fixes**:
   ```sh
   blood lint --fix --dry-run
   blood lint --fix
   ```
5. **Re-verify the entire workspace before committing**:
   ```sh
   bash tools/check_blood_boundaries.sh
   blood check --all-errors
   blood lint
   blood test
   blood build bloodbank.main -o build/bloodbank
   bash tests/run_cli_e2e.sh
   python3 tools/build_registry.py --check
   ```
   If Nix is available, also run `nix flake check`.
6. **Commit atomically**:
   - Separate pin bumps, rewrite passes, and manual API adaptations into small Conventional Commits so reviewers can bisect regressions easily.

## Unaudited Pre-Alpha Boundaries

Do not adopt these upstream modules in production paths until Blood completes a formal security audit:

- `std.crypto`, BLAKE3 in `std.hash`, `std.Unsafe`
- `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`
- `pkg/tls`, `pkg/tls/io`, `pkg/http/tls`

`tools/check_blood_boundaries.sh` enforces these boundaries automatically in CI. Keep remote HTTPS downloads and SHA-256 verification delegated to system `curl --proto '=https' --proto-redir '=https' --tlsv1.2` and `sha256sum`.

## Local Override

To test a newer compiler without modifying `workspace.blood`:

```sh
BLOOD_TOOLCHAIN=X.Y.Z blood check --all-errors
# or use the binary already on PATH (e.g., Nix/devenv shell):
BLOOD_TOOLCHAIN=local blood check --all-errors
```
